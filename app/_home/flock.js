// ---- Starling flock engine: the hero's sunset murmuration ----------------------------------
// Birds fly in 3D. Each one steers by its K nearest neighbours (topological, as in real
// starlings), keeps its distance, matches heading, and stays with the flock's wandering centre.
// Speed tricks: a dense uniform grid rebuilt with a counting sort each tick (no hashing, no
// allocation), a search radius just over the real neighbour spacing, neighbour forces refreshed
// for a third of the flock per tick (the rest reuse their last values), and drawing into
// reusable typed arrays.
export function createFlock(opt) {
  opt = opt || {};
  var MAX = opt.max || 5000, ROAM = !!opt.roam;
  var px = new Float32Array(MAX), py = new Float32Array(MAX), pz = new Float32Array(MAX);
  var vx = new Float32Array(MAX), vy = new Float32Array(MAX), vz = new Float32Array(MAX);
  var fear = new Float32Array(MAX), nextFear = new Float32Array(MAX), phase = new Float32Array(MAX);
  var nax = new Float32Array(MAX), nay = new Float32Array(MAX), naz = new Float32Array(MAX), nfm = new Float32Array(MAX);
  // Birds keep about 20 units apart; a 48-unit search reliably finds the seven nearest.
  var K = 7, R = 48, R2 = R * R, SEP2 = 20 * 20, VMIN = 2.6, VMAX = 4.6;
  var CELL = 48, GX = 64, GY = 40, GZ = 52, NC = GX * GY * GZ;
  var OX = -GX * CELL / 2, OY = -GY * CELL / 2, OZ = -GZ * CELL / 2;
  var cellOf = new Int32Array(MAX), start = new Int32Array(NC + 1), cur = new Int32Array(NC + 1), order = new Int32Array(MAX);
  var kd = new Float32Array(K), kj = new Int32Array(K);
  var f = { N: 1500, t: 0, centre: [0, 0, 0], F: null, nextAuto: 900, px: px, py: py, pz: pz, vx: vx, vy: vy, vz: vz, fear: fear, phase: phase };

  // New birds start around the centre, in a cloud sized to the flock (small groups stay tight).
  // With a heading (hvx, hvy) they all fly that way; without one they circle.
  function seed(i, size, hvx, hvy) {
    var a = Math.random() * 6.283, r = Math.random() * (30 + Math.sqrt(size || 1500) * 4);
    px[i] = Math.cos(a) * r + f.centre[0]; py[i] = (Math.random() - .5) * r * .6 + f.centre[1]; pz[i] = Math.sin(a) * r + f.centre[2];
    if (hvx !== undefined) { vx[i] = hvx + (Math.random() - .5) * .4; vy[i] = hvy + (Math.random() - .5) * .4; vz[i] = (Math.random() - .5) * .4; }
    else { vx[i] = Math.cos(a + 1.57) * 3; vy[i] = Math.random() - .5; vz[i] = Math.sin(a + 1.57) * 3; }
    fear[i] = 0; phase[i] = Math.random() * 6.283; nax[i] = nay[i] = naz[i] = nfm[i] = 0;
  }
  for (var s = 0; s < MAX; s++) seed(s);

  f.setN = function (n) { n = Math.min(MAX, Math.max(0, n | 0)); for (var i = f.N; i < n; i++) seed(i, n); f.N = n; };

  // The flock's wandering centre loops slowly, so the whole cloud folds and turns. The flock is
  // also held to a thin sheet whose facing (normal n) tilts and rolls over time: edge-on to the
  // viewer it reads as a dark ribbon, face-on as a pale veil, which is what makes a murmuration.
  // Within the sheet, u is its long axis (held loosely) and w its short axis (held firmly), so the
  // flock stretches into long ribbons rather than a round disc.
  var n = [0, 1, 0], u = [1, 0, 0], w3 = [0, 0, 1];
  var KU = .00014, KW = .0009; // how loosely the sheet is held along its length and width

  // ---- Roaming (birds-only page): instead of looping near the middle, the flock flies legs
  // between targets spread over the whole screen (often near the corners), swirls when it gets
  // there, changes shape every leg, and sometimes splits in two and later joins up again.
  f.view = [480, 300];        // half the visible width and height, in flock units (set by the page)
  var c2 = [0, 0, 0];         // the second group's centre (same as the first unless split)
  var cv = [0, 0, 0];         // how fast the centre is moving, so the birds can keep up
  var leg = { from: [0, 0, 0], to: [0, 0, 0], from2: [0, 0, 0], to2: [0, 0, 0], t: 0, dur: 1, dwell: 0, split: false, ku: KU, kw: KW };
  var SHAPES = [[.00004, .0011], [.00009, .0009], [.00016, .0007], [.0004, .00045], [.00006, .0014]]; // ribbon, stream, comma, cloud, thin line
  function pickPoint(avoid) {
    var hx = f.view[0] * .6, hy = f.view[1] * .5, p; // the flock body reaches well past its centre, so targets sit inside the edges
    for (var tries = 0; tries < 12; tries++) {
      if (Math.random() < .5) p = [(Math.random() < .5 ? -1 : 1) * hx * (.7 + Math.random() * .3), (Math.random() < .5 ? -1 : 1) * hy * (.55 + Math.random() * .45)];
      else p = [(Math.random() * 2 - 1) * hx, (Math.random() * 2 - 1) * hy];
      if (!avoid || Math.hypot(p[0] - avoid[0], p[1] - avoid[1]) > hx * .75) break;
    }
    return [p[0], p[1], (Math.random() - .5) * 260];
  }
  function newLeg() {
    var c = f.centre;
    leg.from = c.slice(); leg.from2 = c2.slice(); leg.to = pickPoint(c);
    if (!leg.split && Math.random() < .3) { leg.split = true; leg.to2 = pickPoint(leg.to); }
    else { leg.split = false; leg.to2 = leg.to.slice(); }
    var dist = Math.hypot(leg.to[0] - c[0], leg.to[1] - c[1]);
    leg.dur = Math.max(220, Math.min(560, dist / 1.9)); leg.t = 0; leg.dwell = 60 + Math.random() * 160;
    var s = SHAPES[(Math.random() * SHAPES.length) | 0]; leg.ku = s[0]; leg.kw = s[1]; leg.linear = false;
  }
  var lerp3 = function (a, b, k, out) { out[0] = a[0] + (b[0] - a[0]) * k; out[1] = a[1] + (b[1] - a[1]) * k; out[2] = a[2] + (b[2] - a[2]) * k; };
  function roam(t) {
    if (t === 1 && f.auto) newLeg();
    leg.t++;
    var k = Math.min(1, leg.t / leg.dur), e = leg.linear ? k : k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    var ox = f.centre[0], oy = f.centre[1], oz = f.centre[2];
    lerp3(leg.from, leg.to, e, f.centre); lerp3(leg.from2, leg.to2, e, c2);
    cv[0] = f.centre[0] - ox; cv[1] = f.centre[1] - oy; cv[2] = f.centre[2] - oz;
    if (f.auto && k >= 1 && leg.t > leg.dur + leg.dwell) newLeg();
    KU += (leg.ku - KU) * .01; KW += (leg.kw - KW) * .01;
  }

  // ---- Directed flights (for small groups and for the flock going down to roost).
  f.auto = ROAM;   // pick its own targets around the screen
  f.edges = true;  // keep birds inside the visible sky
  // Put the flock at a point, all heading the same way (hvx, hvy), with no leg in progress.
  f.placeAt = function (x, y, z, hvx, hvy) {
    f.centre[0] = x; f.centre[1] = y; f.centre[2] = z; c2[0] = x; c2[1] = y; c2[2] = z;
    leg.from = f.centre.slice(); leg.to = f.centre.slice(); leg.from2 = c2.slice(); leg.to2 = c2.slice(); leg.t = 1; leg.dur = 1; leg.split = false;
    for (var i = 0; i < f.N; i++) seed(i, f.N, hvx, hvy);
  };
  // Fly the centre to a point at a steady speed (units per tick), as a loose stream.
  f.goTo = function (x, y, z, speed) {
    var c = f.centre; leg.from = c.slice(); leg.from2 = c2.slice(); leg.to = [x, y, z]; leg.to2 = leg.to.slice(); leg.split = false;
    leg.dur = Math.max(60, Math.hypot(x - c[0], y - c[1], z - c[2]) / (speed || 2.4)); leg.t = 0; leg.dwell = 1e9; leg.linear = true;
    leg.ku = .00009; leg.kw = .0011;
  };
  // Keep flying toward a moving point (used to join the main flock), without restarting the leg.
  f.retarget = function (x, y, z) { leg.to[0] = x; leg.to[1] = y; leg.to[2] = z; leg.to2[0] = x; leg.to2[1] = y; leg.to2[2] = z; };
  f.arrived = function () { return leg.t >= leg.dur; };
  f.resumeRoaming = function () { leg.linear = false; newLeg(); };

  function wander(t) {
    if (ROAM) roam(t);
    else {
      f.centre[0] = Math.sin(t * .0021) * 210 + Math.sin(t * .0053) * 70;
      f.centre[1] = Math.sin(t * .0031 + 1) * 80 - 20;
      f.centre[2] = Math.sin(t * .0017 + 2) * 200;
    }
    var a = t * .0019, b = t * .0013 + 1.1;
    n[0] = Math.sin(a) * Math.cos(b); n[1] = Math.cos(a); n[2] = Math.sin(a) * Math.sin(b);
    // long axis: a direction in the sheet that swings slowly around, mostly horizontal;
    // while roaming it leans toward the direction of travel, so the flock streams along its path
    var g = t * .0011, hx = Math.cos(g), hz = Math.sin(g) * .6, hy = Math.sin(g * 1.7) * .35;
    var sp = Math.hypot(cv[0], cv[1], cv[2]);
    if (ROAM && sp > .3) { var m = Math.min(1, sp / 1.5); hx = hx * (1 - m) + cv[0] / sp * m; hy = hy * (1 - m) + cv[1] / sp * m; hz = hz * (1 - m) + cv[2] / sp * m; }
    var dn = hx * n[0] + hy * n[1] + hz * n[2];
    u[0] = hx - n[0] * dn; u[1] = hy - n[1] * dn; u[2] = hz - n[2] * dn;
    var ul = Math.hypot(u[0], u[1], u[2]) || 1; u[0] /= ul; u[1] /= ul; u[2] /= ul;
    w3[0] = n[1] * u[2] - n[2] * u[1]; w3[1] = n[2] * u[0] - n[0] * u[2]; w3[2] = n[0] * u[1] - n[1] * u[0];
  }

  // A falcon crosses the flock on a fast straight line toward a point (default: the flock's centre).
  f.sendFalcon = function (tx, ty) {
    var side = Math.random() < .5 ? -1 : 1, c = f.centre;
    var sx = side * 1100, sy = -520 - Math.random() * 200, sz = (Math.random() - .5) * 400;
    var ax = tx === undefined ? c[0] : tx, ay = ty === undefined ? c[1] : ty, az = c[2];
    var dx = ax - sx, dy = ay - sy, dz = az - sz, d = Math.hypot(dx, dy, dz);
    f.F = { x: sx, y: sy, z: sz, vx: dx / d * 9, vy: dy / d * 9, vz: dz / d * 9, life: 0 };
    f.nextAuto = 1100 + Math.random() * 900;
  };

  function buildGrid() {
    var N = f.N, i, c;
    start.fill(0);
    for (i = 0; i < N; i++) {
      var cx = ((px[i] - OX) / CELL) | 0, cy = ((py[i] - OY) / CELL) | 0, cz = ((pz[i] - OZ) / CELL) | 0;
      cx = cx < 0 ? 0 : cx >= GX ? GX - 1 : cx; cy = cy < 0 ? 0 : cy >= GY ? GY - 1 : cy; cz = cz < 0 ? 0 : cz >= GZ ? GZ - 1 : cz;
      c = (cz * GY + cy) * GX + cx; cellOf[i] = c; start[c + 1]++;
    }
    for (c = 0; c < NC; c++) start[c + 1] += start[c];
    cur.set(start);
    for (i = 0; i < N; i++) order[cur[cellOf[i]]++] = i;
  }

  function neighbours(i) {
    var c = cellOf[i], cx = c % GX, cy = ((c / GX) | 0) % GY, cz = (c / (GX * GY)) | 0;
    var cnt = 0, far = 0, sx = 0, sy = 0, sz = 0, x0 = px[i], y0 = py[i], z0 = pz[i];
    for (var dz = -1; dz <= 1; dz++) {
      var z = cz + dz; if (z < 0 || z >= GZ) continue;
      for (var dy = -1; dy <= 1; dy++) {
        var y = cy + dy; if (y < 0 || y >= GY) continue;
        var base = (z * GY + y) * GX;
        for (var dx = -1; dx <= 1; dx++) {
          var xx = cx + dx; if (xx < 0 || xx >= GX) continue;
          var cc = base + xx;
          for (var o = start[cc], e = start[cc + 1]; o < e; o++) {
            var j = order[o]; if (j === i) continue;
            var ex = px[j] - x0, ey = py[j] - y0, ez = pz[j] - z0, d2 = ex * ex + ey * ey + ez * ez;
            if (d2 > R2) continue;
            if (d2 < SEP2 && d2 > 0) { var inv = 1 / d2; sx -= ex * inv; sy -= ey * inv; sz -= ez * inv; }
            if (cnt < K) { kd[cnt] = d2; kj[cnt] = j; if (d2 > kd[far]) far = cnt; cnt++; }
            else if (d2 < kd[far]) { kd[far] = d2; kj[far] = j; far = 0; for (var q = 1; q < K; q++) if (kd[q] > kd[far]) far = q; }
          }
        }
      }
    }
    var ax = sx * 1.4, ay = sy * 1.4, az = sz * 1.4, fm = 0;
    if (cnt) {
      var mvx = 0, mvy = 0, mvz = 0, mpx = 0, mpy = 0, mpz = 0;
      for (q = 0; q < cnt; q++) { j = kj[q]; mvx += vx[j]; mvy += vy[j]; mvz += vz[j]; mpx += px[j]; mpy += py[j]; mpz += pz[j]; if (fear[j] > fm) fm = fear[j]; }
      var inc = 1 / cnt, al = .055 + fear[i] * .08;
      ax += (mvx * inc - vx[i]) * al + (mpx * inc - x0) * .0015;
      ay += (mvy * inc - vy[i]) * al + (mpy * inc - y0) * .0015;
      az += (mvz * inc - vz[i]) * al + (mpz * inc - z0) * .0015;
    }
    nax[i] = ax; nay[i] = ay; naz[i] = az; nfm[i] = fm;
  }

  f.step = function () {
    var N = f.N, t = ++f.t, F = f.F, c = f.centre, i;
    wander(t);
    buildGrid();
    for (i = 0; i < N; i++) {
      if ((i + t) % 3 === 0) neighbours(i); // each bird re-checks its neighbours every third tick
      // a firm pull onto the tilting sheet, and only a loose pull toward the centre within it,
      // so the flock spreads wide and thin and stretches into folding ribbons
      var cc = ROAM && (i & 1) ? c2 : c; // when the flock splits, odd birds follow the second group
      var rx = px[i] - cc[0], ry = py[i] - cc[1], rz = pz[i] - cc[2];
      var d = rx * n[0] + ry * n[1] + rz * n[2], du = rx * u[0] + ry * u[1] + rz * u[2], dw = rx * w3[0] + ry * w3[1] + rz * w3[2];
      var kn = d * .004, ku = du * KU, kw = dw * KW;
      var ax = nax[i] - n[0] * kn - u[0] * ku - w3[0] * kw;
      var ay = nay[i] - n[1] * kn - u[1] * ku - w3[1] * kw;
      var az = naz[i] - n[2] * kn - u[2] * ku - w3[2] * kw;
      // while roaming, birds also match the centre's travel, so the flock keeps up on long legs
      if (ROAM) {
        var csp = cv[0] * cv[0] + cv[1] * cv[1] + cv[2] * cv[2]; if (csp > .09) { ax += (cv[0] * 1.6 - vx[i]) * .008; ay += (cv[1] * 1.6 - vy[i]) * .008; az += (cv[2] * 1.6 - vz[i]) * .008; }
        // soft screen edges: a bird that strays past the visible sky is turned gently back in
        if (f.edges) {
          var ex = f.view[0] * .97, ey = f.view[1] * .92;
          if (px[i] > ex) ax -= (px[i] - ex) * .003; else if (px[i] < -ex) ax -= (px[i] + ex) * .003;
          if (py[i] > ey) ay -= (py[i] - ey) * .003; else if (py[i] < -ey) ay -= (py[i] + ey) * .003;
        }
      }
      // the scare passes neighbour to neighbour, fading a little at each step
      var nf = fear[i] * .965, pass = nfm[i] * .9 - .02; nextFear[i] = nf > pass ? nf : pass;
      if (F) {
        var fx = px[i] - F.x, fy = py[i] - F.y, fz = pz[i] - F.z, fd2 = fx * fx + fy * fy + fz * fz;
        if (fd2 < 12100) { var fd = Math.sqrt(fd2) || 1, k = (110 - fd) / 110 * .9 / fd; ax += fx * k; ay += fy * k; az += fz * k; nextFear[i] = 1; }
      }
      var nvx = vx[i] + ax + (Math.random() - .5) * .05, nvy = vy[i] + ay + (Math.random() - .5) * .05, nvz = vz[i] + az + (Math.random() - .5) * .05;
      var sp = Math.sqrt(nvx * nvx + nvy * nvy + nvz * nvz), lo = VMIN + fear[i] * .6, hi = VMAX + fear[i] * 1.6;
      if (sp > hi) { nvx *= hi / sp; nvy *= hi / sp; nvz *= hi / sp; } else if (sp < lo && sp > 0) { nvx *= lo / sp; nvy *= lo / sp; nvz *= lo / sp; }
      vx[i] = nvx; vy[i] = nvy; vz[i] = nvz;
      phase[i] += .32 + fear[i] * .25;
    }
    var mx = 0, my = 0;
    for (i = 0; i < N; i++) { fear[i] = nextFear[i]; px[i] += vx[i]; py[i] += vy[i]; pz[i] += vz[i]; mx += px[i]; my += py[i]; }
    // the camera drifts after the flock (most of the way), so it stays in view but still roams the
    // sky; when roaming, the camera stays put and the flock travels across the whole screen
    if (!ROAM) { f.cam[0] += (mx / N * .75 - f.cam[0]) * .02; f.cam[1] += (my / N * .75 - f.cam[1]) * .02; }
    if (F) { F.x += F.vx; F.y += F.vy; F.z += F.vz; if (++F.life > 320) f.F = null; }
    else if (opt.autoFalcon !== false && --f.nextAuto <= 0) f.sendFalcon();
  };

  // Screen segments for every bird into reusable arrays. band: 0 near, 1 mid, 2 far, 3 scared.
  // The zoom fits the shorter side of the screen, so phones in portrait see the whole flock too.
  var CAM = 1500;
  f.cam = [0, 0];
  var focal = function (W, H) { return Math.min(H, W * .8) * (ROAM ? 2.1 : 2.5); };
  // the page tells the flock how much of the sky is visible, so roaming targets reach the edges
  f.setView = function (W, H) { var s = focal(W, H) / CAM; f.view = [W / 2 / s, H / 2 / s]; };
  f.sx = new Float32Array(MAX); f.sy = new Float32Array(MAX); f.ex = new Float32Array(MAX); f.ey = new Float32Array(MAX); f.band = new Uint8Array(MAX);
  f.project = function (W, H, cyFrac) {
    var N = f.N, foc = focal(W, H), cx0 = W / 2 - f.cam[0] * foc / CAM, cy0 = H * cyFrac - f.cam[1] * foc / CAM, cz = f.centre[2];
    for (var i = 0; i < N; i++) {
      var zz = pz[i] + CAM; if (zz <= 1) { f.band[i] = 9; continue; }
      var s = foc / zz, X = cx0 + px[i] * s, Y = cy0 + py[i] * s;
      var s2 = foc / (zz + vz[i]), X2 = cx0 + (px[i] + vx[i]) * s2, Y2 = cy0 + (py[i] + vy[i]) * s2;
      var dx = X2 - X, dy = Y2 - Y, dl = Math.sqrt(dx * dx + dy * dy) || 1;
      var flap = .55 + .45 * Math.abs(Math.sin(phase[i])), half = (4.2 + fear[i] * 2.2) * s * flap * .5 / dl;
      f.sx[i] = X - dx * half; f.sy[i] = Y - dy * half; f.ex[i] = X + dx * half; f.ey[i] = Y + dy * half;
      var dz = pz[i] - cz;
      f.band[i] = fear[i] > .35 ? 3 : dz < -110 ? 0 : dz < 110 ? 1 : 2;
    }
  };
  f.stroke = function (x, band) {
    var N = f.N; x.beginPath();
    for (var i = 0; i < N; i++) if (f.band[i] === band) { x.moveTo(f.sx[i], f.sy[i]); x.lineTo(f.ex[i], f.ey[i]); }
    x.stroke();
  };
  f.falconScreen = function (W, H, cyFrac) {
    var F = f.F; if (!F) return null;
    var foc = focal(W, H), cx0 = W / 2 - f.cam[0] * foc / CAM, cy0 = H * cyFrac - f.cam[1] * foc / CAM;
    var s = foc / (F.z + CAM), s2 = foc / (F.z + F.vz + CAM);
    var X = cx0 + F.x * s, Y = cy0 + F.y * s, X2 = cx0 + (F.x + F.vx) * s2, Y2 = cy0 + (F.y + F.vy) * s2;
    return { x: X, y: Y, a: Math.atan2(Y2 - Y, X2 - X), size: 11 * s };
  };
  // Screen point → a target in the flock's plane (for "send the falcon here").
  f.toWorld = function (W, H, cyFrac, sxp, syp) {
    var foc = focal(W, H), s = foc / (f.centre[2] + CAM), cx0 = W / 2 - f.cam[0] * foc / CAM, cy0 = H * cyFrac - f.cam[1] * foc / CAM;
    return [(sxp - cx0) / s, (syp - cy0) / s];
  };
  return f;
}
export function drawFalcon(x, p, color) {
  if (!p) return; var sz = p.size;
  x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.fillStyle = color; x.beginPath();
  x.moveTo(sz * 1.2, 0); x.lineTo(-sz * .3, -sz * .9); x.lineTo(-sz * .1, -sz * .15); x.lineTo(-sz, -sz * .1); x.lineTo(-sz, sz * .1); x.lineTo(-sz * .1, sz * .15); x.lineTo(-sz * .3, sz * .9); x.closePath(); x.fill(); x.restore();
}
// A fixed 60-per-second simulation clock. If a frame runs late it never runs more than one
// catch-up step, so a slow machine slows the birds slightly instead of stuttering.
// Returns a function that stops the loop.
export function runLoop(stepFn, drawFn, isPaused) {
  var last = 0, acc = 0, DT = 1000 / 60, running = true;
  function frame(now) {
    if (!running) return;
    if (!last) last = now; acc += Math.min(50, now - last); last = now;
    if (!isPaused() && !document.hidden) { var n = 0; while (acc >= DT && n < 2) { stepFn(); acc -= DT; n++; } if (n === 2) acc = 0; } else acc = 0;
    drawFn();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  return function stop() { running = false; };
}
