// One clock for the entire journey. Mute changes gain, never the playhead.
const soundscape = (() => {
  const control = document.getElementById("sound");
  let celestial = 0,
    ac,
    master,
    tone,
    source,
    air,
    muted = false,
    started = false;
  function indicator() {
    const on = started && !muted;
    control.setAttribute("aria-pressed", on);
    control.title = on ? "Mute sound" : "Turn sound on";
    control.setAttribute("aria-label", control.title);
  }
  function gain() {
    if (master)
      master.gain.setTargetAtTime(muted ? 0 : 0.42, ac.currentTime, 0.09);
    indicator();
  }
  function start() {
    if (started) {
      if (ac.state === "suspended") ac.resume();
      return;
    }
    ac = new AudioContext();
    ac.resume();
    started = true;
    master = ac.createGain();
    master.gain.value = 0;
    master.connect(ac.destination);
    tone = ac.createBiquadFilter();
    tone.type = "lowpass";
    tone.frequency.value = 1350;
    tone.connect(master);
    const bytes = Uint8Array.from(atob(window.bloomScore), (c) =>
      c.charCodeAt(0),
    );
    ac.decodeAudioData(bytes.buffer)
      .then((buffer) => {
        source = ac.createBufferSource();
        source.buffer = buffer;
        // Blend the first four seconds with the decay so the loop has no hard join.
        const n = buffer.sampleRate * 4,
          end = buffer.sampleRate * 44;
        for (let c = 0; c < buffer.numberOfChannels; c++) {
          const data = buffer.getChannelData(c);
          for (let i = 0; i < n; i++) {
            const angle = (i / n) * Math.PI * 0.5;
            data[end - n + i] =
              data[end - n + i] * Math.cos(angle) + data[i] * Math.sin(angle);
          }
        }
        source.loop = true;
        source.loopStart = 4;
        source.loopEnd = 44;
        source.connect(tone);
        source.start();
      })
      .catch(() => {
        started = false;
        indicator();
        ac.close();
      });
    air = ac.createGain();
    air.gain.value = 0;
    air.connect(master);
    [146.83, 220, 293.66, 440.45].forEach((f, i) => {
      const osc = ac.createOscillator(),
        g = ac.createGain(),
        lfo = ac.createOscillator(),
        depth = ac.createGain();
      osc.frequency.value = f;
      g.gain.value = 0.009;
      depth.gain.value = 0.006;
      lfo.frequency.value = 0.044 + i * 0.015;
      lfo.connect(depth).connect(g.gain);
      osc.connect(g).connect(air);
      osc.start();
      lfo.start();
    });
    gain();
    evolve(celestial);
  }
  function evolve(v) {
    celestial = v;
    if (!started) return;
    tone.frequency.setTargetAtTime(1350 + v * 6300, ac.currentTime, 0.19);
    air.gain.setTargetAtTime(0.14 + 0.84 * v, ac.currentTime, 0.28);
  }
  function chime(i, x = 0) {
    if (!started || muted) return;
    const p = ac.createStereoPanner();
    p.pan.value = Math.max(-1, Math.min(1, x));
    p.connect(master);
    const root = [587.33, 659.25, 880, 987.77, 1174.66][i % 5];
    [1, 2.002, 3.01].forEach((multiple, j) => {
      const o = ac.createOscillator(),
        env = ac.createGain(),
        t = ac.currentTime;
      o.frequency.value = root * multiple;
      env.gain.value = 0;
      env.gain.linearRampToValueAtTime(0.061 / (1 + j * 4), t + 0.038);
      env.gain.exponentialRampToValueAtTime(0.00001, t + 2.5 - j * 0.36);
      o.connect(env).connect(p);
      o.start();
      o.stop(t + 2.6);
      o.onended = () => {
        o.disconnect();
        env.disconnect();
        if (j === 2) p.disconnect();
      };
    });
  }
  control.onclick = () => {
    if (!started) start();
    else {
      muted = !muted;
      gain();
    }
  };
  for (const name of ["pointerdown", "keydown"])
    addEventListener(name, (e) => {
      if (!control.contains(e.target) && !e.repeat && e.isTrusted) start();
    });
  document.addEventListener("visibilitychange", () => {
    if (started) document.hidden ? ac.suspend() : ac.resume();
  });
  addEventListener("pagehide", (e) => {
    if (!e.persisted && ac && ac.state !== "closed") ac.close();
  });
  return { chime, evolve };
})();
