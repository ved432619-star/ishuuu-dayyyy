const orbit = document.querySelector("#orbit");
const lines = [...document.querySelector("h1").children];
const canvas = document.querySelector("canvas");
const ctx = canvas.getContext("2d");
const motion = matchMedia("(prefers-reduced-motion:reduce)");
const { sin, cos, PI, min, max } = Math;
const tau = PI * 2;
const clamp = (v) => min(1, max(0, v));
function ease(v) {
  const u = clamp(v);
  return u * u * (3 - 2 * u);
}
// Integral of smoothstep. Each speed change preserves angular velocity.
function ramp(t, d) {
  const u = clamp(t / d);
  return d * u * u * u * (1 - u / 2) + max(0, t - d);
}
const atlas = new Image();
atlas.src = "assets/lilies.png";
const photos = [2, 64, 17, 5, 56, 69].map((n) => {
  const img = new Image();
  img.src = "../photo (" + n + ").jpeg";
  img.alt = "";
  return img;
});
const dust = Array.from({ length: 156 }, (_, i) => ({
  x: (i * 0.618034) % 1,
  y: (i * 0.754878) % 1,
  size: 0.35 + 0.85 * sin(i * 56) ** 4,
}));
let w,
  h,
  rx,
  ry,
  unit,
  portrait,
  count,
  items,
  frame,
  ready = false;
let lastAtmosphere = -1;
let elapsed = 0,
  last = 0,
  px = 0,
  py = 0,
  tx = 0,
  ty = 0;
function layout() {
  w = orbit.clientWidth;
  h = orbit.clientHeight;
  portrait = w < h * 0.88;
  count =
    portrait || (navigator.hardwareConcurrency || 8) <= 2 || w < 680 || h < 440
      ? 4
      : 6;
  rx = min(w * (portrait ? 0.341 : 0.353), h * 0.73);
  ry = min(h * (portrait ? 0.337 : 0.326), w * 0.75);
  unit = min(w * (portrait ? 0.241 : 0.15), h * (count === 4 ? 0.235 : 0.218));
  const dpi = min(
    devicePixelRatio,
    (navigator.hardwareConcurrency || 8) <= 4 ? 1 : 1.6,
  );
  canvas.width = w * dpi;
  canvas.height = h * dpi;
  canvas.style.width = w + "px";
  canvas.style.height = h + "px";
  ctx.setTransform(dpi, 0, 0, dpi, 0, 0);
  orbit.replaceChildren();
  items = [];
  function add(i, type, size, variant) {
    const el = type === "photo" ? photos[i] : document.createElement("div");
    if (type !== "photo") {
      el.className = "lily";
      el.style.backgroundPosition =
        (variant % 2) * 100 + "% " + (variant > 1 ? 100 : 0) + "%";
    }
    el.style.width = unit * size + "px";
    orbit.append(el);
    items.push({ el, i, type, size, variant });
  }
  for (let i = 0; i < count; i++) {
    add(
      i,
      "flower",
      [1.07, 0.9, 1.12, 1, 0.83, 0.98][i],
      [0, 1, 3, 2, 0, 1][i],
    );
    add(i, "photo", [0.79, 0.68, 0.8, 0.72, 0.75, 0.67][i]);
  }
  for (let i = 0; i < (portrait ? 4 : 3); i++)
    add(i, "inner", 0.61 + i * 0.046, [2, 3, 1, 0][i]);
  // Smaller blooms flank each principal flower, moving in its wake.
  for (let i = 0; i < count; i++)
    add(i, "bud", 0.53 + 0.09 * sin(i * 4), [3, 2, 1, 0, 2, 3][i]);
  lastAtmosphere = -1;
  if (ready) draw(motion.matches ? 16 : elapsed);
}
function atmosphere(t) {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = "#ffe2ac";
  dust.slice(0, portrait ? 76 : 156).forEach(({ x, y, size }, i) => {
    ctx.globalAlpha = ease(t / 3) * (0.34 + 0.26 * sin(i + t * 0.72));
    ctx.beginPath();
    ctx.arc(
      x * w + 9 * sin(t * 0.19 + i),
      y * h + 14 * cos(i + t * 0.15),
      size,
      0,
      tau,
    );
    ctx.fill();
  });
  ctx.save();
  ctx.translate(w / 2, h / 2);
  for (let j = 0; j < 3; j++) {
    ctx.rotate(0.07 * sin(0.16 * t + j * 4));
    const a = rx * (0.92 + j * 0.085),
      b = ry * (1.05 - j * 0.064);
    ctx.strokeStyle = "#e9ca8e";
    ctx.lineWidth = 0.65;
    ctx.globalAlpha = ease((t - 3) / 5) * (0.28 - j * 0.052);
    ctx.beginPath();
    ctx.ellipse(0, 0, a, b, 0, 0, tau);
    ctx.stroke();
    for (let k = 0; k < 9; k++) {
      const angle = (k * tau) / 9 + t * (j === 1 ? -0.038 : 0.025) + j;
      ctx.globalAlpha = ease((t - 4) / 5) * (0.5 + 0.32 * sin(k + t));
      ctx.beginPath();
      ctx.arc(a * cos(angle), b * sin(angle), k % 3 ? 1 : 2, 0, tau);
      ctx.fill();
    }
  }
  ctx.restore();
  // Small curled petals tumble edge-on as they descend.
  for (let i = 0; i < (portrait ? 4 : 9); i++) {
    const q = (t * 0.028 + i * 0.382) % 1;
    ctx.save();
    ctx.globalAlpha = ease((t - 4) / 5) * sin(q * PI) * 0.54;
    ctx.translate(w * ((0.12 + i * 0.617) % 1) + 24 * sin(q * 8 + i), q * h);
    ctx.rotate(i + q * 6);
    ctx.scale(unit / 180, (unit / 180) * cos(i + q * 11));
    ctx.fillStyle = "#f6e9d0";
    ctx.beginPath();
    ctx.moveTo(-9, 0);
    ctx.quadraticCurveTo(0, -7, 9, 1);
    ctx.quadraticCurveTo(2, -1, -9, 0);
    ctx.fill();
    ctx.restore();
  }
}
function draw(t) {
  // Dust moves slowly enough to redraw below the compositor frame rate.
  if (t - lastAtmosphere >= 1 / 30 || t <= lastAtmosphere) {
    atmosphere(t);
    lastAtmosphere = t;
  }
  const turn =
    0.045 * ramp(t - 2, 3) + 0.158 * ramp(t - 7, 2) - 0.189 * ramp(t - 10, 3);
  const base = turn - 1.15;
  for (const { el, i, type, variant } of items) {
    const photo = type === "photo",
      inner = type === "inner",
      lead = !photo && !inner && !i;
    const phase = (i * tau) / count;
    const bud = type === "bud";
    const start = bud
      ? 3.15 + i * 0.48
      : photo
        ? 4.9 + i * 0.59
        : inner
          ? 3.6 + i * 0.75
          : i
            ? 1.75 + i * 0.51
            : 0.28;
    const enter = ease((t - start) / (photo ? 2.65 : lead ? 2.75 : 2.35));
    if (!enter) {
      el.style.opacity = 0;
      continue;
    }
    const travel = 1 - enter;
    const departure = lead ? 1 - ease((t - 1.95) / 2.85) : 0;
    const angle = inner
      ? phase * (portrait ? 1 : 2) - 0.48 - turn * 0.61
      : phase +
        base +
        (photo ? PI / count : bud ? (portrait ? 0.32 : 0.205) : 0) +
        0.028 * sin(0.36 * t + phase) +
        (photo ? (i % 2 ? 1 : -1) * travel * 0.74 : 0);
    const z = sin(angle + 0.48 * t + phase * 0.3);
    const radius =
      (inner ? (portrait ? 0.94 : 0.82) : bud ? 1.095 : 1) +
      0.021 * z +
      (photo ? travel * (i % 2 ? 0.32 : -0.6) : lead ? -departure : 0);
    const x =
      rx * cos(angle) * radius * (portrait ? 1 + 0.038 * cos(angle) ** 4 : 1) +
      px * (inner ? -4 : 8 + 5 * z);
    const y = ry * sin(angle) * radius + py * (inner ? -4 : 8 + 5 * z);
    const scale =
      (portrait ? 1 - 0.24 * cos(angle) ** 6 : 1) *
      (1 + 0.059 * z) *
      (lead
        ? 1 + departure * 1.04
        : photo
          ? 1 + travel * (i % 2 ? -0.42 : 0.64)
          : 0.68 + 0.32 * enter);
    const roll = photo
      ? 0.123 * cos(phase * 3) + 0.065 * sin(angle + t * 0.32) + travel * 0.36
      : angle + [0.24, -0.66, 2.38, 1.12][variant] + 0.08 * sin(t * 0.6 + i);
    el.style.transform =
      "translate(-50%,-50%) translate3d(" +
      x +
      "px," +
      y +
      "px,0) perspective(850px) rotateZ(" +
      roll +
      "rad) rotateY(" +
      (photo ? 0.19 * cos(angle) + travel * 0.68 : 0.1 * z) +
      "rad) rotateX(" +
      0.09 * sin(t * 0.36 + i) +
      "rad) scale(" +
      scale +
      ")";
    el.style.zIndex = inner ? 0 : photo ? 4 : bud ? 1 : 2;
    el.style.opacity =
      (photo ? ease(enter * 1.42) : enter) *
      (inner ? 0.72 : bud ? 0.79 : photo ? 1 : 0.91 + 0.09 * z);
    el.style.filter = inner
      ? "blur(.75px)"
      : enter < 1
        ? "brightness(" + (0.25 + 0.75 * enter) + ") blur(" + travel * 3 + "px)"
        : "none";
  }
  lines.forEach((line, i) => {
    const show = ease((t - 11.35 - i * 0.58) / 2.35);
    line.style.opacity = show;
    line.style.transform = "translateY(" + (1 - show) * 0.25 + "em)";
    line.style.filter = show === 1 ? "none" : "blur(" + (1 - show) * 6 + "px)";
  });
}
function tick(now) {
  if (window.skyFlight?.away) return;
  if (last && now - last < 15) {
    frame = requestAnimationFrame(tick);
    return;
  }
  const dt = last ? min(0.08, (now - last) / 1000) : 0;
  last = now;
  elapsed += dt * (window.skyFlight?.speed ?? 1);
  px += (tx - px) * dt * 3;
  py += (ty - py) * dt * 3;
  draw(elapsed);
  frame = requestAnimationFrame(tick);
}
function resume() {
  cancelAnimationFrame(frame);
  last = 0;
  if (!ready || document.hidden || window.skyFlight?.away) return;
  if (motion.matches) {
    elapsed = 16;
    draw(elapsed);
  } else frame = requestAnimationFrame(tick);
}
addEventListener("pointermove", (e) => {
  tx = e.clientX / w - 0.5;
  ty = e.clientY / h - 0.5;
});
addEventListener("resize", layout);
document.addEventListener("visibilitychange", resume);
motion.addEventListener("change", resume);
layout();
Promise.allSettled([atlas.decode(), document.fonts.ready]).then(() => {
  ready = true;
  resume();
});
