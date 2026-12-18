/* Spinning fluorobullvalene logo for Isomer Games Studio.
 *
 * Bullvalene with a fluorine (lilac) on the apex carbon. It turns about the molecule's own three-fold axis, which
 * the fluorine sits on, tipped 18 degrees further back than bullvalene-spin.js, and starts in the pose of
 * fluorobullvalene.svg. Geometry: GFN2-xTB, hydrogens left out. Used just like bullvalene-spin.js:
 *
 *   <canvas data-bullvalene-spin></canvas> <script src="fluorobullvalene-spin.js"></script>
 */
(function () {
  'use strict';
  var ATOMS = [[0.0,17.78,-23.6],[0.0,-9.6,-32.91],[0.0,-29.88,-17.38],[0.0,-29.28,10.8],[-23.8,23.31,-8.1],[-29.73,11.23,13.61],[-14.63,-9.05,26.04],[23.8,23.32,-8.11],[29.73,11.25,13.6],[14.63,-9.05,26.04],[-0.01,33.88,-44.96]];   // [atom][xyz], z towards the viewer
  var AXIS = [-8e-05, 0.60174, -0.79869];
  // atoms: 0 apex; arm a = 1+3a (next to apex), 2+3a, 3+3a (in the 3-ring); 10 fluorine
  var HEX = { c: '#FFF7EA', y: '#FFD36E', o: '#EE9A6B', g: '#9FC6A8', f: '#B9A3E3' };
  var LOGO = ['c', 'o', 'o', 'c', 'g', 'g', 'c', 'y', 'y', 'c', 'f'].map(function (k) {
    var n = parseInt(HEX[k].slice(1), 16); return [(n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255];
  });
  var R1 = 4.6, R2 = 2.485, OFF = 3.04, CX = 50, CY = 52.2;      // stick sizes from the logo
  var TURN = 8;

  function add(a, b, t) { return [a[0] + b[0] * t, a[1] + b[1] * t, a[2] + b[2] * t]; }
  function rotate(v, k, th) {
    var c = Math.cos(th), s = Math.sin(th), d = (k[0] * v[0] + k[1] * v[1] + k[2] * v[2]) * (1 - c);
    return [v[0] * c + (k[1] * v[2] - k[2] * v[1]) * s + k[0] * d, v[1] * c + (k[2] * v[0] - k[0] * v[2]) * s + k[1] * d,
            v[2] * c + (k[0] * v[1] - k[1] * v[0]) * s + k[2] * d];
  }
  function sceneAt(time) {
    var X = ATOMS.map(function (a) { return rotate(a, AXIS, 2 * Math.PI * time / TURN); }), out = [];
    function put(i, j, r, o) { out.push({ a: add(X[i], o, 1), b: add(X[j], o, 1), r: r, ca: LOGO[i], cb: LOGO[j] }); }
    function single(i, j) { put(i, j, R1, [0, 0, 0]); }
    for (var a = 0; a < 3; a++) {
      var u = 1 + 3 * a, v = u + 1, w = u + 2, dx = X[v][0] - X[u][0], dy = X[v][1] - X[u][1], l = Math.sqrt(dx * dx + dy * dy);
      single(0, u); single(v, w); single(w, 3 + 3 * ((a + 1) % 3));
      put(u, v, R2, [-dy / l * OFF, dx / l * OFF, 0]); put(u, v, R2, [dy / l * OFF, -dx / l * OFF, 0]);
    }
    single(0, 10);
    return out;
  }

  // ---- drawing: every pixel finds the nearest stick; flat colour with the logo's light and dark stripes
  var MAX = 16;
  var FRAG = 'precision highp float;uniform vec4 A[' + MAX + '];uniform vec3 B[' + MAX + '];uniform vec3 P[' + MAX + '];uniform vec3 Q[' + MAX + '];' +
    'uniform vec2 size;uniform vec4 bg;uniform float zoom;' +
    'vec4 hit(vec2 uv){float best=-1e5;vec3 n=vec3(0.),col=vec3(0.),ax=vec3(0.);float far=0.;' +
    'for(int i=0;i<' + MAX + ';i++){vec3 a=A[i].xyz,b=B[i];float r=A[i].w;if(r<=0.)continue;' +
    'vec3 ba=b-a,oa=vec3(uv,200.)-a;float baba=dot(ba,ba),bard=-ba.z,baoa=dot(ba,oa),rdoa=-oa.z,oaoa=dot(oa,oa);' +
    'float k2=baba-bard*bard,k1=baba*rdoa-baoa*bard,k0=baba*oaoa-baoa*baoa-r*r*baba,h=k1*k1-k2*k0,t=-1.,y=0.;' +
    'if(h>=0.&&k2>1e-4){t=(-k1-sqrt(h))/k2;y=baoa+t*bard;if(y<=0.||y>=baba)t=-1.;}' +
    'if(t<0.){for(int e=0;e<2;e++){vec3 oc=e==0?oa:vec3(uv,200.)-b;float q=-oc.z,g=q*q-dot(oc,oc)+r*r;' +
    'if(g>0.){float s=-q-sqrt(g);if(t<0.||s<t){t=s;y=e==0?0.:baba;}}}}' +
    'if(t>0.&&200.-t>best){best=200.-t;vec3 p=vec3(uv,200.-t);float m=clamp(y/baba,0.,1.);n=(p-a-ba*m)/r;far=clamp((-best)/34.,0.,1.);ax=ba/sqrt(baba);col=m<.5?P[i]:Q[i];}}' +
    'if(best<-1e4)return bg;' +
    // stripes run along each stick, on the side nearer a light at the upper right, as in the logo
    'float e=length(ax.xy);vec2 d=vec2(-ax.y,ax.x)/max(e,1e-4);float k=dot(d,vec2(.438,.899));' +
    'float w=dot(n.xy,d)*(k<0.?-1.:1.),f=smoothstep(.04,.24,abs(k))*smoothstep(.10,.45,e);' +
    'if(w<-.44)col*=1.-.18*f;else if(abs(w-.4)<.3)col=mix(col,vec3(1.),.28*f);' +
    'col=mix(col,vec3(.29,.145,.27),.28*far);return vec4(col,1.);}' +
    'void main(){vec4 c=vec4(0.);for(int i=0;i<3;i++)for(int j=0;j<3;j++){' +
    'vec2 f=(gl_FragCoord.xy+(vec2(float(i),float(j))-1.)/3.)/size*100.;c+=hit((f-50.)*zoom+vec2(' + (50 - CX).toFixed(1) + ',' + (CY - 50).toFixed(1) + '));}gl_FragColor=c/9.;}';

  function Player(canvas) {
    var gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: true });
    if (!gl) return null;
    var prog = gl.createProgram();
    [[gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'], [gl.FRAGMENT_SHADER, FRAG]].forEach(function (s) {
      var sh = gl.createShader(s[0]); gl.shaderSource(sh, s[1]); gl.compileShader(sh); gl.attachShader(prog, sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
    });
    gl.linkProgram(prog); gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.bindAttribLocation(prog, 0, 'p'); gl.linkProgram(prog); gl.useProgram(prog);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    var U = {}, zoom = 1; ['A', 'B', 'P', 'Q', 'size', 'bg', 'zoom'].forEach(function (k) { U[k] = gl.getUniformLocation(prog, k); });
    // zoom > 1 shows more around the molecule (a bigger canvas can then hold the same size of logo)
    this.setZoom = function (z) { zoom = z; };
    this.draw = function (time) { this.drawSticks(sceneAt(time)); };
    this.drawSticks = function (s) {
      var a = [], b = [], p = [], q = [];
      for (var i = 0; i < MAX; i++) {
        var k = s[i] || { a: [0, 0, 0], b: [0, 0, 0], r: 0, ca: [0, 0, 0], cb: [0, 0, 0] };
        a.push(k.a[0], k.a[1], k.a[2], k.r); b.push.apply(b, k.b); p.push.apply(p, k.ca); q.push.apply(q, k.cb);
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform4fv(U.A, a); gl.uniform3fv(U.B, b); gl.uniform3fv(U.P, p); gl.uniform3fv(U.Q, q);
      gl.uniform2f(U.size, canvas.width, canvas.height); gl.uniform4f(U.bg, 0, 0, 0, 0); gl.uniform1f(U.zoom, zoom);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
  }

  function start(canvas) {
    var player;
    if (!canvas.hasAttribute('width')) {
      var px = Math.round((canvas.clientWidth || 200) * Math.min(2, window.devicePixelRatio || 1)); canvas.width = canvas.height = px;
    }
    player = new Player(canvas); if (!player.draw) return;
    player.draw(0);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || canvas.hasAttribute('data-still')) return;
    var t0 = null; requestAnimationFrame(function tick(t) {
      if (t0 === null) t0 = t; player.draw((t - t0) / 1000); requestAnimationFrame(tick);
    });
  }
  window.BullvaleneSpin = { Player: Player, scene: sceneAt, turn: TURN, step: TURN, steps: 1, start: start,
    // for fluorobullvalene-egg.js
    parts: { ATOMS: ATOMS, AXIS: AXIS, LOGO: LOGO, R1: R1, R2: R2, OFF: OFF, rotate: rotate } };
  document.querySelectorAll('canvas[data-bullvalene-spin]').forEach(start);
})();
