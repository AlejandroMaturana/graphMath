// Utilidades y mapeo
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
const title = document.getElementById("title");
const gridSel = document.getElementById("grid");
const coords = document.getElementById("coords");
const stats = document.getElementById("stats");
const downloadBtn = document.getElementById("download");

function resize() {
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.floor(canvas.clientWidth * dpr);
  canvas.height = Math.floor(canvas.clientHeight * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener("resize", resize);
resize();

function compileExpr(expr) {
  // Crea una función segura-ish a partir de la expresión
  // La expresión debe usar 'x' como variable. Se expone Math como objeto global disponible.
  try {
    // eslint-disable-next-line no-new-func
    const fn = new Function("x", "with (Math) { return (" + expr + "); }");
    // Test rápido
    fn(0);
    return fn;
  } catch (e) {
    throw new Error("Expresión inválida: " + e.message);
  }
}

function mapX(x, xmin, xmax, w) {
  return ((x - xmin) / (xmax - xmin)) * w;
}
function mapY(y, ymin, ymax, h) {
  return h - ((y - ymin) / (ymax - ymin)) * h;
}

function drawFunction() {
  resize();
  const expr = exprIn.value.trim() || "0";
  title.textContent = "f(x) = " + expr;
  let fn;
  try {
    fn = compileExpr(expr);
  } catch (e) {
    alert(e.message);
    return;
  }

  const xmin = parseFloat(xminIn.value);
  const xmax = parseFloat(xmaxIn.value);
  const samples = Math.max(
    100,
    Math.min(10000, parseInt(samplesIn.value, 10) || 1000),
  );

  // muestreo
  const xs = new Float64Array(samples);
  const ys = new Float64Array(samples);
  const dx = (xmax - xmin) / (samples - 1);
  let ymin = Infinity,
    ymax = -Infinity;
  for (let i = 0; i < samples; i++) {
    const x = xmin + i * dx;
    let y = NaN;
    try {
      y = Number(fn(x));
    } catch (e) {
      y = NaN;
    }
    xs[i] = x;
    ys[i] = y;
    if (Number.isFinite(y)) {
      if (y < ymin) ymin = y;
      if (y > ymax) ymax = y;
    }
  }
  // Si el usuario dejó valores manuales, respetarlos; si no, auto
  let userYmin = Number(yminIn.value);
  let userYmax = Number(ymaxIn.value);
  if (
    !isFinite(userYmin) ||
    (userYmin === 0 && ymin !== Infinity && ymin > -1e9)
  )
    userYmin = NaN;
  if (
    !isFinite(userYmax) ||
    (userYmax === 0 && ymax !== -Infinity && ymax < 1e9)
  )
    userYmax = NaN;
  let rangeYmin = Number.isFinite(userYmin)
    ? userYmin
    : Number.isFinite(ymin)
      ? ymin
      : -1;
  let rangeYmax = Number.isFinite(userYmax)
    ? userYmax
    : Number.isFinite(ymax)
      ? ymax
      : 1;
  if (rangeYmin === rangeYmax) {
    rangeYmin -= 1;
    rangeYmax += 1;
  }

  // organiza canvas
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  ctx.clearRect(0, 0, w, h);

  // Grid
  if (gridSel.value === "true")
    drawGrid(ctx, w, h, xmin, xmax, rangeYmin, rangeYmax);

  // Ejes
  drawAxes(ctx, w, h, xmin, xmax, rangeYmin, rangeYmax);

  // Trazado
  ctx.lineWidth = 2.2;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.beginPath();
  let started = false;
  for (let i = 0; i < samples; i++) {
    const x = xs[i],
      y = ys[i];
    if (!Number.isFinite(y)) {
      started = false;
      continue;
    }
    const px = mapX(x, xmin, xmax, w);
    const py = mapY(y, rangeYmin, rangeYmax, h);
    if (!started) {
      ctx.moveTo(px, py);
      started = true;
    } else {
      ctx.lineTo(px, py);
    }
  }
  ctx.strokeStyle = "#60a5fa";
  ctx.stroke();

  // Estadísticas mín/máx
  const finiteYs = Array.from(ys).filter(Number.isFinite);
  if (finiteYs.length > 0) {
    const minY = Math.min(...finiteYs).toFixed(4);
    const maxY = Math.max(...finiteYs).toFixed(4);
    stats.textContent = `x∈[${xmin}, ${xmax}] — yMin=${minY}  yMax=${maxY}`;
  } else {
    stats.textContent = "No hay valores finitos en el rango especificado.";
  }
}

function drawGrid(ctx, w, h, xmin, xmax, ymin, ymax) {
  // cuadricula simple: 10 divisiones o según rango
  ctx.save();
  ctx.globalAlpha = 0.25;
  ctx.lineWidth = 1;
  ctx.strokeStyle = "rgba(255,255,255,0.04)";
  const nx = 10;
  const ny = 8;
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
  ctx.lineWidth = 1.4;
  ctx.strokeStyle = "rgba(255,255,255,0.18)";
  ctx.fillStyle = "rgba(255,255,255,0.7)";
  ctx.font = "12px system-ui";
  // eje y=0
  if (ymin <= 0 && ymax >= 0) {
    const y0 = mapY(0, ymin, ymax, h);
    ctx.beginPath();
    ctx.moveTo(0, y0);
    ctx.lineTo(w, y0);
    ctx.stroke();
  }
  // eje x=0
  if (xmin <= 0 && xmax >= 0) {
    const x0 = mapX(0, xmin, xmax, w);
    ctx.beginPath();
    ctx.moveTo(x0, 0);
    ctx.lineTo(x0, h);
    ctx.stroke();
  }
  // ticks en X (5 marcas)
  const ticks = 6;
  for (let i = 0; i <= ticks; i++) {
    const x = xmin + (i * (xmax - xmin)) / ticks;
    const px = mapX(x, xmin, xmax, w);
    ctx.fillText(roundNice(x, 6), px + 4, h - 6);
  }
  // ticks en Y
  for (let j = 0; j <= 5; j++) {
    const y = ymin + (j * (ymax - ymin)) / 5;
    const py = mapY(y, ymin, ymax, h);
    ctx.fillText(roundNice(y, 6), 6, py - 6);
  }
  ctx.restore();
}

function roundNice(v, dec) {
  if (Math.abs(v) < 1e-12) return "0";
  return Number(v)
    .toFixed(dec)
    .replace(/\.?(0+)$/, "");
}

// Interacción mouse para mostrar coordenadas
canvas.addEventListener("mousemove", (ev) => {
  const r = canvas.getBoundingClientRect();
  const xpx = ev.clientX - r.left;
  const ypx = ev.clientY - r.top;
  const xmin = parseFloat(xminIn.value);
  const xmax = parseFloat(xmaxIn.value);
  const ymin = parseFloat(yminIn.value) || -2;
  const ymax = parseFloat(ymaxIn.value) || 2;
  const x = xmin + (xpx / canvas.clientWidth) * (xmax - xmin);
  const y =
    ymin + ((canvas.clientHeight - ypx) / canvas.clientHeight) * (ymax - ymin);
  coords.textContent = `x=${x.toFixed(4)}, y≈${y.toFixed(4)}`;
});

drawBtn.addEventListener("click", drawFunction);
resetBtn.addEventListener("click", () => {
  exprIn.value = "-Math.cos(14.134725*log(x))";
  xminIn.value = "0";
  xmaxIn.value = "10";
  yminIn.value = "";
  ymaxIn.value = "";
  samplesIn.value = "1800";
  gridSel.value = "true";
  drawFunction();
});

downloadBtn.addEventListener("click", () => {
  const link = document.createElement("a");
  link.href = canvas.toDataURL("image/png");
  link.download = "grafico.png";
  link.click();
});

// Dibuja inicialmente
window.addEventListener("load", drawFunction);
