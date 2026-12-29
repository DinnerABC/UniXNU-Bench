/**
 * Pure HTML5 2D Canvas Retina Benchmark Certificate Card Exporter (1200x680 @ 2x DPI).
 * Zero external network images/fonts -> strictly CORS-free and CSP-safe across all browsers.
 */

import { fmtNum } from "./charts.js";

function drawRoundRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function truncateText(ctx, text, maxWidth) {
  const s = String(text || "");
  if (ctx.measureText(s).width <= maxWidth) return s;
  let lo = 0;
  let hi = s.length;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (ctx.measureText(s.slice(0, mid) + "…").width <= maxWidth) lo = mid;
    else hi = mid - 1;
  }
  return s.slice(0, Math.max(1, lo)) + "…";
}

function drawMiniRadar(ctx, cx, cy, radius, axes, dark) {
  const n = axes.length;
  if (n < 3) return;
  const pt = (i, s) => {
    const ang = -Math.PI / 2 + (i * 2 * Math.PI) / n;
    return [cx + Math.cos(ang) * radius * s, cy + Math.sin(ang) * radius * s];
  };

  for (const r of [0.33, 0.66, 1.0]) {
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const [x, y] = pt(i, r);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.strokeStyle = dark ? (r === 1 ? "rgba(255,255,255,0.18)" : "rgba(255,255,255,0.08)") : (r === 1 ? "rgba(20,20,25,0.16)" : "rgba(20,20,25,0.07)");
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  ctx.font = "600 9.5px -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
  ctx.fillStyle = dark ? "#9898a4" : "#6b6b76";
  for (let i = 0; i < n; i++) {
    const [x2, y2] = pt(i, 1);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = dark ? "rgba(255,255,255,0.09)" : "rgba(20,20,25,0.08)";
    ctx.stroke();

    const [lx, ly] = pt(i, 1.24);
    ctx.textAlign = Math.abs(lx - cx) < 8 ? "center" : lx < cx ? "right" : "left";
    ctx.textBaseline = "middle";
    ctx.fillText(axes[i].label, lx, ly);
  }

  ctx.beginPath();
  axes.forEach((a, i) => {
    const [x, y] = pt(i, Math.max(0.1, Math.min(1, a.norm)));
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.closePath();
  ctx.fillStyle = dark ? "rgba(59, 130, 246, 0.24)" : "rgba(37, 99, 235, 0.16)";
  ctx.fill();
  ctx.strokeStyle = dark ? "#60a5fa" : "#2563eb";
  ctx.lineWidth = 1.8;
  ctx.stroke();

  axes.forEach((a, i) => {
    const [x, y] = pt(i, Math.max(0.1, Math.min(1, a.norm)));
    ctx.beginPath();
    ctx.arc(x, y, 2.8, 0, Math.PI * 2);
    ctx.fillStyle = dark ? "#60a5fa" : "#2563eb";
    ctx.fill();
  });
}

/**
 * Render and trigger PNG download for a benchmark result or leaderboard run.
 * @param {object} info
 * @param {"zh"|"en"} lang
 */
export async function exportScoreCardPng(info, lang = "zh") {
  const isZh = lang === "zh";
  const dark = document.documentElement.dataset.theme === "dark";
  const W = 600;
  const H = 340;
  const SCALE = 2;

  const canvas = document.createElement("canvas");
  canvas.width = W * SCALE;
  canvas.height = H * SCALE;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D Canvas unavailable");
  ctx.scale(SCALE, SCALE);

  const pal = dark
    ? {
        bg: "#121215",
        border: "#27272e",
        well: "#1b1b20",
        wellBorder: "#2a2a33",
        ink: "#f4f4f6",
        sec: "#b4b4c0",
        muted: "#7e7e8a",
        accent: "#3b82f6",
        okBg: "rgba(16, 185, 129, 0.16)",
        okFg: "#34d399",
        warnBg: "rgba(245, 158, 11, 0.16)",
        warnFg: "#fbbf24",
      }
    : {
        bg: "#f7f7f4",
        border: "#dfdfd8",
        well: "#ffffff",
        wellBorder: "#e8e8e2",
        ink: "#16161a",
        sec: "#4c4c56",
        muted: "#787882",
        accent: "#2563eb",
        okBg: "rgba(5, 150, 105, 0.11)",
        okFg: "#059669",
        warnBg: "rgba(217, 119, 6, 0.12)",
        warnFg: "#b45309",
      };

  // Card background
  drawRoundRect(ctx, 0, 0, W, H, 16);
  ctx.fillStyle = pal.bg;
  ctx.fill();
  ctx.save();
  ctx.clip();

  // Subtle editorial top hairline accent
  ctx.fillStyle = pal.accent;
  ctx.fillRect(0, 0, W, 3);

  const pad = 24;

  // Brand mark
  drawRoundRect(ctx, pad, 20, 24, 24, 6);
  ctx.fillStyle = dark ? "#f4f4f6" : "#17171b";
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(pad + 5.5, 20 + 16.5);
  ctx.lineTo(pad + 9.5, 20 + 8);
  ctx.lineTo(pad + 13, 20 + 13);
  ctx.lineTo(pad + 15.5, 20 + 9.5);
  ctx.lineTo(pad + 19, 20 + 16.5);
  ctx.strokeStyle = dark ? "#121215" : "#ffffff";
  ctx.lineWidth = 1.9;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.stroke();

  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.font = "700 14px -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
  ctx.fillStyle = pal.ink;
  ctx.fillText("UniXNU Bench", pad + 32, 32);

  const verText = info.benchVersion || "v2.5";
  const brandW = ctx.measureText("UniXNU Bench").width;
  ctx.font = "600 10.5px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
  ctx.fillStyle = pal.muted;
  ctx.fillText(verText, pad + 38 + brandW, 32.5);

  // Verified badge + domain right
  ctx.textAlign = "right";
  ctx.font = "600 10.5px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
  ctx.fillStyle = pal.muted;
  ctx.fillText("unixnu-bench.com", W - pad, 32);

  const verLabel = info.verified
    ? (isZh ? "✓ 已核验真机" : "✓ Verified HW")
    : (isZh ? "浏览器实测" : "Browser Run");
  ctx.font = "600 10px -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
  const pillW = ctx.measureText(verLabel).width + 16;
  const pillX = W - pad - ctx.measureText("unixnu-bench.com").width - 12 - pillW;
  drawRoundRect(ctx, pillX, 22, pillW, 20, 99);
  ctx.fillStyle = info.verified ? pal.okBg : pal.warnBg;
  ctx.fill();
  ctx.textAlign = "center";
  ctx.fillStyle = info.verified ? pal.okFg : pal.warnFg;
  ctx.fillText(verLabel, pillX + pillW / 2, 32.5);

  // Device title & hardware meta line
  ctx.textAlign = "left";
  ctx.font = "700 19px -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
  ctx.fillStyle = pal.ink;
  const titleStr = truncateText(ctx, info.deviceTitle || info.socName || "Hardware Benchmark", W - pad * 2);
  ctx.fillText(titleStr, pad, 66);

  ctx.font = "500 11.5px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
  ctx.fillStyle = pal.sec;
  const metaParts = [
    info.socLabel,
    info.osLabel,
    info.coresRamLabel,
    info.gpuLabel,
    info.author ? `@${info.author}` : "",
  ].filter(Boolean);
  ctx.fillText(truncateText(ctx, metaParts.join(" · "), W - pad * 2), pad, 88);

  // Left section: Hero Score card + Category grid
  const leftW = 382;
  const heroY = 108;
  const heroH = 84;
  drawRoundRect(ctx, pad, heroY, leftW, heroH, 12);
  ctx.fillStyle = pal.well;
  ctx.fill();
  ctx.strokeStyle = pal.wellBorder;
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.font = "600 11px -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
  ctx.fillStyle = pal.muted;
  ctx.fillText((info.primaryLabel || (isZh ? "综合得分" : "OVERALL SCORE")).toUpperCase(), pad + 16, heroY + 21);

  ctx.font = "700 38px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
  ctx.fillStyle = pal.ink;
  ctx.fillText(fmtNum(info.primaryScore), pad + 16, heroY + 56);

  // Right side of Hero card: SMP scaling & Adaptation pills
  const badges = [];
  if (info.smpRatio) badges.push(isZh ? `多核扩展 ${info.smpRatio}×` : `SMP ${info.smpRatio}×`);
  if (info.adaptPct !== null && info.adaptPct !== undefined) badges.push(isZh ? `适配度 ${info.adaptPct}%` : `Adapt ${info.adaptPct}%`);
  if (info.vsBaseline) badges.push(info.vsBaseline);
  ctx.textAlign = "right";
  ctx.font = "600 11px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
  badges.forEach((b, idx) => {
    ctx.fillStyle = idx === 0 ? pal.accent : pal.sec;
    ctx.fillText(b, pad + leftW - 16, heroY + 26 + idx * 19);
  });

  // Mini metric tiles (up to 5 tiles)
  const tiles = (info.tiles || []).slice(0, 5);
  if (tiles.length) {
    const gap = 8;
    const tileY = 202;
    const tileH = 88;
    const tileW = (leftW - gap * (tiles.length - 1)) / tiles.length;
    tiles.forEach((t, idx) => {
      const tx = pad + idx * (tileW + gap);
      drawRoundRect(ctx, tx, tileY, tileW, tileH, 10);
      ctx.fillStyle = pal.well;
      ctx.fill();
      ctx.strokeStyle = pal.wellBorder;
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.textAlign = "left";
      ctx.font = "600 10.5px -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
      ctx.fillStyle = pal.muted;
      ctx.fillText(truncateText(ctx, t.label, tileW - 16), tx + 10, tileY + 20);

      ctx.font = "700 16px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
      ctx.fillStyle = pal.ink;
      ctx.fillText(fmtNum(t.value), tx + 10, tileY + 46);

      if (t.sub) {
        ctx.font = "500 9.5px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
        ctx.fillStyle = pal.muted;
        ctx.fillText(truncateText(ctx, t.sub, tileW - 16), tx + 10, tileY + 70);
      }
    });
  }

  // Right section: Radar panel
  const rightX = pad + leftW + 12;
  const rightW = W - pad - rightX;
  drawRoundRect(ctx, rightX, heroY, rightW, 182, 12);
  ctx.fillStyle = pal.well;
  ctx.fill();
  ctx.strokeStyle = pal.wellBorder;
  ctx.lineWidth = 1;
  ctx.stroke();

  const sc = info.scores || {};
  const radarAxes = [
    { label: isZh ? "综合" : "OVR", norm: (sc.overall || info.primaryScore || 0) / 26000 },
    { label: isZh ? "单核" : "1T", norm: (sc.cpu_single || 0) / 5500 },
    { label: isZh ? "多核" : "NT", norm: (sc.cpu_multi || 0) / 28000 },
    { label: isZh ? "内存" : "MEM", norm: (sc.memory || 0) / 11000 },
    { label: "GPU", norm: Math.log10(Math.max(10, sc.gpu || 10)) / Math.log10(450000) },
  ];
  if (sc.npu) {
    radarAxes.push({ label: "NPU", norm: Math.log10(Math.max(10, sc.npu)) / Math.log10(60000) });
  }
  drawMiniRadar(ctx, rightX + rightW / 2, heroY + 95, 52, radarAxes, dark);

  // Footer
  ctx.textAlign = "left";
  ctx.font = "500 10.5px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
  ctx.fillStyle = pal.muted;
  const dateStr = info.timestamp ? info.timestamp.slice(0, 10) : new Date().toISOString().slice(0, 10);
  const footLeft = [
    info.runId ? `#${info.runId}` : "",
    `${info.subtestCount || 0} ${isZh ? "项权威子测试" : "subtests"}`,
    dateStr,
  ].filter(Boolean).join(" · ");
  ctx.fillText(footLeft, pad, H - 22);

  ctx.textAlign = "right";
  ctx.fillText(
    isZh ? "开源跨平台硬件基准 · Geekbench 级真实工作负载" : "Open-Source Cross-Platform Hardware Benchmark",
    W - pad,
    H - 22
  );

  ctx.restore();
  drawRoundRect(ctx, 0.5, 0.5, W - 1, H - 1, 16);
  ctx.strokeStyle = pal.border;
  ctx.lineWidth = 1;
  ctx.stroke();

  const blob = await new Promise((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("PNG encode failed"))), "image/png");
  });
  const slug = String(info.socId || info.deviceTitle || "device")
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "") || "run";
  const filename = `unixnu-bench-${slug}-${info.primaryScore || 0}.png`;
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 3000);
  return filename;
}
