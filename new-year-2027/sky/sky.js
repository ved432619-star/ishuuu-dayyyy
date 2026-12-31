window.skyFlight = (() => {
  const abs = Math.abs;
  const $ = (id) => document.getElementById(id);
  const sky = $("sky"),
    space = $("space"),
    c = space.getContext("2d"),
    surface = $("petal"),
    opening = document.querySelector("main");
  const intro = $("intro"),
    regions = $("regions"),
    advance = $("advance"),
    back = $("back");
  const mist = new Image();
  mist.src = "sky/dust.webp";
  const step = (t, a, b) => ease((t - a) / (b - a)),
    mix = (a, b, v) => a + (b - a) * v;
  let seed = 79027;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let flowerEl,
    renderPetal,
    W,
    H,
    D,
    mobile,
    origin,
    request,
    previous,
    time = -1,
    clock = 0;
  let explore = 0,
    wandering = false,
    active = 0,
    position = 0,
    dx = 0,
    dy = 0;
  let pointer = null,
    hover = null,
    pulse = null,
    zoom = 0,
    flowerAt = -100,
    returned = false;
  const flight = { speed: 1, away: false };
  const groups = collection;
  // A branching midrib and five offshoots. Alternate bends and depth for each region.
  const layoutPoints = [
    [0, 0, 0, -1, 0],
    [-0.095, 0.045, 0.041, 0],
    [-0.173, -0.059, 0.13, 1],
    [-0.226, -0.176, 0.063, 2],
    [-0.354, -0.215, -0.045, 3, 1],
    [-0.42, -0.14, 0.055, 4],
    [-0.247, -0.307, 0.04, 3],
    [-0.197, 0.15, -0.04, 1],
    [-0.295, 0.191, 0.107, 7, 2],
    [-0.381, 0.277, 0.06, 8],
    [-0.283, 0.315, -0.02, 8],
    [0.076, -0.12, 0.078, 0],
    [0.124, -0.239, 0.1, 11, 3],
    [0.205, -0.318, 0.01, 12],
    [0.257, -0.226, 0.07, 13],
    [0.171, -0.076, -0.11, 11],
    [0.281, -0.121, 0.085, 15],
    [0.389, -0.218, 0.03, 16],
    [0.431, -0.119, -0.05, 17],
    [0.101, 0.074, 0.035, 0],
    [0.212, 0.065, 0.08, 19],
    [0.31, 0.177, 0.045, 20, 4],
    [0.409, 0.153, 0.02, 21],
    [0.264, 0.262, -0.03, 21],
    [0.119, 0.263, 0.05, 23],
    [0.059, 0.186, -0.05, 24],
    [-0.048, -0.126, -0.035, 0],
    [-0.081, -0.207, 0.01, 26],
    [-0.038, -0.294, 0.03, 27],
  ];
  const graph = groups.map((region, r) =>
    layoutPoints.map(([x, y, z, parent, index], i) => {
      const bend = sin(r * 1.38);
      const n = {
        x: x * (1 - 0.09 * (r % 2)) + 0.078 * sin(y * 9) * bend,
        y: y * (r % 2 ? -1 : 1) + 0.073 * sin(x * 10) * bend,
        z: z + 0.064 * sin(i * 7) * bend,
        parent,
        r,
        i,
        index,
        depth: 0,
      };

      // Turn each of the other branches in its own plane, retaining the midrib.
      if (r) {
        const twist = [0, 0.49, -1.04, 1.35, -0.59][r];
        const rotX = n.x * cos(twist) - n.y * 1.17 * sin(twist);
        const rotY = n.x * sin(twist) * 0.8 + n.y * cos(twist);
        n.x = 0.414 * Math.tanh(rotX * 2.98);
        n.y = 0.309 * Math.tanh(rotY * 3.7);
      }
      return n;
    }),
  );
  for (const g of graph)
    for (const n of g) if (n.parent >= 0) n.depth = g[n.parent].depth + 1;
  const field = Array.from({ length: 5700 }, (_, i) => ({
    x: random() * 2 - 1,
    y: random() * 2 - 1,
    z: 0.24 + random() * 1.62,
    brightness: 0.18 + random() * 0.78,
    r: 0.32 + random() ** 7 * 1.23,
    phase: random() * tau,
    hot: i % 93 === 0,
  }));
  const stream = Array.from({ length: 1250 }, () => [
    random(),
    (random() + random() + random() - 1.5) * 0.072,
    random(),
  ]);
  function starSprite(warm) {
    const a = document.createElement("canvas");
    a.width = a.height = 160;
    const k = a.getContext("2d");
    k.translate(80, 80);
    const rgb = warm ? "255,211,137" : "197,223,255";
    const halo = k.createRadialGradient(0, 0, 0, 0, 0, 80);
    for (const [s, v] of [
      [0, 1],
      [0.052, 0.92],
      [0.13, 0.41],
      [0.29, 0.125],
      [0.59, 0.039],
      [1, 0],
    ])
      halo.addColorStop(s, "rgba(" + rgb + "," + v + ")");
    k.fillStyle = halo;
    k.fillRect(-80, -80, 160, 160);
    k.fillStyle = "#fffbe8";
    k.beginPath();
    k.arc(0, 0, 4.1, 0, tau);
    k.fill();
    for (let i = 0; i < 8; i++) {
      k.rotate(PI / 4);
      const length = i % 2 ? 66 : 26;
      const beam = k.createLinearGradient(0, 0, length, 0);
      beam.addColorStop(0, "#fffef5");
      beam.addColorStop(1, "#fffae000");
      k.fillStyle = beam;
      k.beginPath();
      k.moveTo(0, -2.4);
      k.quadraticCurveTo(9, -0.52, length, 0);
      k.quadraticCurveTo(9, 0.52, 0, 2.4);
      k.fill();
    }
    return a;
  }
  const sun = starSprite(true),
    ice = starSprite(false);
  function gleam(x, y, size, alpha = 1, warm = true) {
    if (size < 0.02 || alpha < 0.001) return;
    c.globalAlpha = clamp(alpha);
    c.drawImage(warm ? sun : ice, x - size, y - size, size * 2, size * 2);
  }
  function resize() {
    W = innerWidth;
    H = innerHeight;
    D = min(W, H);
    mobile = W / H <= 0.9;
    const dpi = min(devicePixelRatio, 1.8, 2100 / max(W, H));
    for (const el of [space, surface]) {
      el.width = W * dpi;
      el.height = H * dpi;
    }
    c.setTransform(dpi, 0, 0, dpi, 0, 0);
    if (origin) {
      origin.x = origin.u * W;
      origin.y = origin.v * H;
    }

    if (time >= 0) wake();
  }
  function drawBackground(t, arrival, scale) {
    const light = step(t, 6.46, 9.9);
    if (!light) return;
    c.globalCompositeOperation = "source-over";
    c.fillStyle = "#03060c";
    c.globalAlpha = light;
    c.fillRect(0, 0, W, H);
    if (mist.naturalWidth) {
      const w = max(W, H * 1.78) * (1.23 + arrival * 0.77 + zoom * 0.22),
        h = w / 1.78;
      c.save();
      c.translate(
        W * 0.5 + (2 - position) * W * 0.026 + dx * 16,
        H * 0.5 + dy * 14,
      );
      c.rotate(0.041 * sin(position * 2) - 0.05 + dy * 0.023);
      c.globalAlpha = light * (0.69 - 0.35 * zoom);
      c.drawImage(mist, -w * 0.5, -h * 0.5, w, h);
      c.restore();
    }
    c.globalCompositeOperation = "lighter";
    const num = mobile ? 3000 : field.length;
    for (let j = 0; j < num; j++) {
      const p = field[j],
        f = 1 / p.z,
        mag = 1 + arrival * (1.6 + f * 0.47) + scale * 0.13 * f;
      const sx =
        p.x - position * 0.083 * f + dx * 0.019 * f + clock * 0.00043 * f;
      const sy =
        p.y + dy * 0.026 * f + 0.005 * sin(clock * 0.057 + p.phase) * f;
      const x = W * (0.5 + (sx - 2 * Math.round(sx / 2)) * mag),
        y = H * (0.5 + (sy - 2 * Math.round(sy / 2)) * mag);
      if (x < 0 || x > W || y < 0 || y > H) continue;
      const a =
        p.brightness *
        light *
        (0.76 + 0.24 * sin(clock * 0.68 + p.phase)) *
        (1 - 0.35 * zoom);
      const size = p.r * min(1.72, 0.53 + 0.44 * f);
      if (p.hot) gleam(x, y, 8 + size * 9, a * 0.83, j % 2);
      else {
        c.globalAlpha = a;
        c.fillStyle = j % 6 ? "#cbdcf9" : "#ffe1b0";
        c.fillRect(x, y, size, size);
      }
    }
  }

  // Out-of-focus foreground motes cross the camera much faster than the far field.
  function foreground(t) {
    if (t < 8) return;
    const amount = step(t, 8, 12) * (1 - zoom);
    for (let i = 0; i < 29; i++) {
      const p = field[200 + i];
      const u = p.x + 0.047 * dx - 0.22 * position + 0.002 * clock;
      const v = p.y + 0.059 * dy + 0.018 * cos(clock * 0.16 + i);
      const x = (u - Math.floor(u)) * W,
        y = (v - Math.floor(v)) * H;
      const r = (2 + 2 * p.z) * (mobile ? 0.63 : 1);
      const mist = c.createRadialGradient(x, y, 0, x, y, r);
      mist.addColorStop(0, "#ffedc4");
      mist.addColorStop(1, "#fbe4bd00");
      c.fillStyle = mist;
      c.globalAlpha =
        amount *
        (0.05 + 0.11 * p.brightness) *
        (1 + 0.32 * cos(clock * 0.35 + i));
      c.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
  }
  function project(g, r, arrival) {
    const v = explore,
      wide = min(W, H * 2.16),
      tall = min(H, W * 2.12);
    const width = mobile ? W : wide,
      height = mobile ? tall : min(H, W * 0.89);
    const ox = mix(mobile ? 0.5 : 0.718, 0.5, v) * W,
      oy = mix(mobile ? 0.257 : 0.5, 0.437, v) * H;
    const sx = width * mix(mobile ? 0.9 : 0.548, 0.954, v),
      sy = height * mix(mobile ? 0.44 : 0.82, mobile ? 0.92 : 0.951, v);
    const angle =
      dx * 0.144 + 0.036 * sin(clock * 0.087) + 0.45 * (position - r);
    for (const n of g) {
      const X = n.x + (r - position) * 1.164;
      const depth = n.z * cos(angle) + X * sin(angle) + dy * 0.09 * n.y;
      const k = (1 + arrival * 3.4) / (1 - depth * 0.62);
      n.px =
        ox + (X * cos(angle) - n.z * sin(angle) + dx * 0.057 * n.z) * sx * k;
      n.py =
        oy +
        (n.y + dy * n.z * 0.178 + 0.006 * sin(n.i + clock * 0.21)) * sy * k;
      n.size = k;
    }
  }
  function trace(g, t) {
    const reveal = step(t, 7.2, 11.5),
      center = g[0],
      age = pulse ? clock - pulse.at : 99;
    const visibility =
      (1 - zoom * 0.69) * clamp(1.35 - abs(position - center.r));
    if (!visibility) return;
    const swell =
      step(clock - flowerAt, 0, 2) * (1 - step(clock - flowerAt, 4, 8));
    // Long curved filaments and fine dust.
    const extent = min(W, H * 1.56) * (mobile ? 0.71 : 0.57) * center.size;
    c.save();
    c.translate(center.px, center.py);
    c.rotate(-0.31 + 0.07 * sin(clock * 0.082 + center.r));
    c.scale(extent, extent * (mobile ? 1.24 : 0.59));
    c.lineWidth = 0.74 / extent;
    c.strokeStyle = "#d5b67e";
    for (let j = 0; j < 5; j++) {
      c.globalAlpha = visibility * reveal * (0.11 + 0.027 * j);
      c.beginPath();
      c.moveTo(-1.57, -0.32 + j * 0.076);
      c.bezierCurveTo(
        -0.68,
        -0.7 + j * 0.09,
        0.33,
        0.89 - j * 0.15,
        1.51,
        0.03 - j * 0.14,
      );
      c.stroke();
    }
    c.fillStyle = "#ffe5a6";
    for (const [a, b, k] of stream) {
      const x = a * 2.7 - 1.35,
        y = 0.22 * sin(x * 3) + b * (1.4 + sin(4 * x));
      c.globalAlpha = (mobile ? 0.34 : 0.58) * k * reveal * visibility;
      c.fillRect(x, y, 1.26 / extent, (1 + k) / extent);
    }
    c.restore();
    for (const n of g) {
      const start = 7.38 + n.depth * 0.418,
        show = step(t, start, start + 1.12);
      if (!show) continue;
      if (n.parent >= 0) {
        const b = g[n.parent],
          lit = n === hover || hover === b;
        c.globalAlpha = visibility * (lit ? 0.91 : 0.57) * show;
        c.strokeStyle = n.i % 3 ? "#e2ceab" : "#adbfd6";
        c.lineWidth = lit ? 1.2 : 0.76;
        c.beginPath();
        c.moveTo(b.px, b.py);
        c.lineTo(mix(b.px, n.px, show), mix(b.py, n.py, show));
        c.stroke();
        if (swell) {
          // A second strand unfurls along each existing branch like a petal vein.
          const light =
            swell *
            step(clock - flowerAt, n.depth * 0.34, n.depth * 0.34 + 0.9);
          c.globalAlpha = 0.65 * light * visibility;
          c.strokeStyle = "#ffe8bb";
          c.lineWidth = 0.95;
          c.stroke();
          const bend = (n.i % 2 ? 1 : -1) * 0.11 * light;
          c.beginPath();
          c.moveTo(b.px, b.py);
          c.quadraticCurveTo(
            (b.px + n.px) * 0.5 + (n.py - b.py) * bend,
            (b.py + n.py) * 0.5 - (n.px - b.px) * bend,
            n.px,
            n.py,
          );
          c.stroke();
        }
        if (lit || swell || age < 2.2) {
          const waveTime = swell ? (clock - flowerAt) * 0.48 : age;
          const wave = clamp((waveTime - n.depth * 0.158) * 1.69);
          if (wave > 0 && wave < 1) {
            c.globalAlpha = visibility * sin(wave * PI);
            c.strokeStyle = "#ffe6ae";
            c.lineWidth = 1.48;
            c.beginPath();
            c.moveTo(b.px, b.py);
            c.lineTo(mix(b.px, n.px, wave), mix(b.py, n.py, wave));
            c.stroke();
          }
          const f =
            lit && !swell
              ? (clock * 0.74) % 1
              : swell
                ? wave
                : clamp((age - n.depth * 0.16) * 1.2);
          if (f > 0 && f < 1)
            gleam(
              mix(b.px, n.px, f),
              mix(b.py, n.py, f),
              12,
              visibility * 0.85,
            );
        }
      }
      const strength =
        (0.89 + 0.11 * cos(clock * 1.3 + n.i)) * show * visibility;
      if (n.index !== undefined) {
        const proximity = pointer
          ? 1 - clamp(Math.hypot(n.px - pointer.x, n.py - pointer.y) / 125)
          : 0;
        const burst = pulse
          ? max(
              0,
              1 -
                abs(
                  Math.hypot(n.px - pulse.x, n.py - pulse.y) - age * D * 0.53,
                ) /
                  65,
            )
          : 0;
        const mag =
          (n.i ? 1 : 1.47) *
          min(1.42, n.size) *
          min(1.35, max(0.83, D / 775)) *
          (1 + 0.46 * proximity + 0.46 * burst);
        gleam(n.px, n.py, 52 * mag, strength, n.index !== 3);
        gleam(n.px, n.py, 21 * mag, strength, false);
      } else gleam(n.px, n.py, n.i % 4 ? 12 : 19, strength * 0.87, n.i % 2);
    }
  }
  function journey(t) {
    const fade = step(t, 0.4, 4.18);
    if (t < 4.5)
      for (const { el, type } of items) {
        const plane = type === "photo" ? 1 : type === "inner" ? -1 : 0.4;
        el.style.translate =
          -origin.x * plane * 0.22 * fade +
          "px " +
          -origin.y * plane * 0.18 * fade +
          "px";
        el.style.scale = 1 + plane * 0.24 * fade;
      }
    if (t < 1.6) {
      const cut = step(t, 0, 1.26);
      flowerEl.style.maskImage =
        "radial-gradient(ellipse 17% 36% at 50% 4%,rgba(0,0,0," +
        (1 - cut) +
        ") 58%,#000 100%)";
    }
    opening.style.opacity = 1 - fade;
    opening.style.transform =
      "perspective(950px) translateZ(" +
      -1350 * fade +
      "px) rotateZ(" +
      -9 * fade +
      "deg)";
    if (t < 6.31) {
      surface.hidden = false;
      renderPetal(t, c, W, H, origin);
    } else surface.hidden = true;
    const glow = step(t, 5.28, 6.34),
      pass = step(t, 6.32, 7.72),
      wave = step(t, 6.37, 8.46);
    const pearl = 1 - step(t, 7.02, 9.1);
    if (glow) {
      c.globalCompositeOperation = "lighter";
      const x = mix(W / 2, graph[0][0].px, wave),
        y = mix(H / 2, graph[0][0].py, wave);
      gleam(x, y, (0.12 + pass * 0.53) * D * glow, pearl, false);
      gleam(x, y, (0.18 + pass * 0.85) * D * glow, pearl);
      if (wave < 1) {
        c.lineWidth = 1.4;
        c.strokeStyle = "#d8ebff";
        c.globalAlpha = sin(wave * PI) * 0.57;
        c.beginPath();
        c.arc(W * 0.5, H * 0.5, wave * Math.hypot(W, H) * 0.63, 0, tau);
        c.stroke();
      }
    }
  }
  function introText(t) {
    const amount = step(t, 10.7, 12.13) * (1 - step(explore, 0, 0.52));
    intro.hidden = amount === 0;
    intro.style.opacity = amount;
    intro.style.pointerEvents = t >= 11 && !wandering ? "auto" : "none";
    Array.from(intro.children).forEach((el, i) => {
      const f = step(t, 10.6 + i * 0.37, 12.06 + i * 0.37);
      el.style.opacity = f;
      el.style.translate = "0 " + (1 - f) * 18 + "px";
    });
  }
  const thought = $("thought"),
    routes = $("routes");
  let tour = 0,
    paused = false,
    preview = -1,
    near = 0,
    stage = "sky",
    after = 0,
    requested = -1;
  const duration = 16,
    end = groups.length * duration;
  const album = groups.flatMap((g) =>
    g.ids.map((id) => {
      const img = new Image();
      img.src = "../photo (" + id + ").jpeg";
      return img;
    }),
  );
  const decoded = Promise.all(album.map((img) => img.decode())).then(
    () => true,
    () => false,
  );
  const landscape = createGarden(c, gleam, album, decoded, () => {
    stage = "final";
    after = 0;
    wake();
  });
  const portraits = new WeakMap();
  function paint(img, x, y, w, h, opacity, reveal, tilt = 0) {
    if (!img.naturalWidth || opacity <= 0 || reveal <= 0) return;
    if (!portraits.has(img)) {
      const tile = document.createElement("canvas"),
        k = min(1, 980 / max(img.naturalWidth, img.naturalHeight));
      tile.width = img.naturalWidth * k;
      tile.height = img.naturalHeight * k;
      const p = tile.getContext("2d");
      p.drawImage(img, 0, 0, tile.width, tile.height);
      p.globalCompositeOperation = "destination-in";
      p.scale(tile.width, tile.height);
      for (const vertical of [0, 1]) {
        const mask = p.createLinearGradient(0, 0, 1 - vertical, vertical);
        for (const v of [0, 0.04, 0.115, 0.885, 0.96, 1])
          mask.addColorStop(
            v,
            "rgba(0,0,0," +
              (v === 0 || v === 1 ? 0 : v === 0.04 || v === 0.96 ? 0.55 : 1) +
              ")",
          );
        p.fillStyle = mask;
        p.fillRect(0, 0, 1, 1);
      }
      const corners = p.createRadialGradient(0.5, 0.5, 0.44, 0.5, 0.5, 0.68);
      corners.addColorStop(0, "black");
      corners.addColorStop(1, "transparent");
      p.fillStyle = corners;
      p.fillRect(0, 0, 1, 1);
      portraits.set(img, tile);
    }
    c.save();
    c.translate(x, y);
    c.rotate(tilt);
    c.globalCompositeOperation = "source-over";
    c.globalAlpha = opacity;
    const halo = c.createRadialGradient(0, 0, 0, 0, 0, max(w, h) * 0.77);
    halo.addColorStop(0, "#f4ce826b");
    halo.addColorStop(1, "#c2b08300");
    c.fillStyle = halo;
    const size = max(w, h);
    c.fillRect(-size, -size, size * 2, size * 2);
    if (stage !== "final") {
      c.strokeStyle = "#ffdb9e";
      c.lineWidth = 0.7;
      for (let i = 0; i < 2; i++) {
        c.globalAlpha = 0.48 * opacity;
        c.beginPath();
        c.ellipse(
          0,
          0,
          w * 0.64,
          h * 0.62,
          -0.3,
          i * PI + clock * 0.07,
          i * PI + clock * 0.07 + 1.64,
        );
        c.stroke();
      }
    }
    if (reveal < 1) {
      c.beginPath();
      c.moveTo(-w, -h);
      for (let i = 0; i <= 60; i++) {
        const v = i / 60;
        const px =
          w *
          (1.36 * reveal -
            0.68 +
            0.19 * (v - 0.5) +
            0.019 * sin(i * 2 + clock));
        const py = h * (v - 0.5);
        c.lineTo(px, py);
        gleam(px, py, 4 + (i % 10), opacity * 0.62);
      }
      c.lineTo(-w, h);
      c.clip();
    }
    c.globalAlpha = opacity;
    c.drawImage(portraits.get(img), -w / 2, -h / 2, w, h);
    c.restore();
  }
  const anchors = [
    [0.23, 0.28],
    [0.73, 0.23],
    [0.32, 0.61],
    [0.77, 0.62],
  ];
  const centers = groups.map((g, i) => {
    const button = document.createElement("button");
    button.textContent = g.title;
    button.title = g.title;
    button.onclick = () => seek(i);
    button.onpointerenter = () => (preview = i);
    button.onpointerleave = () => (preview = -1);
    routes.append(button);
    return button;
  });
  function seek(i) {
    if (i >= groups.length) {
      enterGarden();
      return;
    }
    requested = max(0, i);
    if (motion.matches) tour = requested * duration + 5;
    soundscape.chime(i + 1);
    wake();
  }
  function enterGarden() {
    back.title = "Return to the sky";
    back.setAttribute("aria-label", back.title);
    stage = "garden";
    after = motion.matches ? 14 : 0;
    regions.hidden = thought.hidden = true;
    landscape.start();
    soundscape.evolve(0.34);
    soundscape.chime(1);
    wake();
  }
  function sequence(dt) {
    if (stage !== "sky") {
      after += dt;
      return;
    }
    if (!wandering) return;
    if (requested >= 0) {
      // Retreat first so a jump between distant regions never races through intervening photos.
      if (tour >= end) tour = requested * duration + 1;
      else if (!motion.matches && active !== requested) {
        tour =
          active * duration + max(12.9, tour - active * duration) + dt * 2.1;
        if (tour >= (active + 1) * duration - 0.02)
          tour = requested * duration + 1;
      }
      const goal = requested * duration + 5;
      if (Math.floor(tour / duration) === requested)
        tour = mix(tour, goal, 1 - Math.exp(-dt * 2));
      if (abs(goal - tour) < 0.09) {
        tour = goal;
        requested = -1;
      }
    } else if (!paused) tour += dt;
    if (tour >= end + 5) {
      enterGarden();
      return;
    }
    const id = min(groups.length - 1, Math.floor(tour / duration));
    if (id !== active) {
      active = id;
      soundscape.chime(active);
    }
    const t = tour - active * duration;
    zoom = step(t, 1, 4) * (1 - step(t, 12.9, 15.95));
    position = active + step(t, 12.9, 16);
    near = mix(near, preview >= 0 ? 1 : 0, 1 - Math.exp(-dt * 5));
    if (motion.matches) zoom = tour < end ? 1 : 0;
    flowerAt = tour >= end ? clock - (tour - end) : -100;
  }
  function clusters() {
    const u = explore,
      v = zoom;
    const t = tour - active * duration;
    const paths = [];
    for (let i = 0; i < groups.length; i++) {
      const [ax, ay] = anchors[i],
        main = i === active;
      const X = W * mix(ax, 0.5 + (ax - anchors[active][0]) * 2.5, v);
      const Y = H * mix(ay, 0.41 + (ay - anchors[active][1]) * 2.4, v);
      const shine = i === preview ? near : 0;
      const pts = [];
      for (let j = 0; j < 3; j++) {
        const img = album[i * 3 + j],
          ratio = img.naturalWidth / img.naturalHeight || 0.75;
        const hero = j === 1;
        const layout = mobile
          ? [
              [0.25, 0.56, 0.42, 0.247],
              [0.5, 0.225, 0.69, 0.32],
              [0.756, 0.525, 0.42, 0.282],
            ]
          : [
              [0.18, 0.38 + 0.085 * sin(i * 2), 0.28, 0.425],
              [0.5, 0.385, 0.34, 0.61],
              [0.824, 0.43 - 0.095 * sin(i * 2), 0.269, 0.46],
            ];
        let [a, b, l, m] = layout[j];
        if (i % 2) a = 1 - a;
        const w0 =
          min(W * (mobile ? 0.125 : 0.105), H * 0.155 * ratio) *
          (hero ? 1.31 : 0.94) *
          (1 + 0.19 * shine);
        const f = main ? v : 0;
        const w =
          mix(w0, min(W * l, H * m * ratio), f) *
          (1 + 0.018 * sin(clock * 0.46 + j));
        const x =
          X +
          mix((j - 1) * W * 0.133, (a - 0.5) * W, f) +
          (dx * 27 + sin(0.29 * clock + 2 * i + j) * 6) * (hero ? 0.55 : 1);
        const y =
          Y +
          mix((hero ? -0.049 : 0.043) * H, (b - 0.41) * H, f) +
          dy * 16 +
          5 * cos(j * 3.1 + clock * 0.36);
        const opacity =
          u *
          (main ? 1 : 1 - v) *
          mix(0.56 + 0.31 * shine + 0.12 * step(tour, end, end + 2), 1, f);
        const reveal =
          main && !motion.matches
            ? 1 -
              0.77 *
                step(t, 0.6, 1.8) *
                (1 - step(t, 1.8 + j * 0.42, 3.65 + j * 0.42))
            : 1;
        pts.push({
          img,
          x,
          y,
          w,
          h: w / ratio,
          opacity,
          reveal,
          angle: (hero ? 0 : (j - 1) * 0.095) * (1 - 0.62 * f),
        });
      }
      paths.push(pts);
    }
    c.save();
    c.globalCompositeOperation = "lighter";
    function arc(p, q, bend, alpha) {
      const mx = (p.x + q.x) / 2,
        my = (p.y + q.y) / 2 + bend;
      for (let k = 0; k < 3; k++) {
        c.globalAlpha = alpha * (k ? 0.16 : 0.56);
        c.lineWidth = k ? 0.55 : 1;
        c.strokeStyle = "#ffda95";
        c.beginPath();
        c.moveTo(p.x, p.y);
        c.quadraticCurveTo(mx, my + k * 11, q.x, q.y);
        c.stroke();
      }
      for (let j = 0; j < 84; j++) {
        const f = (j / 84 + clock * 0.092) % 1,
          g = 1 - f;
        const x = p.x * g * g + 2 * f * g * mx + q.x * f * f,
          y = p.y * g * g + 2 * f * g * my + q.y * f * f;
        if (j % 42 === 0) gleam(x, y, 25, alpha);
        else {
          c.globalAlpha = alpha * 0.65;
          c.fillStyle = "#fff0bf";
          c.fillRect(x, y + 6 * sin(j * 32), 1.3, 1.3);
        }
      }
    }
    paths.forEach(([a, b, d], i) => {
      const light = a.opacity * (i === preview ? 1.5 : 1);
      arc(a, b, -0.19 * H, min(1, light));
      arc(b, d, 0.18 * H, min(1, light));
      if (i > 0)
        arc(
          paths[i - 1][1],
          b,
          H * 0.16,
          u *
            (1 - v) *
            (0.46 + 0.54 * step(tour, i * duration - 3, i * duration)),
        );
    });
    c.restore();
    for (const group of paths)
      for (const p of group)
        paint(p.img, p.x, p.y, p.w, p.h, p.opacity, p.reveal, p.angle);
    centers.forEach((btn, i) =>
      btn.setAttribute("aria-current", i === active ? "true" : "false"),
    );
    const second = t >= 8,
      age = t - (second ? 8 : 1.5);
    const show = step(age, 0, 1.6) * (1 - step(age, 4.8, 6.36));
    thought.hidden = show <= 0;
    if (show) {
      const phrase = verses[active * 2 + Number(second)];
      if (thought.textContent !== phrase) thought.textContent = phrase;
      thought.style.opacity = show;
      const f = step(age, 0, 1.82);
      thought.style.maskImage =
        f >= 1
          ? "none"
          : "linear-gradient(90deg,black " +
            (f * 125 - 25) +
            "%,transparent " +
            f * 125 +
            "%)";
      const rect = thought.getBoundingClientRect();
      for (let i = 0; i < 38; i++)
        gleam(
          rect.left + rect.width * f - i * 2,
          rect.bottom + 6 + sin(i * 17) * 4,
          i ? 3 : 21,
          show * (1 - f) * 0.85,
        );
    }
  }
  function render() {
    c.clearRect(0, 0, W, H);
    const arrival = 1 - step(time, 7.14, 11.08);
    if (
      time >= 6.28 &&
      (stage === "sky" || (stage === "garden" && after < 5))
    ) {
      drawBackground(time, arrival, zoom);
      for (const g of graph) {
        if (abs(g[0].r - position) > 1.28 || (!explore && g[0].r !== 0))
          continue;
        project(g, g[0].r, arrival);
        if (time > 7.35) trace(g, time);
      }
    }
    if (stage === "sky" || (stage === "garden" && after < 5)) foreground(time);
    if (time < 10) journey(time);
    else {
      opening.style.opacity = 0;
      surface.hidden = true;
    }
    if (time > 10) introText(time);

    regions.hidden = !wandering || explore < 0.76 || stage !== "sky";
    back.hidden = time < 10 || stage === "final";
    if (wandering && (stage === "sky" || (stage === "garden" && after < 5)))
      clusters();
    if (stage !== "sky") thought.hidden = true;
    if (stage !== "sky")
      landscape.draw(stage, after, W, H, clock, paint, graph[active]);
  }
  function tick(now) {
    if (document.hidden) return;
    if (
      previous &&
      now - previous < 22 &&
      time > 12 &&
      (stage === "sky" ||
        (stage === "final" && after > 35) ||
        (stage === "garden" && after > 14)) &&
      (stage !== "sky" || Math.abs(active - position) < 0.001) &&
      (!wandering || explore === 1)
    ) {
      request = requestAnimationFrame(tick);
      return;
    }
    const dt = previous ? min(0.09, (now - previous) / 1000) : 0;
    previous = now;
    if (time < 0) {
      if (!returned && ready && elapsed >= 18.8 && !motion.matches) {
        begin();
        return;
      } else if (ready && elapsed >= 15.1) advance.hidden = false;
      if ((motion.matches && ready) || returned) return;
    } else {
      const slow = motion.matches;
      time = slow ? 15 : time + dt;
      if (!slow) clock += dt;
      if (time < 5) flight.speed = 1 - step(time, 0, 4.5);
      if (time >= 4.5 && !flight.away) {
        flight.away = true;
        opening.style.visibility = "hidden";
      }
      if (stage === "sky" && (time < 11 || (slow && !wandering)))
        soundscape.evolve(step(time, 2, 10));
      if (wandering) explore = slow ? 1 : min(1, explore + dt * 0.61);
      const k = slow ? 1 : 1 - expDecay(dt * 4);
      sequence(dt);
      dx += ((pointer ? pointer.x / W - 0.5 : 0) - dx) * k;
      dy += ((pointer ? pointer.y / H - 0.5 : 0) - dy) * k;
      render();
      if (slow && !wandering) return;
    }
    request = requestAnimationFrame(tick);
  }
  function expDecay(v) {
    return Math.exp(-v);
  }
  function wake() {
    cancelAnimationFrame(request);
    previous = 0;
    request = requestAnimationFrame(tick);
  }
  function begin() {
    if (time >= 0 || !ready) return;
    const flower = items.find((n) => n.type === "flower" && n.i === 0).el;
    flowerEl = flower;
    const box = flower.getBoundingClientRect();
    const x = box.left + box.width * 0.5 - W * 0.5,
      y = box.top + box.height * 0.292 - H * 0.5;
    origin = { x, y, u: x / W, v: y / H };
    intro.inert = false;
    sky.hidden = false;
    advance.hidden = true;
    opening.inert = true;
    if (!motion.matches && !renderPetal)
      renderPetal = makePetal(surface, random);
    time = 0;
    position = active = 0;
    hover = null;
    explore = zoom = 0;
    wandering = false;
    tour = 0;
    paused = false;
    requested = -1;
    stage = "sky";
    soundscape.chime(0, 0.12);
    wake();
  }
  function leave() {
    if (stage === "final") return;
    if (stage === "garden") {
      back.title = "Return to the lilies";
      back.setAttribute("aria-label", back.title);
      landscape.hide();
      stage = "sky";
      tour = active * duration + 5;
      requested = -1;
      paused = true;
      syncPause();
      soundscape.evolve(1);
      wake();
      return;
    }
    time = -1;
    returned = true;
    flowerEl.style.maskImage = "";
    for (const { el } of items) {
      el.style.translate = "";
      el.style.scale = "";
    }
    sky.hidden = true;
    thought.hidden = true;

    opening.inert = false;
    opening.style.cssText = "";
    flight.away = false;
    flight.speed = 1;
    advance.hidden = false;
    intro.hidden = regions.hidden = back.hidden = true;
    surface.hidden = true;

    soundscape.evolve(0);
    resume();
    advance.focus({ preventScroll: true });
    wake();
  }
  $("wander").onclick = () => {
    wandering = true;
    tour = motion.matches ? 5 : 0;
    syncPause();
    intro.inert = true;
    soundscape.chime(2);
    wake();
  };
  advance.onclick = () => {
    intro.inert = false;
    begin();
  };
  back.onclick = leave;

  function syncPause() {
    $("pause").textContent = paused ? "\u25b7" : "II";
    $("pause").setAttribute(
      "aria-label",
      paused ? "Resume journey" : "Pause journey",
    );
  }
  $("pause").onclick = () => {
    paused = !paused;
    syncPause();
  };
  $("gardenLink").onclick = enterGarden;
  function regionAt(e) {
    if (!wandering || stage !== "sky" || e.target !== sky) return -1;
    if (zoom > 0.5) return e.clientY < H * 0.72 ? active : -1;
    return anchors.findIndex(
      ([x, y]) =>
        Math.hypot((e.clientX / W - x) * 0.88, e.clientY / H - y) < 0.208,
    );
  }
  sky.onpointermove = (e) => {
    pointer = { x: e.clientX, y: e.clientY };
    if (routes.contains(e.target)) return;
    const i = regionAt(e);
    if (i >= 0 && i !== preview) {
      pulse = { x: e.clientX, y: e.clientY, at: clock };
      hover = graph[active][0];
    }
    preview = i;
  };
  sky.onpointerleave = () => {
    preview = -1;
    pointer = hover = null;
  };
  sky.onclick = (e) => {
    const i = regionAt(e);
    if (i >= 0) seek(i);
  };
  addEventListener("keydown", (e) => {
    if (time < 0) return;
    if (e.key === "Escape") leave();
    if (stage !== "sky" || !wandering) return;
    if (e.key === "ArrowRight") seek(active + 1);
    if (e.key === "ArrowLeft") seek(max(0, active - 1));
  });
  addEventListener("pagehide", (e) => {
    cancelAnimationFrame(request);
    if (!e.persisted && renderPetal)
      surface
        .getContext("webgl")
        ?.getExtension("WEBGL_lose_context")
        ?.loseContext();
  });
  addEventListener("pageshow", wake);
  addEventListener("resize", resize);
  motion.addEventListener("change", wake);
  document.addEventListener("visibilitychange", wake);
  resize();
  wake();
  return flight;
})();
