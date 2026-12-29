/**
 * UniXNU Bench Version Changelog & Startup Modal (strictly CSP-safe, zero inline handlers).
 */

import { escapeHtml } from "./charts.js";

export const CHANGELOG_ENTRIES = [
  {
    version: "v2.5",
    date: "2026-12-29",
    latest: true,
    titleZh: "Geekbench 级权威工作负载、双机雷达对比与独立域名上线",
    titleEn: "Geekbench-Class Workloads, Dual-Device Radar Compare & Official Domain",
    itemsZh: [
      ["新增 11 项权威子测试（总计 39–42 项）", "加入 WASM SIMD128 (f32x4) 向量算力、Clang/AST 编译语法树与 SSA 常量折叠、1.6 万节点路网图 A* 导航、Sobel + 1024 点复数 FFT、全核 SIMD128、P+E 大小核动态任务窃取队列、内存数据库 Hash-Join、PDF 2D 矢量贝塞尔排版、3-Pass HDR Kawase 泛光 + ACES 色调映射、6.5 万粒子 3D 旋度流体模拟及端侧大模型 LLM Q4_0（RMSNorm + RoPE + SwiGLU）解码吞吐。"],
      ["NPU 正式纳入综合总分", "v2.5 五维几何加权升级为 单核 23% · 多核 28% · 内存 14% · GPU 25% · NPU 10%，全面反映现代 SoC 异构 AI 实力。"],
      ["双机雷达对比 & 权威基准参照 & 跑分图卡", "详情弹窗支持「设为对比基准」叠加双机五维/六维雷达与全子项百分比差值，内置骁龙 8 Gen 2 / SM8850P / Apple M4 Max 等权威基准参照条及 SMP 多核扩展比，并支持一键导出 1200×680 Retina 高清跑分图卡 PNG。"],
      ["启用官方主域名 unixnu-bench.com & 底层修复", "全站迁移至 unixnu-bench.com（旧地址保留平滑跳转提示），修复原生客户端 clang++ -O2 内存带宽死存储消除及移动端 CPU INT8 主线程调度瓶颈。"],
    ],
    itemsEn: [
      ["11 New Geekbench-Class Subtests (39–42 Total)", "Added WASM SIMD128 (f32x4), Clang/AST compiler & SSA constant folding, 16K-node road graph A* search, Sobel + 1024-pt complex FFT, all-core SIMD128, cooperative P+E heterogeneous work-stealing queue, in-memory DB Hash-Join, PDF 2D Bezier vector render, 3-Pass HDR Kawase Bloom + ACES tone-map, 65K-particle 3D curl-noise fluid advection, and on-device LLM Q4_0 (RMSNorm + RoPE + SwiGLU) token decode."],
      ["NPU Folded into Overall Score", "Upgraded v2.5 composite geometric weights to Single 23% · Multi 28% · Memory 14% · GPU 25% · NPU 10%."],
      ["Pin-to-Compare Radar, Reference Baselines & Score Cards", "Pin any run to overlay dual-device 5/6-axis radar charts with % deltas, view Snapdragon 8 Gen 2 / SM8850P / Apple M4 Max reference anchor bars & SMP scaling, and export 1200×680 Retina PNG score cards."],
      ["Official Domain unixnu-bench.com & Bug Fixes", "Launched unixnu-bench.com with legacy redirect notice; fixed native client clang++ -O2 memcpy dead-store elimination and Worker-thread CPU INT8 throughput."],
    ],
  },
  {
    version: "v2.4",
    date: "2026-12-29",
    latest: false,
    titleZh: "移动 / Apple TBDR 渲染管线防跳帧与 GPU 计分校准",
    titleEn: "TBDR Dead-Draw Prevention & GPU Scoring Calibration",
    itemsZh: [
      ["阻断 TBDR 显卡死绘制剔除", "为全屏高负载着色器与 3D 光线步进启用半透明混合（GL_BLEND）及四角轮转 readPixels + gl.finish 同步，彻底解决 Apple AGX / Mali / Adreno 驱动跳过被覆盖帧导致的异常虚高。"],
      ["风控离群检测与权重校准", "平衡 3D 光线步进计分权重，从吞吐量离群中位数检测中排除 PSO 着色器编译延迟项，消除正常真机误判。"],
    ],
    itemsEn: [
      ["Defeated TBDR Dead-Draw Elision", "Enabled translucent GL_BLEND and 4-corner rotating readPixels + gl.finish sync on fullscreen ALU & raymarching passes so Apple AGX / Mali / Adreno drivers execute every draw."],
      ["Balanced Raymarching & Outlier Audit", "Calibrated 3D raymarching weight and excluded PSO compile latency from throughput outlier median checks."],
    ],
  },
  {
    version: "v2.3",
    date: "2026-12-27",
    latest: false,
    titleZh: "NPU / ANE 算力套件、36 项 Metal 深度体检与双榜分离",
    titleEn: "NPU / ANE AI Suite, 36-Check Metal Probe & Split Leaderboards",
    itemsZh: [
      ["NPU / ANE & Metal AI 测试", "新增 WebNN、WebGPU FP16 Tiled GEMM、INT8 量化矩阵乘与 Attention + GELU 测试；终端探针支持识别 AppleNeuralEngine、CoreML、MPSGraph、QNN HTP 与 SME/I8MM/BF16 指令集。"],
      ["36 项 Metal 与转译着色器体检", "实时检测 WebGL2 / WebGPU → Metal 浮点缓冲、纹理压缩、计算管线及 GLSL → MSL 着色器转译兼容性，精准定位 UniXNU 驱动适配短板。"],
      ["UniXNU / 桌面端双榜分离 & 防作弊加固", "拆分 UniXNU 移植榜与桌面端榜（含桌面端螃蟹彩蛋），支持同用户同机型自动去重保留最新版成绩，升级 Payload 绑定式顺序 SHA-256 算力证明（PoE v2）与前端 SHA-384 SRI 完整性保护。"],
    ],
    itemsEn: [
      ["NPU / ANE & Metal AI Compute", "Added WebNN, WebGPU FP16 GEMM, INT8 MAC, and Attention + GELU kernels plus terminal probing for ANE, CoreML, MPSGraph, QNN HTP, and SME/I8MM/BF16 ISA flags."],
      ["36-Check Metal & Shader Translation Probe", "Runtime probing across WebGL2/WebGPU → Metal framebuffers, compressed textures, compute, and GLSL → MSL translation edge cases."],
      ["Split UniXNU / Desktop Boards & Anti-Cheat v2", "Separated UniXNU and Desktop leaderboards with automatic legacy-version deduplication, payload-bound sequential SHA-256 PoE v2, and SHA-384 SRI bundles."],
    ],
  },
  {
    version: "v2.2",
    date: "2026-12-25",
    latest: false,
    titleZh: "全平台开放架构、极限烤机模式与多卡算力服支持",
    titleEn: "Cross-Platform Support, Extreme Burn-In Mode & Multi-GPU Servers",
    itemsZh: [
      ["全平台系统与芯片代号库扩充", "开放支持 UniXNU、白苹果、黑苹果、Android、Windows (x64 / WoA)、鸿蒙 HarmonyOS 与 Linux，大幅扩充高通/联发科/Apple/x86 SoC 库并修复移动端冻结 UA 系统版本号识别。"],
      ["极限性能烤机（Extreme）与多卡适配", "新增 2K 256-Iter FP32、112 步光追软阴影 + AO、48 层显存带宽及 5 波持续稳态烤机，适配 4×/8× 多 GPU 算力服务器与无头终端设备码授权。"],
    ],
    itemsEn: [
      ["Open Cross-Platform Support & Expanded SoC Catalog", "Full support across UniXNU, macOS, Hackintosh, iOS/iPadOS, Android, Windows (x64/WoA), HarmonyOS, and Linux with frozen browser UA version correction."],
      ["Extreme Burn-In Mode & Multi-GPU Servers", "Added 2K FP32 burn-in, 112-step soft-shadow raymarching, 48-layer VRAM overdraw, 5-wave thermal torture, and RFC-8628 headless server auth."],
    ],
  },
  {
    version: "v2.0",
    date: "2026-12-24",
    latest: false,
    titleZh: "终端真机硬件核验与开源基准测试首发",
    titleEn: "Terminal Hardware Attestation & Initial Open-Source Release",
    itemsZh: [
      ["单次会话绑定终端核验（probe.sh / probe.ps1）", "直接采集 IODeviceTree / Android getprop / Windows WMI 真实底层硬件信息，绑定当前浏览器会话防止伪造与跨端代跑。"],
      ["GitHub OAuth 与 UniXNU 适配仓库关联", "支持 GitHub 一键登录，自动识别并展示开发者名下 UniXNU-* 移植板型仓库与 6 大子系统适配度评估。"],
    ],
    itemsEn: [
      ["Single-Use Terminal Attestation (probe.sh / probe.ps1)", "Reads ground-truth IODeviceTree, Android getprop, and Windows WMI hardware identity bound to the active browser session."],
      ["GitHub OAuth & UniXNU Repo Linking", "Links developers' UniXNU-* board repositories and evaluates 6 Apple-critical subsystem adaptation checks."],
    ],
  },
];

export function closeChangelogModal() {
  const el = document.getElementById("changelog-modal");
  if (el) el.remove();
}

export function isChangelogModalOpen() {
  return Boolean(document.getElementById("changelog-modal"));
}

export function showChangelogModal(lang = "zh") {
  const isZh = lang === "zh";
  let wrap = document.getElementById("changelog-modal");
  const alreadyOpen = Boolean(wrap);
  if (!wrap) {
    wrap = document.createElement("div");
    wrap.id = "changelog-modal";
    wrap.className = "modal-backdrop changelog-backdrop";
  }

  const timelineHtml = CHANGELOG_ENTRIES.map((entry) => {
    const title = isZh ? entry.titleZh : entry.titleEn;
    const items = isZh ? entry.itemsZh : entry.itemsEn;
    return `
      <article class="cl-entry ${entry.latest ? "is-latest" : ""}">
        <span class="cl-node" aria-hidden="true"></span>
        <div class="cl-entry-head">
          <span class="cl-ver mono">${escapeHtml(entry.version)}</span>
          ${entry.latest ? `<span class="cl-latest-pill">${isZh ? "当前最新" : "LATEST"}</span>` : ""}
          <span class="cl-date mono">${escapeHtml(entry.date)}</span>
        </div>
        <h3 class="cl-entry-title">${escapeHtml(title)}</h3>
        <ul class="cl-list">
          ${items
            .map(
              ([lead, desc]) =>
                `<li><strong>${escapeHtml(lead)}</strong><span class="cl-sep"> — </span><span>${escapeHtml(desc)}</span></li>`
            )
            .join("")}
        </ul>
      </article>
    `;
  }).join("");

  wrap.innerHTML = `
    <div class="modal-panel changelog-panel" role="dialog" aria-modal="true" aria-labelledby="changelog-modal-title">
      <div class="changelog-head">
        <div>
          <div class="changelog-kicker mono">CHANGELOG · ${escapeHtml(CHANGELOG_ENTRIES[0].version)}</div>
          <h2 id="changelog-modal-title" class="changelog-title">${isZh ? "UniXNU Bench 更新日志" : "UniXNU Bench Changelog"}</h2>
        </div>
        <button type="button" class="modal-close" id="changelog-close-btn" aria-label="Close">×</button>
      </div>

      <div class="changelog-body">
        <div class="cl-timeline">
          ${timelineHtml}
        </div>
      </div>

      <div class="changelog-foot">
        <a href="https://github.com/PiPiGaui/UniXNU-Bench/commits/main" target="_blank" rel="noopener" class="cl-gh-link mono">
          ${isZh ? "查看完整 GitHub 提交记录 ↗" : "View full commits on GitHub ↗"}
        </a>
        <button type="button" class="btn btn-primary" id="changelog-ok-btn">${isZh ? "我知道了" : "Got it"}</button>
      </div>
    </div>
  `;

  if (!alreadyOpen) {
    document.body.appendChild(wrap);
  }

  wrap.querySelector("#changelog-close-btn")?.addEventListener("click", closeChangelogModal);
  wrap.querySelector("#changelog-ok-btn")?.addEventListener("click", closeChangelogModal);
  if (!wrap._backdropBound) {
    wrap._backdropBound = true;
    wrap.addEventListener("click", (e) => {
      if (e.target.id === "changelog-modal") closeChangelogModal();
    });
  }
}
