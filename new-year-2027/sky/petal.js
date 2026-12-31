// A single bent tepal. Geometry and released grains share the same material coordinates.
function makePetal(surface, random) {
  const gl = surface.getContext("webgl", {
    alpha: true,
    antialias: true,
    premultipliedAlpha: false,
  });
  const N = 82,
    M = 36,
    verts = new Float32Array((N + 1) * (M + 1) * 5),
    index = [];
  for (let i = 1; i <= N; i++)
    for (let j = 1; j <= M; j++) {
      const k = i * (M + 1) + j;
      index.push(k - M - 2, k - 1, k, k, k - M - 1, k - M - 2);
    }
  let phase;
  if (gl) {
    const program = gl.createProgram();
    function shader(type, src) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
        throw Error(gl.getShaderInfoLog(s));
      gl.attachShader(program, s);
      gl.deleteShader(s);
    }
    shader(
      gl.VERTEX_SHADER,
      `
   attribute vec3 point;attribute vec2 param;
   varying vec2 st;varying float z;
   void main(){st=param;z=point.z;gl_Position=vec4(point,1.);}`,
    );
    shader(
      gl.FRAGMENT_SHADER,
      `
   precision highp float;
   varying vec2 st;varying float z;uniform float phase;
   float hash(vec2 p){return fract(sin(dot(p,vec2(73.1,127.37)))*4375.54);}
   void main(){
    float u=st.x,v=st.y,a=abs(v);
    float grain=hash(floor(st*vec2(680.,240.)));
    float dis=phase-.32*(1.-a)-.41*(1.-u)+.19*grain;
    if(dis>.1)discard;
    float vein=v*(1.-.34*cos(5.*u))+.009*sin(18.*u+v*5.);
    float streak=pow(1.-abs(sin(23.*vein+.3*sin(37.*v))),9.);
    float stria=sin(vein*109.+3.*sin(vein*16.))+sin(vein*203.+u*8.);
    float ridge=exp(-abs(v)*28.);
    float edge=smoothstep(.82,1.,a);
    float light=.845+.112*cos(vein*5.+u*4.)+.066*sin(u*15.+v*4.)+.044*cos(v*13.+u*4.)+.018*stria+.057*streak+.1*ridge-.29*z;
    vec3 color=mix(vec3(.69,.65,.38),vec3(1.,.977,.943),smoothstep(-.09,.31,u+.14*a));
    color*=light+.049*grain;
    color+=edge*.14+smoothstep(-.08,.07,dis)*vec3(.32,.28,.19);
    gl_FragColor=vec4(color,.99-edge*.15-smoothstep(-.04,.11,dis)*.83);
   }`,
    );
    gl.linkProgram(program);
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(
      gl.ELEMENT_ARRAY_BUFFER,
      new Uint16Array(index),
      gl.STATIC_DRAW,
    );
    for (const [name, size, offset] of [
      ["point", 3, 0],
      ["param", 2, 12],
    ]) {
      const loc = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 20, offset);
    }
    phase = gl.getUniformLocation(program, "phase");
    gl.enable(gl.DEPTH_TEST);
  }
  const grains = Array.from({ length: 2600 }, () => {
    const u = random(),
      v = 2 * random() - 1;
    return {
      u,
      v,
      time:
        3.45 +
        1.94 *
          (0.32 * (1 - Math.abs(v)) + 0.41 * (1 - u) - 0.19 * random() + 0.07),
      theta: random() * tau,
      k: random(),
      s: random(),
    };
  });
  let angle, spin, len, cx, cy;
  function point(u, v) {
    const width =
      0.218 * Math.pow(max(0, sin(PI * u)), 0.72) * (0.67 + 0.56 * u);
    const x = u - 0.5 + width * (0.126 * v * sin(u * 6) + 0.125 * v * v);
    const y = v * width * (1 + 0.048 * sin(23 * u + v)) + 0.075 * sin(u * 4);
    const z =
      0.124 * sin(5.7 * u - 0.4) +
      width * (0.49 * v * v + 0.11 * sin(u * 24 + v * 3)) +
      width * v * 0.38 * sin(5 * u);
    const Y = y * cos(spin) - z * sin(spin),
      Z = z * cos(spin) + y * sin(spin);
    const scale = len / (1 - Z * 0.71);
    return [
      cx + scale * (x * cos(angle) - Y * sin(angle)),
      cy + scale * (x * sin(angle) + Y * cos(angle)),
      -Z,
    ];
  }
  return function render(t, c, W, H, origin) {
    const q = ease(t / 4.1),
      fly = ease(t / 3.53),
      D = min(W, H);
    cx = W / 2 + origin.x * (1 - fly) - 0.095 * D * sin(q * tau);
    cy =
      H / 2 +
      origin.y * (1 - fly) -
      0.14 * D * sin(q * PI) +
      0.054 * D * sin(q * tau);
    angle = -1.54 + 0.89 * sin(q * 4.1) + q * 2.47;
    spin = 0.2 + q * 5.83;
    len = D * (0.084 + 0.424 * q);
    surface.style.opacity = ease(t / 0.68);
    if (gl) {
      gl.viewport(0, 0, surface.width, surface.height);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      let k = 0;
      for (let i = 0; i <= N; i++)
        for (let j = 0; j <= M; j++) {
          const u = i / N,
            v = (j / M) * 2 - 1,
            [x, y, z] = point(u, v);
          verts[k++] = (x * 2) / W - 1;
          verts[k++] = 1 - (y * 2) / H;
          verts[k++] = z;
          verts[k++] = u;
          verts[k++] = v;
        }
      gl.bufferData(gl.ARRAY_BUFFER, verts, gl.DYNAMIC_DRAW);
      gl.uniform1f(phase, (t - 3.45) / 1.94);
      gl.drawElements(gl.TRIANGLES, index.length, gl.UNSIGNED_SHORT, 0);
    } else {
      c.save();
      c.globalAlpha = ease(t / 0.6) * (1 - ease((t - 3.4) / 1.65));
      for (let j = -40; j <= 40; j++) {
        c.beginPath();
        for (let i = 0; i <= 64; i++) {
          const p = point(i / 64, j / 40);
          c.lineTo(p[0], p[1]);
        }
        c.lineWidth = len * 0.009;
        c.strokeStyle = "hsl(40,36%," + (84 + 10 * cos(j * 0.29)) + "%)";
        c.stroke();
      }
      c.restore();
    }
    c.save();
    c.globalCompositeOperation = "lighter";
    for (const g of grains) {
      if (t < g.time) continue;
      const a = ease((t - g.time) / (6.28 - g.time)),
        d = t - g.time;
      const [x, y] = point(g.u, g.v);
      const r = (0.04 + 0.276 * g.k) * D * sin(a * PI);
      const theta = g.theta + 1.7 * a + 0.6 * g.k;
      const X =
        (x - W / 2) * (1 - a) + W / 2 + r * cos(theta) - d * (1 - a) * 0.08 * D;
      const Y = (y - H / 2) * (1 - a) + H / 2 + r * sin(theta) * 0.58;
      c.fillStyle = g.k > 0.56 ? "#ffda94" : "#f5f5ff";
      c.globalAlpha = (0.29 + 0.71 * g.s) * ease(d / 0.07);
      const size = 0.46 + 1.37 * g.s * g.s;
      c.fillRect(X, Y, size, size);
    }
    c.restore();
  };
}
