// Tilt input for the drone (game.js): the phone's attitude from 'deviceorientation' (W3C Device Orientation).
// Event angles alpha, beta, gamma (degrees) in the device frame: x right, y towards the top edge (portrait), z out of the
// screen; earth frame x east, y north, z up; R = Rz(alpha) Rx(beta) Ry(gamma) turns device into earth coordinates. Only
// R is used, never the angles themselves, so the browsers' angle ranges and the jumps near beta = +-90 (landscape held
// upright) do not matter. The axes stay fixed to the device when the screen rotates: the screen angle
// (window.orientation, else screen.orientation.angle; 90 = top edge to the left) turns them into screen axes.
//   roll    steering wheel (rad, + = right): turning the phone round the screen's normal, exact at any hold; held
//           flatter than ~60 deg it becomes dipping the right edge (turning round the normal would be a heading change)
//   pitch   tilting the top edge towards you (+) / away (-), relative to the neutral hold (rad)
//   dyaw    turning round the vertical since the last read (rad, game sense: + = right): the heading change of the
//           screen's normal (held flat: of the screen's up axis), so a steering-wheel twist is no turn
// Neutral: left / right is always the level screen (plus a trim of at most 4 deg, set by a tap on the bubble); forward /
// back is measured while the phone is held still (median of 0.5 s), never in the middle of a crash or a turn.
// The math is exported for tools/drone_test.mjs; class Gyro needs a window (events, the iOS permission).

const D2R = Math.PI / 180;
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };

// R (device -> earth) from the event angles (degrees), row-major
export function rotMat(alpha, beta, gamma) {
  const a = (alpha || 0) * D2R, b = beta * D2R, g = gamma * D2R;
  const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cg = Math.cos(g), sg = Math.sin(g);
  return [ca * cg - sa * sb * sg, -sa * cb, ca * sg + sa * sb * cg,
    sa * cg + ca * sb * sg, ca * cb, sa * sg - ca * sb * cg,
    -cb * sg, sb, cb * cg];
}
// gravity (down, unit) along the screen axes, from "earth up in device coordinates" u (the third row of R)
export function screenDown(u, screenDeg = 0) {
  const s = (screenDeg || 0) * D2R, cs = Math.cos(s), ss = Math.sin(s);
  // screen x = (cos s, -sin s, 0), screen y = (sin s, cos s, 0) in device coordinates
  return [-(u[0] * cs - u[1] * ss), -(u[0] * ss + u[1] * cs), -u[2]];
}
// the four angles of a hold (rad): t = turning round the screen normal, d = dipping (flat holds)
export function holdAngles(g) {
  const h = Math.hypot(g[0], g[1]);
  return { rollT: Math.atan2(g[0], -g[1]), rollD: Math.asin(clamp(g[0], -1, 1)),
    pitchT: Math.atan2(g[2], h), pitchD: Math.atan2(g[2], -g[1]) };
}
// share of the dipping form: 0 held upright to 55 deg from upright, 1 from 75 deg (flat)
export const flatShare = (pitchD0) => smooth((-pitchD0 / D2R - 55) / 20);
// turning round the vertical between two rotation matrices (rad, earth sense: counter-clockwise +), measured on
// directions a steering-wheel twist leaves alone: the screen's normal; blended (s = flatShare) into the screen's up
// axis for flat holds (there the normal points up and the "wheel" is dipping, round the up axis)
export function headDelta(R1, R0, screenDeg = 0, s = 0) {
  const a = (screenDeg || 0) * D2R, ux = Math.sin(a), uy = Math.cos(a);   // screen up in device coordinates
  const hd = (R, vx, vy, vz) => {
    const ex = R[0] * vx + R[1] * vy + R[2] * vz, ey = R[3] * vx + R[4] * vy + R[5] * vz;
    return [Math.atan2(ey, ex), Math.hypot(ex, ey)];
  };
  const [n1, ln1] = hd(R1, 0, 0, 1), [n0, ln0] = hd(R0, 0, 0, 1), [u1, lu1] = hd(R1, ux, uy, 0), [u0, lu0] = hd(R0, ux, uy, 0);
  const dn = wrap(n1 - n0), du = wrap(u1 - u0), okN = Math.min(ln1, ln0) > 0.2, okU = Math.min(lu1, lu0) > 0.2;
  if (!okN) return okU ? du : 0;
  if (!okU) return dn;
  return (1 - s) * dn + s * du;
}
// attitude of a hold relative to a neutral (n: { pitchT, pitchD, s, trim }); for tests and read()
export function pose(g, n) {
  const a = holdAngles(g), s = n ? n.s : 0;
  const roll = (1 - s) * a.rollT + s * a.rollD - (n ? n.trim : 0);
  const pitch = n ? (1 - s) * (a.pitchT - n.pitchT) + s * (a.pitchD - n.pitchD) : 0;
  return { roll, pitch, a };
}
// tilt angle (rad) -> share -1..1: dead zone (rescaled, no step at its edge), full at `full`, a light curve k
export function tiltShare(a, dead, full, k = 0.7) {
  const v = Math.min(1, Math.max(0, Math.abs(a) - dead) / Math.max(1e-3, full - dead));
  return Math.sign(a) * (k < 0.01 ? v : Math.expm1(k * v) / Math.expm1(k));
}
// screen angle of a window, 0 / 90 / 180 / 270: window.orientation first (iOS and Android Chrome agree on it; Safari
// 16.4 reported the two landscapes swapped in screen.orientation), else screen.orientation (desktop)
export function screenAngle(W) {
  const so = W.screen && W.screen.orientation;
  const a = typeof W.orientation === 'number' ? W.orientation : so && typeof so.angle === 'number' ? so.angle : 0;
  return ((Math.round(a / 90) * 90) % 360 + 360) % 360;
}

// one-euro filter (Casiez et al.): calm while held still, little lag in a quick flick
class OneEuro {
  constructor(fmin = 2, beta = 3, dcut = 1) { Object.assign(this, { fmin, beta, dcut, x: null, dx: 0 }); }
  reset() { this.x = null; this.dx = 0; }
  step(v, dt) {
    if (this.x === null) { this.x = v.slice(); return this.x; }
    const al = (fc) => 1 / (1 + 1 / (2 * Math.PI * fc * Math.max(dt, 1e-3)));
    const d = Math.hypot(v[0] - this.x[0], v[1] - this.x[1], v[2] - this.x[2]) / Math.max(dt, 1e-3);
    this.dx += (d - this.dx) * al(this.dcut);
    const a = al(this.fmin + this.beta * this.dx);
    for (let i = 0; i < 3; i++) this.x[i] += (v[i] - this.x[i]) * a;
    const l = Math.hypot(this.x[0], this.x[1], this.x[2]) || 1;
    for (let i = 0; i < 3; i++) this.x[i] /= l;
    return this.x;
  }
}

const now = () => (globalThis.performance ? performance.now() : Date.now());
const median = (a) => { const b = a.slice().sort((p, q) => p - q); return b.length ? b[b.length >> 1] : 0; };

export class Gyro {
  constructor(win = globalThis) {
    this.win = win;
    this.state = 'off';            // off | ask | on | denied | none (no API) | insecure (http)
    this.t = -1e9;                 // time of the last valid event (ms)
    this.R = null; this.R0 = null; // rotation now / at the last event with alpha
    this.u = null;                 // earth up in device coordinates (last event)
    this.hasYaw = false;           // alpha arrives (gyroscope): turning round the vertical can be measured
    this.n = null;                 // neutral { pitchT, pitchD, s, trim }; null until the phone was held still once
    this.trim = 0;                 // left / right trim (rad, at most 4 deg)
    this.calWant = true; this.calT = 0; this.calTrim = false;
    this.hist = [];                // last 0.6 s: [t, pitchT, pitchD, rollT, rollD]
    this.dh = 0;                   // turning round the vertical since the last read (earth sense)
    this.tRead = -1e9;             // time of the last read(): turns while nobody reads (other modes, menus) are dropped
    this.any = false; this.tOn = 0;   // a valid event arrived since listening began / when it began
    this.flip = 0;                 // 180 if the platform's screen angle turned out upside down
    this.scr = null;
    this.f = new OneEuro();
    this.onCal = null;             // callback after a calibration (game.js: toast)
    this.handler = (e) => this.feed(e.alpha, e.beta, e.gamma);
    if (win.document && win.addEventListener) {
      win.document.addEventListener('visibilitychange', () => {
        if (win.document.hidden) this.t = -1e9; else { this.calibrate(); this.tOn = now(); }
      });
    }
  }
  // events arrive (the last valid one younger than 1.2 s; a phone lying perfectly still may send none on Android)
  get live() { return this.state === 'on' && now() - this.t < 1200; }
  // listening for 1.5 s and not one valid event (desktop browsers, sensors blocked for the site)
  get silent() { return this.state === 'on' && !this.any && now() - this.tOn > 1500; }
  // start listening. iOS (and newer Chrome) ask first: call it synchronously inside a click handler. Resolves to the state.
  enable() {
    const W = this.win, DOE = W.DeviceOrientationEvent;
    if (this.state === 'on' || this.state === 'ask') return Promise.resolve(this.state);
    if (!DOE) { this.state = 'none'; return Promise.resolve('none'); }
    if (W.isSecureContext === false) { this.state = 'insecure'; return Promise.resolve('insecure'); }
    const listen = () => {
      if (this.state !== 'on') { W.addEventListener('deviceorientation', this.handler); this.tOn = now(); }
      this.state = 'on'; this.calibrate();
      return 'on';
    };
    if (typeof DOE.requestPermission !== 'function') return Promise.resolve(listen());
    this.state = 'ask';
    let p;
    try { p = DOE.requestPermission(); } catch { this.state = 'off'; return Promise.resolve('off'); }
    // no user gesture: rejected, stays 'off' (the next tap asks again); 'denied' holds for this tab
    return Promise.resolve(p).then((r) => (r === 'granted' ? listen() : (this.state = 'denied')), () => (this.state = 'off'));
  }
  // one sensor reading (degrees); also the way tests feed poses
  feed(alpha, beta, gamma) {
    if (beta == null || gamma == null || !Number.isFinite(beta) || !Number.isFinite(gamma)) return;   // no sensor
    const scr = screenAngle(this.win);
    if (scr !== this.scr) { this.scr = scr; this.flip = 0; this.calibrate(); this.f.reset(); }   // turned: new neutral
    const R = rotMat(alpha, beta, gamma), t = now(), u = [R[6], R[7], R[8]], gs = screenDown(u, scr + this.flip);
    const a = holdAngles(gs);
    if (alpha != null && Number.isFinite(alpha)) {
      if (this.R0 && t - this.t < 250) {
        const d = headDelta(R, this.R0, scr, this.n ? this.n.s : flatShare(a.pitchD)), dt = Math.max(1e-3, (t - this.t) / 1000);
        if (Math.abs(d) / dt > 1.5 * D2R) this.dh += d;        // slower than 1.5 deg/s: sensor drift
      }
      this.R0 = R; this.hasYaw = true;
    }
    this.R = R; this.u = u; this.t = t; this.any = true;
    // held sideways to a locked screen, then turned back: a new neutral (else read() would stay null)
    if (this.n && this.n.sideways && !this.calWant && Math.hypot(gs[0], gs[1]) > 0.34 && Math.abs(gs[0]) < 0.5 && gs[1] < -0.5) this.calibrate();
    this.hist.push([t, a.pitchT, a.pitchD, a.rollT, a.rollD]);
    while (this.hist.length && t - this.hist[0][0] > 600) this.hist.shift();
    if (this.calWant) this.tryCal(t);
  }
  // ask for a new neutral (taken once the phone is held still); trim = also take the left / right trim (tap)
  calibrate(trim = false) { this.calWant = true; this.calT = now(); this.calTrim = this.calTrim || trim; this.dh = 0; }
  tryCal(t) {
    const h = this.hist.filter((e) => t - e[0] <= 500);
    if (h.length < 8 || t - this.hist[0][0] < 400) return false;
    const rng = (i) => Math.max(...h.map((e) => e[i])) - Math.min(...h.map((e) => e[i]));
    // still: less than 3 deg up / down and 4 deg left / right in 0.5 s; after 2.5 s it takes what it gets
    if ((rng(1) > 3 * D2R || rng(3) > 4 * D2R) && t - this.calT < 2500) return false;
    const pD = median(h.map((e) => e[2])), pT = median(h.map((e) => e[1]));
    // held upright (>= 20 deg from flat) with gravity pointing up the screen: this platform's screen angle is upside
    // down (Safari 16.4 swapped the two landscapes); gravity along the screen's x: rotation lock on in landscape
    const g = screenDown(this.u, this.scr + this.flip), up = Math.hypot(g[0], g[1]) > 0.34;
    if (up && g[1] > 0.3 && !this.flip) { this.flip = 180; this.hist.length = 0; return false; }
    const s = flatShare(pD);
    if (this.calTrim) {
      this.trim = clamp(median(h.map((e) => (1 - s) * e[3] + s * e[4])), -4 * D2R, 4 * D2R);
      this.calTrim = false;
    }
    this.n = { pitchT: pT, pitchD: pD, s, trim: this.trim, sideways: up && Math.abs(g[0]) > 0.7 };
    this.calWant = false; this.f.reset();
    if (this.onCal) this.onCal(this.n);
    return true;
  }
  // per frame: { roll, pitch, dyaw, k, hasYaw } (rad; k = 1 with fresh events, fading to 0 between 0.5 and 1.2 s
  // without); null while no events arrive. pitch is 0 until the first neutral.
  read(dt) {
    const t = now(), dyaw = t - this.tRead < 250 ? -this.dh : 0;   // (not read for a while: that turn is not the pilot's)
    this.dh = 0; this.tRead = t;
    if (!this.live || !this.u || (this.n && this.n.sideways)) return null;
    const u = this.f.step(this.u, dt), age = now() - this.t;
    const p = pose(screenDown(u, this.scr + this.flip), this.n || { pitchT: 0, pitchD: 0, s: 0, trim: this.trim });
    return { roll: p.roll, pitch: this.n ? p.pitch : 0, dyaw, k: 1 - smooth((age - 500) / 700), hasYaw: this.hasYaw };
  }
}
