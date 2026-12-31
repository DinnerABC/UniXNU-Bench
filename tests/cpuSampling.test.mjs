// Run with node --test tests/cpuSampling.test.mjs on Node 22+.
import assert from "node:assert/strict";
import test from "node:test";
import { measureCpuSamples } from "../frontend/js/cpuSampling.js";

test("CPU diagnostics reject invalid worker counts before starting work", async () => {
  for (const cores of [0, 1.5, 97, NaN]) {
    await assert.rejects(measureCpuSamples({ cores }), RangeError);
  }
});

test("CPU diagnostics honor cancellation before worker creation", async () => {
  await assert.rejects(measureCpuSamples({ cores: 2, signal: AbortSignal.abort() }),
    { name: "AbortError" });
});

test("CPU samples reuse workers and charge the last worker's overrun", async t => {
  const workers = [];
  class TestWorker {
    constructor() {
      this.index = workers.length;
      workers.push(this);
    }
    terminate() { this.stopped = true; }
    postMessage({ task, durationMs, epoch }) {
      assert.ok(!this.stopped);
      let data;
      if (epoch !== undefined) {
        this.epochs ??= [];
        this.epochs.push(epoch);
        data = { startMs: 0, endMs: durationMs + this.index * 100, work: 10 };
      } else if (task === "workqueue_batch") {
        data = { done: 4 };
      } else {
        this.calls ??= [];
        this.calls.push([task, durationMs]);
        const rate = [7, 100, 5][Math.floor((this.calls.length - 1) / 2) % 3];
        data = { mops: rate, mnodes: rate, gflops: rate, mpix: rate, mbps: rate, mrays: rate };
      }
      queueMicrotask(() => this.onmessage({ data }));
    }
  }
  const previous = globalThis.Worker;
  globalThis.Worker = TestWorker;
  t.after(() => {
    if (previous === undefined) delete globalThis.Worker;
    else globalThis.Worker = previous;
  });
  // Advance the cooperative queue clock without burning CPU for real waves.
  let now = 0;
  t.mock.method(performance, "now", () => now += 100);
  const result = await measureCpuSamples({ cores: 2 });
  assert.equal(workers.length, 2);
  assert.ok(workers.every(w => w.stopped));
  assert.deepEqual(workers[0].epochs, workers[1].epochs);
  assert.equal(workers[0].epochs.length, 20);
  assert.equal(Object.keys(result.single).length, 11);
  assert.equal(Object.keys(result.multi).length, 7);
  assert.deepEqual(workers[0].calls.slice(0, 6).map(c => c[1]), [250, 2600, 250, 2600, 250, 2600]);
  assert.equal(result.single.int_sieve.median, 7);
  assert.equal(result.multi.fp64_gemm.median, 20000 / 3200);
  assert.equal(result.multi.sustained.readings.length, 5);
  assert.equal(result.multi.sustained.median, 20000 / 2600);
});
