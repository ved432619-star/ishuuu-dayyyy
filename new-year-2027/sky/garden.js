// Reuse the site's configured local calendar. Count complete anniversaries, then
// whole calendar months, then the remaining days and time in Kolkata.
function gardenTime(now, life) {
  const p = localParts(now);
  if (!life) {
    let year = max(2027, p.year);
    let target = instant(year, BIRTHDAY.month, BIRTHDAY.day);
    if (now > target) target = instant(++year, BIRTHDAY.month, BIRTHDAY.day);
    return { year, values: splitTime(Math.ceil((target - now) / 1000)) };
  }
  if (born === null || now < born) return { values: [] };
  const start = localParts(born);
  let months = (p.year - start.year) * 12 + p.month - start.month;
  function anniversary(n) {
    const m = start.month - 1 + n;
    return instant(
      start.year + Math.floor(m / 12),
      (m % 12) + 1,
      start.day,
      start.hour,
      start.minute,
    );
  }
  if (anniversary(months) > now) months--;
  return {
    values: [
      Math.floor(months / 12),
      months % 12,
      ...splitTime(Math.floor((now - anniversary(months)) / 1000)),
    ],
  };
}
function createGarden(c, gleam, album, decoded, finish) {
  const $ = (id) => document.getElementById(id),
    garden = $("garden"),
    letter = $("letter"),
    last = $("last");
  const glow = document.createElement("canvas");
  glow.width = glow.height = 64;
  const gc = glow.getContext("2d"),
    light = gc.createRadialGradient(32, 32, 0, 32, 32, 32);
  light.addColorStop(0, "#fffceb");
  light.addColorStop(0.09, "#ffe6a6");
  light.addColorStop(0.23, "#ffc05870");
  light.addColorStop(1, "#ed9c2a00");
  gc.fillStyle = light;
  gc.fillRect(0, 0, 64, 64);
  const lake = new Image(),
    us = new Image();
  lake.src = "assets/lake.png";
  us.src = "assets/us.png";
  const prepared = Promise.all([decoded, us.decode()]).then(
    ([ok]) => ok,
    () => false,
  );
  const smooth = (v, a, b) => ease((v - a) / (b - a)),
    lerp = (x, y, f) => x + (y - x) * f;
  let remaining = 366,
    life = false,
    modeAt = 0,
    now = 0,
    lastSecond = -1,
    transition = 0,
    seen = false,
    beat = -1,
    switched = false;
  const lines = [
    [
      "Some beautiful things are worth looking forward to.",
      "Another little orbit around the sun, waiting to become yours.",
      "May the days ahead be kinder than you imagined.",
    ],
    [
      "Every second belongs to a story still being written.",
      "Look how far your little story has travelled.",
      "All these little moments, and still so much of life waiting to bloom.",
    ],
  ];
  function choose(value) {
    if (value === life) return;
    life = value;
    modeAt = now;
    lastSecond = -1;
    seen = true;
    soundscape.chime(life ? 2 : 0);
  }
  $("tree").onclick = () => choose(true);
  $("bud").onclick = () => choose(false);
  last.onclick = async () => {
    last.disabled = true;
    if (!(await prepared)) {
      last.textContent = "A photograph could not load";
      return;
    }
    if (garden.hidden) return;
    garden.hidden = true;
    beat = -1;
    switched = false;
    soundscape.evolve(0.74);
    finish();
  };
  function start() {
    life = false;
    seen = false;
    modeAt = 10;
    lastSecond = -1;
    transition = 0;
    last.hidden = true;
    last.disabled = false;
    letter.hidden = true;
  }
  function labels(t, r) {
    garden.hidden = t < 9.5;
    if (garden.hidden) return;
    garden.style.setProperty("--r", r + "px");
    garden.style.opacity = smooth(t, 9.5, 11.6);
    last.hidden = !seen || (!motion.matches && t - modeAt < 1.6);
    const age = max(0, t - modeAt),
      progress = motion.matches || !seen ? 1 : smooth(age, 0, 1.6);
    transition = !seen ? 0 : life ? progress : 1 - progress;
    $("dial").style.opacity = 1 - sin(PI * progress);
    $("tree").setAttribute("aria-pressed", life);
    $("bud").setAttribute("aria-pressed", !life);
    const verse = lines[+life][Math.floor(age / 9) % 3];
    $("poem").style.opacity = motion.matches
      ? 1
      : smooth(age % 9, 0, 1) * (1 - smooth(age % 9, 8, 9));
    if ($("poem").textContent !== verse) $("poem").textContent = verse;
    const ms = Date.now(),
      showLife = !seen ? false : progress >= 0.5 ? life : !life;
    const second = Math.floor(ms / 1000) * 2 + Number(showLife);
    if (second === lastSecond) return;
    lastSecond = second;
    const { values, year } = gardenTime(ms, showLife);
    if (!showLife) remaining = values[0];
    $("date").textContent = showLife ? "Time lived" : "3 April " + year;
    $("estimate").textContent = showLife
      ? !values.length
        ? "Set BIRTH_DATE in clocks.js"
        : BIRTH_TIME
          ? "Kolkata local time"
          : "Estimated from midnight · Kolkata"
      : "";
    const units = [
      "Years",
      "Months",
      "Days",
      "Hours",
      "Minutes",
      "Seconds",
    ].slice(showLife ? 0 : 2);
    $("reading").className = showLife ? "life" : "";
    $("reading").innerHTML = values
      .map(
        (v, i) =>
          "<b>" +
          String(v).padStart(2, "0") +
          "<small>" +
          units[i] +
          "</small></b>",
      )
      .join("");
  }
  function ring(x, y, w, h, alpha, color = "#ffe5ad", width = 0.8) {
    c.globalAlpha = clamp(alpha);
    c.strokeStyle = color;
    c.lineWidth = width;
    c.beginPath();
    c.ellipse(x, y, w, h, 0, 0, tau);
    c.stroke();
  }
  function symbol(r, t) {
    c.save();
    c.translate(0, -0.388 * r);
    c.scale(r / 200, r / 200);
    const tree = transition;
    // A single stem unfolds into fine branches, in front of the growth rings.
    if (tree > 0) {
      for (let k = 1; k < 12; k++) {
        c.beginPath();
        for (let j = 0; j <= 100; j++) {
          const a = (j * tau) / 100,
            R =
              k *
              5 *
              tree *
              (1 + 0.035 * sin(a * 6 + k * 0.3) + 0.06 * sin(a * 3));
          c.lineTo(cos(a) * R, sin(a) * R * 0.85);
        }
        c.strokeStyle = "#edd09a";
        c.lineWidth = 0.62;
        c.globalAlpha = 0.47 * tree;
        c.stroke();
      }
      function branch(x, y, length, a, n) {
        const u = x + length * sin(a),
          v = y - length * cos(a);
        c.strokeStyle = "#f8cf8d";
        c.lineWidth = n * 0.59;
        c.globalAlpha = tree * 0.97;
        c.beginPath();
        c.moveTo(x, y);
        c.quadraticCurveTo(x + sin(a) * length * 0.25, y - length * 0.6, u, v);
        c.stroke();
        if (n > 1) {
          for (const d of [-1, 1])
            branch(
              u,
              v,
              length * 0.754,
              a + d * (0.47 + 0.13 * sin(u + n)),
              n - 1,
            );
        } else {
          c.fillStyle = "#fdf3bd";
          c.beginPath();
          c.ellipse(u, v, 1.5, 3, a, 0, tau);
          c.fill();
        }
      }
      branch(0, 36, 29 * tree, 0, 6);
    }
    if (tree < 1) {
      const bloom = 1 - min(1, remaining / 366);
      c.globalAlpha = 1 - tree;
      c.strokeStyle = "#c5d295";
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(0, 39);
      c.quadraticCurveTo(-4, 18, 0, 7);
      c.stroke();
      for (let i of [-2, 2, -1, 1, 0]) {
        c.save();
        c.translate(0, 15);
        c.rotate(
          i * (0.27 + 0.42 * bloom + 0.023 * sin(t * 0.53) + tree * 0.3),
        );
        const grad = c.createLinearGradient(-15, 0, 12, -52);
        grad.addColorStop(0, "#768858");
        grad.addColorStop(0.44, "#ddd9ba");
        grad.addColorStop(0.74, "#fffef8");
        grad.addColorStop(1, "#faf1ce");
        c.fillStyle = grad;
        c.beginPath();
        c.moveTo(0, 0);
        c.bezierCurveTo(-20, -9, -14, -42, 3, -61);
        c.bezierCurveTo(5, -42, 25, -13, 0, 0);
        c.fill();
        c.strokeStyle = "#e7d498";
        c.lineWidth = 0.65;
        c.stroke();
        c.beginPath();
        c.moveTo(0, 0);
        c.quadraticCurveTo(-6, -30, 3, -60);
        c.stroke();
        c.restore();
      }
    }
    c.restore();
  }
  function dial(w, h, t, clock, r) {
    const form = smooth(t, 6.3, 10.4),
      y = h * lerp(0.635, 0.46, form);
    c.save();
    c.translate(w / 2, y);
    const shade = c.createRadialGradient(0, 0, 0, 0, 0, r * 1.24);
    shade.addColorStop(0, "#020f19fa");
    shade.addColorStop(0.69, "#041523e9");
    shade.addColorStop(1, "#08131a00");
    c.globalAlpha = form;
    c.fillStyle = shade;
    c.fillRect(-2 * r, -2 * r, 4 * r, 4 * r);
    for (let j = 0; j < 5; j++) {
      const a = smooth(t, 5.8 + j * 0.39, 9.6 + j * 0.28),
        R = r * a * [1.07, 1, 0.969, 0.89, 0.876][j];
      ring(0, 0, R, R * (0.17 + 0.83 * form), a * (j === 1 ? 0.97 : 0.52));
    }
    c.rotate(-PI / 2);
    for (let j = 0; j < 60; j++) {
      const a = (tau * j) / 60,
        k = smooth(t, 7.8 + j * 0.033, 9.18 + j * 0.033);
      c.save();
      c.rotate(a);
      c.translate(r * 0.93, 0);
      c.globalAlpha = k;
      c.fillStyle = j % 5 ? "#f2d497" : "#fff9e0";
      c.beginPath();
      if (j % 5 === 0) {
        c.moveTo(-r * 0.04, 0);
        c.quadraticCurveTo(0, -r * 0.026, r * 0.043, 0);
        c.quadraticCurveTo(0, r * 0.026, -r * 0.04, 0);
      } else c.arc(0, 0, max(1, r * 0.005), 0, tau);
      c.fill();
      c.restore();
    }
    const phase = motion.matches ? 0 : (Date.now() / 60000) * tau;
    gleam(cos(phase) * r, sin(phase) * r, 28, form);
    c.rotate(PI / 2);
    if (t >= 9.4) symbol(r * smooth(t, 9.4, 11.3), clock);
    c.restore();
  }
  function scene(t, w, h, clock, nodes) {
    const arrival = smooth(t, 0.68, 4.96),
      push = smooth(t, 2, 9),
      mobile = w / h <= 0.9;
    c.globalCompositeOperation = "source-over";
    if (lake.naturalWidth && arrival) {
      const width = max(w, h * (mobile ? 0.98 : 1.45)) * (1 + 0.09 * push),
        height = max(h, w * 0.56) * (1 + 0.09 * push);
      const x = (w - width) / 2,
        y = (h - height) * 0.5 + (1 - arrival) * 0.45 * h;
      c.globalAlpha = arrival;
      c.drawImage(lake, x, y, width, height);
      // Vary the reflected horizon in thin horizontal bands. Keep both banks dry.
      const left = w * 0.185,
        span = w * 0.63;
      for (let i = 0; i < 60; i++) {
        const top = h * (0.574 + i * 0.0055),
          depth = i / 60;
        const shift = sin(clock * 1.4 + i * 1.7) * (1 + depth * 4);
        c.globalAlpha = arrival * 0.5 * depth;
        c.drawImage(
          lake,
          ((left - x + shift) / width) * lake.width,
          ((top - y + shift * 0.4) / height) * lake.height,
          (span / width) * lake.width,
          ((h * 0.006) / height) * lake.height,
          left,
          top,
          span,
          h * 0.006,
        );
      }
      if (mobile && atlas.naturalWidth) {
        const side = atlas.naturalWidth / 2;
        for (let i = 0; i < 2; i++) {
          c.save();
          c.translate(
            i ? w : 0,
            h * (0.89 + 0.09 * push) + sin(clock * 0.46 + i) * 4,
          );
          c.scale(i ? -1 : 1, 1);
          c.rotate(0.29 + 0.025 * cos(clock * 0.51 + i));
          const l = w * (0.42 + 0.065 * i);
          c.globalAlpha = arrival * 0.9;
          c.drawImage(atlas, 0, side, side, side, -l * 0.49, -l * 0.48, l, l);
          c.restore();
        }
      }
      c.fillStyle = transition > 0.5 ? "#132d23" : "#031729";
      c.globalAlpha = arrival * (0.24 + 0.25 * transition);
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 5; i++) {
        c.save();
        c.translate(
          w * (0.48 + 0.33 * sin(clock * 0.071 + i)),
          h * (0.54 + 0.017 * sin(i * 32)),
        );
        c.scale(w * 0.52, h * 0.036);
        const fog = c.createRadialGradient(0, 0, 0, 0, 0, 1);
        fog.addColorStop(0, "#e0edff");
        fog.addColorStop(1, "transparent");
        c.globalAlpha = arrival * 0.09;
        c.fillStyle = fog;
        c.fillRect(-1, -1, 2, 2);
        c.restore();
      }
    }
    c.globalCompositeOperation = "lighter";
    for (let j = 0; j < 90; j++) {
      const n = nodes[j % nodes.length],
        z = (j * 0.618) % 1,
        k = smooth(t, z * 1.9, 4.1 + z * 2);
      const x =
        lerp(n.px, w * (0.5 + 0.49 * sin(j * 11 + 0.14 * clock)), k) +
        k * 13 * sin(clock + j);
      const y = lerp(n.py, h * (0.54 + 0.4 * cos(j * 7.8 + clock * 0.21)), k);
      const light =
        (0.42 + 0.36 * sin(clock * 1.8 + j)) *
        (j < 29 ? 1 : k) *
        (0.44 + 0.52 * z);
      const size = 7 + z * 10;
      c.globalAlpha = light;
      c.drawImage(glow, x - size, y - size, 2 * size, 2 * size);
      if (k < 1) gleam(x, y, size, light * (1 - k));
      c.globalAlpha = light;
      c.fillStyle = "#ffdc72";
      c.beginPath();
      c.arc(x, y, 0.7 + z * 1.65, 0, tau);
      c.fill();
    }
    if (t < 8) {
      const k = smooth(t, 1.4, 5.84);
      gleam(
        w * (0.5 + 0.17 * sin(t * 2) * (1 - k)),
        h * (0.12 + 0.515 * k),
        32 + 38 * k,
        1 - smooth(t, 5.9, 7.7),
      );
    }
    c.globalCompositeOperation = "source-over";
  }
  function montage(t, w, h, paint) {
    const mobile = w / h <= 0.9;
    c.globalAlpha = 0.82 * smooth(t, 0, 4);
    c.fillStyle = "#030609";
    c.fillRect(0, 0, w, h);
    const gather = smooth(t, 13.7, 17.6);
    for (let i = 0; i < album.length; i++) {
      const img = album[i],
        start = 0.8 + i * 1.63 - 0.051 * i * i,
        age = t - start;
      if (age < 0 || gather >= 1) continue;
      if (i > beat) {
        beat = i;
        if (i % 3 === 0) soundscape.chime(i);
      }
      const a = i * 2.4 + age * 0.087 + gather * 1.8;
      const approach = smooth(age, 0, 2.2),
        away = smooth(age, 2.15, 5.25),
        z = 1 - away * 0.63;
      const rad = (0.3 + 0.09 * away) * (1 - gather);
      const x = w * (0.5 + rad * cos(a) + (1 - approach) * 0.35 * sin(i + 1)),
        y = h * (0.5 + rad * sin(a));
      const ratio = img.naturalWidth / img.naturalHeight;
      const width =
        min(w * (mobile ? 0.58 : 0.34), h * 0.49 * ratio) *
        z *
        (1 - gather) *
        lerp(i % 2 ? 0.26 : 2, 1, approach);
      c.save();
      c.globalAlpha = 0.46 * approach;
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(
        w * (0.5 + rad * cos(a - 0.45)),
        h * (0.5 + rad * sin(a - 0.45)),
        w * 0.5,
        h * 0.5,
      );
      c.strokeStyle = "#d4b072";
      c.lineWidth = 0.6;
      c.stroke();
      c.restore();
      c.save();
      if (approach < 0.8) c.filter = "blur(" + (1 - approach) * 3 + "px)";
      paint(
        img,
        x,
        y,
        width,
        width / ratio,
        approach * (1 - gather) * (0.5 + 0.5 * z),
        1,
        0.165 * sin(a),
      );
      c.restore();
    }
    if (t < 17.6)
      for (let i = 0; i < 450; i++) {
        const a = i * 2.39 + t * (0.13 + gather),
          d = ((i * 0.719) % 1) * (0.75 - 0.75 * gather);
        gleam(
          w * (0.5 + cos(a) * d),
          h * (0.5 + sin(a) * d),
          i % 8 ? 3 : 10,
          0.73 * smooth(t, 0, 4) * (1 - smooth(t, 16.5, 17.6)),
        );
      }
    gleam(
      w / 2,
      h / 2,
      min(w, h) * (0.06 + 0.63 * gather),
      smooth(t, 11, 17) * (1 - smooth(t, 17.6, 19.2)),
    );
    if (t < 19) return;
    if (!switched) {
      soundscape.evolve(0.06);
      soundscape.chime(0);
      switched = true;
    }
    // The supplied pixels are sideways. Turn the canvas without editing the file.
    const open = smooth(t, 19, 23.2),
      settle = smooth(t, 26, 29.8);
    const ratio = us.naturalHeight / us.naturalWidth;
    const width =
      min(
        w * lerp(0.87, mobile ? 0.93 : 0.474, settle),
        h * lerp(0.76, mobile ? 0.317 : 0.65, settle) * ratio,
      ) *
      (0.89 + 0.11 * open);
    const x = w * lerp(0.5, mobile ? 0.5 : 0.274, settle),
      y = h * lerp(0.5, mobile ? 0.247 : 0.48, settle);
    c.save();
    c.translate(x, y);
    c.rotate(-PI / 2);
    c.globalAlpha = open;
    c.drawImage(us, -width / ratio / 2, -width / 2, width / ratio, width);
    c.restore();
    for (let i = 0; i < 90; i++) {
      const a = i * 2.399 + (motion.matches ? 0 : t * 0.04);
      gleam(
        x + cos(a) * width * 0.67,
        y + ((sin(a) * width) / ratio) * 0.75,
        i % 10 ? 4 : 18,
        open * 0.66,
      );
    }
    if (t >= 29) {
      if (letter.hidden) {
        letter.hidden = false;
        letter.focus({ preventScroll: true });
      }
      letter.style.opacity = smooth(t, 29, 31);
      Array.from(letter.children).forEach(
        (p, i) =>
          (p.style.opacity = smooth(
            t,
            29 + Math.min(i, 5) * 0.69,
            31 + Math.min(i, 5) * 0.69,
          )),
      );
    }
  }
  function draw(stage, t, w, h, clock, paint, nodes) {
    now = t;
    c.save();
    c.globalAlpha = 1;
    if (stage === "garden") labels(t, min(w * 0.425, h * 0.303));
    scene(stage === "garden" ? t : 14, w, h, clock, nodes);
    if (stage === "garden") dial(w, h, t, clock, min(w * 0.425, h * 0.303));
    else if (motion.matches && t < 12) {
      // Hold each trio still for reduced motion, then keep the photo and letter together.
      const base = Math.floor(t / 3) * 3;
      for (let j = 0; j < 3; j++) {
        const img = album[base + j],
          ratio = img.naturalWidth / img.naturalHeight,
          vertical = w / h <= 0.9;
        const width = min(
          w * (vertical ? 0.7 : 0.31),
          h * (vertical ? 0.29 : 0.55) * ratio,
        );
        paint(
          img,
          w * (vertical ? 0.5 : 0.18 + 0.32 * j),
          h * (vertical ? 0.19 + 0.31 * j : 0.5),
          width,
          width / ratio,
          1,
          1,
        );
      }
    } else montage(motion.matches ? 38 : t, w, h, paint);
    c.restore();
  }
  return {
    draw,
    start,
    hide() {
      garden.hidden = true;
    },
  };
}
