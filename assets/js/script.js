// ======================== ELEMENTOS ========================
const canvas = document.getElementById("plot");
const ctx = canvas.getContext("2d");
const exprIn = document.getElementById("expr");
const xminIn = document.getElementById("xmin");
const xmaxIn = document.getElementById("xmax");
const yminIn = document.getElementById("ymin");
const ymaxIn = document.getElementById("ymax");
const samplesIn = document.getElementById("samples");
const drawBtn = document.getElementById("draw");
const resetBtn = document.getElementById("reset");
const titleSpan = document.getElementById("title");
const gridSel = document.getElementById("grid");
const coordsSpan = document.getElementById("coords");
const statsSpan = document.getElementById("stats");
const downloadBtn = document.getElementById("download");
const toast = document.getElementById("toast");
const loadingOverlay = document.getElementById("loadingOverlay");
const calcTimeSpan = document.getElementById("calcTime");

// ======================== TOAST NOTIFICATIONS ========================
let toastTimeout;

function showToast(message, type = "error", duration = 3500) {
  clearTimeout(toastTimeout);
  toast.textContent = message;
  toast.className = "toast " + type;
  requestAnimationFrame(() => {
    toast.classList.add("show");
  });
  toastTimeout = setTimeout(() => {
    toast.classList.remove("show");
  }, duration);
}

// ======================== BOTONERA MATEMÁTICA ========================
function insertIntoExpr(text) {
  const start = exprIn.selectionStart;
  const end = exprIn.selectionEnd;
  const newValue =
    exprIn.value.substring(0, start) + text + exprIn.value.substring(end);
  exprIn.value = newValue;
  exprIn.focus();
  exprIn.setSelectionRange(start + text.length, start + text.length);
  exprIn.classList.remove("error");
}

document.querySelectorAll(".math-btn[data-insert]").forEach((btn) => {
  btn.addEventListener("click", (e) => {
    e.preventDefault();
    const insertText = btn.getAttribute("data-insert");
    insertIntoExpr(insertText);
  });
});

document.getElementById("clearInput").addEventListener("click", () => {
  exprIn.value = "";
  exprIn.focus();
  exprIn.classList.remove("error");
});

document.getElementById("backspace").addEventListener("click", () => {
  const current = exprIn.value;
  const start = exprIn.selectionStart;
  const end = exprIn.selectionEnd;
  if (start === end && start > 0) {
    exprIn.value = current.substring(0, start - 1) + current.substring(end);
    exprIn.setSelectionRange(start - 1, start - 1);
  } else if (start !== end) {
    exprIn.value = current.substring(0, start) + current.substring(end);
    exprIn.setSelectionRange(start, start);
  }
  exprIn.focus();
});

// Keyboard: Enter to draw
exprIn.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    drawFunction();
  }
});

// ======================== MOUSE RIPPLE ON BUTTONS ========================
document.querySelectorAll(".math-btn").forEach((btn) => {
  btn.addEventListener("mousemove", (e) => {
    const rect = btn.getBoundingClientRect();
    btn.style.setProperty("--mx", ((e.clientX - rect.left) / rect.width * 100) + "%");
    btn.style.setProperty("--my", ((e.clientY - rect.top) / rect.height * 100) + "%");
  });
});

// ======================== CANVAS RESIZE ========================
function resizeCanvas() {
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return;
  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

const resizeObserver = new ResizeObserver(() => {
  resizeCanvas();
  drawFunction();
});
resizeObserver.observe(canvas);

// ======================== MATH COMPILATION ========================
function compileExpr(expr) {
  try {
    const fn = new Function("x", "with (Math) { return (" + expr + "); }");
    fn(0);
    return fn;
  } catch (e) {
    throw new Error("Expresión inválida: " + e.message);
  }
}

// ======================== COORDINATE MAPPING ========================
function mapX(x, xmin, xmax, w) {
  return ((x - xmin) / (xmax - xmin)) * w;
}
function mapY(y, ymin, ymax, h) {
  return h - ((y - ymin) / (ymax - ymin)) * h;
}

// ======================== GRID & AXES ========================
function drawGrid(ctx, w, h) {
  ctx.save();
  ctx.globalAlpha = 0.15;
  ctx.lineWidth = 0.6;
  ctx.strokeStyle = "rgba(200, 220, 255, 0.2)";
  const nx = 14;
  const ny = 10;
  for (let i = 0; i <= nx; i++) {
    const x = (i / nx) * w;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let j = 0; j <= ny; j++) {
    const y = (j / ny) * h;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
  ctx.restore();
}

function drawAxes(ctx, w, h, xmin, xmax, ymin, ymax) {
  ctx.save();
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = "rgba(255,255,240,0.25)";
  ctx.fillStyle = "#8899b5";
  ctx.font = "10px 'JetBrains Mono', 'Fira Code', monospace";
  ctx.textAlign = "center";
  if (ymin <= 0 && ymax >= 0) {
    const y0 = mapY(0, ymin, ymax, h);
    ctx.beginPath();
    ctx.moveTo(0, y0);
    ctx.lineTo(w, y0);
    ctx.stroke();
  }
  if (xmin <= 0 && xmax >= 0) {
    const x0 = mapX(0, xmin, xmax, w);
    ctx.beginPath();
    ctx.moveTo(x0, 0);
    ctx.lineTo(x0, h);
    ctx.stroke();
  }
  const ticks = 6;
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  for (let i = 0; i <= ticks; i++) {
    const x = xmin + (i * (xmax - xmin)) / ticks;
    const px = mapX(x, xmin, xmax, w);
    ctx.fillText(roundNice(x, 5), px + 3, h + 4);
  }
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  for (let j = 0; j <= 5; j++) {
    const y = ymin + (j * (ymax - ymin)) / 5;
    const py = mapY(y, ymin, ymax, h);
    ctx.fillText(roundNice(y, 5), -4, py);
  }
  ctx.restore();
}

function roundNice(v, dec) {
  if (Math.abs(v) < 1e-12) return "0";
  return Number(v).toFixed(dec).replace(/\.?0+$/, "");
}

// ======================== AUTO Y RANGE ========================
function computeAutoY(xmin, xmax, fn, samples) {
  const dx = (xmax - xmin) / (samples - 1);
  let yminVal = Infinity, ymaxVal = -Infinity;
  for (let i = 0; i < samples; i++) {
    const x = xmin + i * dx;
    try {
      const y = fn(x);
      if (Number.isFinite(y)) {
        if (y < yminVal) yminVal = y;
        if (y > ymaxVal) ymaxVal = y;
      }
    } catch (e) {
      continue;
    }
  }
  if (!isFinite(yminVal)) { yminVal = -1; ymaxVal = 1; }
  if (yminVal === ymaxVal) { yminVal -= 1; ymaxVal += 1; }
  const padding = Math.max(0.05 * (ymaxVal - yminVal), 0.2);
  return { ymin: yminVal - padding, ymax: ymaxVal + padding };
}

// ======================== MAIN DRAW ========================
let drawTimeout;

function drawFunction() {
  // Show loading
  loadingOverlay.classList.add("active");

  // Use requestAnimationFrame + timeout to let UI breathe
  if (drawTimeout) cancelAnimationFrame(drawTimeout);
  drawTimeout = requestAnimationFrame(() => {
    const t0 = performance.now();

    resizeCanvas();
    const expr = exprIn.value.trim() || "0";
    titleSpan.innerText = "f(x) = " + expr;
    exprIn.classList.remove("error");

    let fn;
    try {
      fn = compileExpr(expr);
    } catch (e) {
      exprIn.classList.add("error");
      showToast(e.message, "error");
      loadingOverlay.classList.remove("active");
      return;
    }

    let xmin = parseFloat(xminIn.value);
    let xmax = parseFloat(xmaxIn.value);
    if (xmin >= xmax) {
      showToast("xmin debe ser menor que xmax", "error");
      loadingOverlay.classList.remove("active");
      return;
    }

    let samples = Math.min(8000, Math.max(200, parseInt(samplesIn.value) || 1200));

    const userYminRaw = yminIn.value.trim();
    const userYmaxRaw = ymaxIn.value.trim();
    const useAutoY = userYminRaw === "" || userYmaxRaw === "";

    let finalYmin, finalYmax;
    if (useAutoY) {
      const auto = computeAutoY(xmin, xmax, fn, samples);
      finalYmin = auto.ymin;
      finalYmax = auto.ymax;
    } else {
      finalYmin = parseFloat(userYminRaw);
      finalYmax = parseFloat(userYmaxRaw);
      if (!isFinite(finalYmin)) finalYmin = -2;
      if (!isFinite(finalYmax)) finalYmax = 2;
    }
    if (finalYmin >= finalYmax) {
      finalYmin -= 1;
      finalYmax += 1;
    }

    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    ctx.clearRect(0, 0, w, h);

    if (gridSel.value === "true") drawGrid(ctx, w, h);
    drawAxes(ctx, w, h, xmin, xmax, finalYmin, finalYmax);

    const dx = (xmax - xmin) / (samples - 1);

    // --- First pass: collect finite values ---
    const points = [];
    for (let i = 0; i < samples; i++) {
      const x = xmin + i * dx;
      let y;
      try { y = fn(x); } catch (e) { y = NaN; }
      if (Number.isFinite(y)) {
        points.push({ x, y });
      }
    }

    // --- Draw line with gradient ---
    if (points.length > 1) {
      const gradient = ctx.createLinearGradient(0, 0, w, 0);
      gradient.addColorStop(0, "#60a5fa");
      gradient.addColorStop(0.5, "#a78bfa");
      gradient.addColorStop(1, "#f472b6");
      ctx.beginPath();
      ctx.lineWidth = 2.8;
      ctx.strokeStyle = gradient;
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      ctx.shadowColor = "rgba(96,165,250,0.3)";
      ctx.shadowBlur = 6;

      let started = false;
      for (const p of points) {
        const px = mapX(p.x, xmin, xmax, w);
        const py = mapY(p.y, finalYmin, finalYmax, h);
        if (!started) {
          ctx.moveTo(px, py);
          started = true;
        } else {
          ctx.lineTo(px, py);
        }
      }
      ctx.stroke();
      ctx.shadowBlur = 0;

      // --- Summary ---
      const yVals = points.map(p => p.y);
      const minY = Math.min(...yVals);
      const maxY = Math.max(...yVals);
      statsSpan.innerHTML =
        `<span style="color:#60a5fa">▾</span> ${minY.toFixed(4)} ` +
        `<span style="color:#f472b6">▴</span> ${maxY.toFixed(4)} ` +
        `<span style="opacity:0.4">|</span> ${points.length} pts`;
    } else {
      statsSpan.innerText = "⚠️ Sin datos finitos en el rango";
    }

    const elapsed = (performance.now() - t0).toFixed(1);
    calcTimeSpan.textContent = elapsed + "ms";
    loadingOverlay.classList.remove("active");
  });
}

// ======================== EVENTS ========================
drawBtn.addEventListener("click", drawFunction);

resetBtn.addEventListener("click", () => {
  exprIn.value = "-Math.cos(14.134725*Math.log(x))";
  xminIn.value = "0";
  xmaxIn.value = "10";
  yminIn.value = "";
  ymaxIn.value = "";
  samplesIn.value = "1800";
  gridSel.value = "true";
  exprIn.classList.remove("error");
  drawFunction();
  showToast("Valores restablecidos", "success", 2000);
});

downloadBtn.addEventListener("click", () => {
  const link = document.createElement("a");
  link.download = "grafico.png";
  link.href = canvas.toDataURL("image/png");
  link.click();
  showToast("PNG descargado ✓", "success", 2000);
});

// ======================== MOUSE COORDINATES ========================
canvas.addEventListener("mousemove", (ev) => {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.clientWidth / Math.max(rect.width, 1);
  const scaleY = canvas.clientHeight / Math.max(rect.height, 1);
  let xpx = (ev.clientX - rect.left) * scaleX;
  let ypx = (ev.clientY - rect.top) * scaleY;
  xpx = Math.min(Math.max(0, xpx), canvas.clientWidth);
  ypx = Math.min(Math.max(0, ypx), canvas.clientHeight);

  const xmin = parseFloat(xminIn.value) || 0;
  const xmax = parseFloat(xmaxIn.value) || 1;
  let yminRaw = yminIn.value.trim();
  let ymaxRaw = ymaxIn.value.trim();
  let ymin = yminRaw === "" ? -2 : parseFloat(yminRaw);
  let ymax = ymaxRaw === "" ? 2 : parseFloat(ymaxRaw);
  if (!isFinite(ymin)) ymin = -2;
  if (!isFinite(ymax)) ymax = 2;

  const x = xmin + (xpx / canvas.clientWidth) * (xmax - xmin);
  const y = ymin + ((canvas.clientHeight - ypx) / canvas.clientHeight) * (ymax - ymin);

  const coordsText = document.querySelector(".coords-text");
  if (coordsText) {
    coordsText.innerHTML = `x = <strong>${x.toFixed(5)}</strong> &nbsp;|&nbsp; y ≈ <strong>${y.toFixed(5)}</strong>`;
  } else {
    coordsSpan.innerHTML = `🖱 x = ${x.toFixed(5)} | y ≈ ${y.toFixed(5)}`;
  }
});

canvas.addEventListener("mouseleave", () => {
  const coordsText = document.querySelector(".coords-text");
  if (coordsText) {
    coordsText.textContent = "Mouse sobre la gráfica";
  } else {
    coordsSpan.innerHTML = "🖱 Mouse sobre la gráfica";
  }
});

// ======================== INIT ========================
window.addEventListener("load", () => {
  resizeCanvas();
  drawFunction();
});

// Re-draw on parameter change (debounced)
[xminIn, xmaxIn, yminIn, ymaxIn, samplesIn, gridSel].forEach(el => {
  el.addEventListener("change", drawFunction);
  el.addEventListener("input", () => {
    if (el === samplesIn || el === gridSel) return;
    clearTimeout(el._inputTimer);
    el._inputTimer = setTimeout(drawFunction, 400);
  });
});
