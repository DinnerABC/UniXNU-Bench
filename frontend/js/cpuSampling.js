// Opt-in measurement only. No leaderboard scores or submission proof.
import { createWorker, killWorker, runCooperativeWorkQueue } from "./benchEngine.js";

const samplingWorker = `
const dispatch = self.onmessage;
const kernels = {
  fp64_gemm: benchFp64Gemm, fp32_nbody: benchFp32Nbody,
  wasm_native: benchWasm, wasm_simd128: benchWasmSimd128,
  compress_json: benchCompressJson, raytrace: benchRaytrace,
};
self.onmessage = async event => {
  const { task, durationMs, epoch, field } = event.data;
  if (epoch === undefined) return dispatch(event);
  try {
    // Each worker has a different performance.timeOrigin.
    const target = epoch - performance.timeOrigin;
    await new Promise(resolve => setTimeout(resolve, Math.max(0, target - performance.now() - 1)));
    while (performance.now() < target) {}
    const clock = { deadline: target + durationMs };
    const result = kernels[task](durationMs, clock);
    if (clock.start >= clock.deadline) throw new Error("Worker missed the measurement window");
    self.postMessage({
      work: result[field] * clock.sec,
      startMs: clock.start - target,
      endMs: clock.end - target,
    });
  } catch (error) {
    self.postMessage({ error: String(error) });
  }
};
`;

const single = {
  int_sieve: "mops", compiler_ast: "mnodes", nav_astar: "mnodes",
  fp64_gemm: "gflops", fp32_nbody: "gflops", image_fft_cv: "mpix",
  wasm_native: "mops", wasm_simd128: "gflops", crypto: "mbps",
  compress_json: "mbps", raytrace: "mrays",
};
const parallel = ["wasm_native", "wasm_simd128", "fp64_gemm", "raytrace", "compress_json"];

function request(worker, message, signal) {
  return new Promise((resolve, reject) => {
    const abort = () => finish(new DOMException("Aborted", "AbortError"));
    const timer = setTimeout(() => finish(new Error("Worker timeout: " + message.task)),
      message.durationMs + 30000);
    function finish(error, value) {
      clearTimeout(timer);
      signal?.removeEventListener("abort", abort);
      worker.onmessage = worker.onerror = worker.onmessageerror = null;
      if (error) reject(error);
      else resolve(value);
    }
    if (signal?.aborted) return abort();
    signal?.addEventListener("abort", abort, { once: true });
    worker.onmessage = ({ data }) => finish(data.error && new Error(data.error), data);
    worker.onerror = worker.onmessageerror = e => finish(new Error(e.message || "Worker error"));
    try {
      worker.postMessage(message);
    } catch (error) {
      finish(error);
    }
  });
}

async function sample(count, measure) {
  const readings = [];
  for (let i = 0; i < count; i++) {
    const reading = await measure();
    if (!(reading.value > 0 && Number.isFinite(reading.value))) throw new Error("Invalid CPU sample");
    readings.push(reading);
  }
  const values = readings.map(r => r.value).sort((a, b) => a - b);
  return { median: values[Math.floor(count / 2)], readings };
}

/**
 * Run the standalone CPU workloads with the engine's existing raw units.
 * Each call owns its workers. Returning raw data keeps these measurements
 * separate from the versioned scores produced by executeBenchmark().
 */
export async function measureCpuSamples({ cores = navigator.hardwareConcurrency || 4, signal } = {}) {
  if (!Number.isInteger(cores) || cores < 1 || cores > 96) throw new RangeError("Invalid core count");
  const pool = [];
  const results = { single: {}, multi: {}, cores };
  const controller = new AbortController();
  const abort = () => controller.abort();
  if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
  signal?.addEventListener("abort", abort, { once: true });
  const send = (worker, message) => request(worker, message, controller.signal);
  try {
    pool.push(createWorker(samplingWorker));
    for (const [task, field] of Object.entries(single)) {
      const durationMs = task === "crypto" ? 2800 : 2600;
      results.single[task] = await sample(3, async () => {
        await send(pool[0], { task, durationMs: 250 });
        const result = await send(pool[0], { task, durationMs });
        return { value: result[field] };
      });
    }
    while (pool.length < cores) pool.push(createWorker(samplingWorker));
    const prime = task => Promise.all(pool.map(w => send(w, { task, durationMs: 100 })));
    async function measureParallel(task, durationMs) {
      const epoch = performance.timeOrigin + performance.now() + 60;
      const workers = await Promise.all(pool.map(w => send(w, {
        task, durationMs, epoch, field: single[task],
      })));
      const elapsedMs = Math.max(...workers.map(w => w.endMs));
      const work = workers.reduce((sum, w) => sum + w.work, 0);
      return { value: work * 1000 / elapsedMs, elapsedMs, workers };
    }
    for (const task of parallel) {
      await prime(task);
      results.multi[task] = await sample(3, () => measureParallel(task, 3100));
    }
    await prime("workqueue_batch");
    results.multi.workqueue = await sample(3, async () => {
      const result = await runCooperativeWorkQueue(cores, 3300, controller.signal, pool);
      return { value: result.tasksPerSec };
    });
    await prime("fp32_nbody");
    results.multi.sustained = await sample(5, () => measureParallel("fp32_nbody", 2500));
    return results;
  } finally {
    signal?.removeEventListener("abort", abort);
    controller.abort();
    pool.forEach(killWorker);
  }
}
