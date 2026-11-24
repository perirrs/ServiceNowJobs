/* Mergen ServiceNow page: the hero globe.
   A dark sphere larger than the screen, cropped at the right edge. Land is drawn as dots, the rim glows, arcs run
   between places, and small labels sit on the surface. The labels are ServiceNow's releases, which are named after
   cities: each one sits where its city is and they light up a few at a time, at random.
   Scroll turns the globe, grows it and lifts it until only its glowing horizon is left, and the story begins.
   Land outline: Natural Earth 1:110m (public domain), rasterised to one bit per degree. */
(() => {
  'use strict';
  const hero = document.querySelector('.hero--globe');
  if (!hero) return;
  const canvas = hero.querySelector('#globe'), ctx = canvas.getContext('2d'), labelRoot = hero.querySelector('#globeLabels'), glow = hero.querySelector('.gh__glow');
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const RAD = Math.PI / 180;

  /* ───────── Land: one bit per degree, turned into evenly spaced dots on the sphere ───────── */
  const LAND = 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP//gAAD//4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB//////Hf///8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAf/////////////AAAAAAAAAAAAAAAAAHAAAAAAAAAAAAAAAAAAAAAAAAAAAB/////////////wAAAAX/8AAP8AAAAAAfwAAAAAAAAAAAAAAAAAAAAAAAAAOB////g////////AAAAD//wAAAAAAAAAAH/gAAAAAAAAAAAAAAAAAAAAAAAeP3vv/7////////+AAAAB//AAAAAAAAAAAAf8AAAAAAAAAAAAAAAAAAAAAA8+AL4f/g////////+AAAAAfvgAAAAAAAAAAAF+AAAAAAAAAAAAAAAAAAAAAH/3R////gP////////AAAAAHAAAAAAAf4AAAHP//AAAA8AAAAAAAAAAAAAAACP/5///8AAAf/////+AAAAAAAAAAAAf+AAAH////gAAD//gAAAAAAAAAAAAAf4+AN//+AAAP/////+AAAAAAAAAAAAeAAAAP///4AAAA/nAAAAAAAAAAAAAAf/B8///3wAAH/////8AAAAAAAAAAAB4AEAP//////H4AfAAAAAAAAAAAAAAA//+5/9//4AAD/////wAAAAAAAAAAAHwAHt////////8Af/AAAAA///////////////////////////////////////////////////////////+wAA//+gAOYf//1+///+AB/////4AAAAAAH/wAAB8A/v/////////////8AIDAAD///+P/////v/j///AB////+AAAAAAAf//gAAA+/////////////////P+////////////////////////////////+AAAP///wMYAAAAAAAAAAAAAAAQAB///////////////////////////////4AAAD/4AAAcAAAAAAAAAAAAAAAAATP//////////////////////////////wBAH/7AAABwAAAAAAAAAAAAAAAAA8f//////////////////////////////gHwD8AAAAAAAAAAAAAAAAAAAAAAA////////////////////////////////////////////////////////////APH////////////PcB/wAP/gAAfgAAAP/3/////////////////////////+ACP////////////A///gAD/AAAAAAAB//H//////////////////////////AAf///////////wAG/5AAD/AAAAAAAD//H/////////////////////////gAA////////////wAA/4QAB+AAAAAAAB//n//////////////////////D/+AAAb/zwH///////wAA/44AAAAAAAAAAB//D//////////////////////D6IAAAAv4AA///////4AB//8AAAAAAAAA4B5/B///////////////////4AYPgAAAAAH8AAD///////AAf/8AAAAAAAAA+AP+H///////////////////gAA/wAAAAAfQAAB///////wAf/+AAAAAAAAB8AO8H///////////////////AAB/wAAAAD8AAAA////////x///gAAAAAAAD8AP4H//////////////////+AAB/AAAAAGAAAAD////////z///4AAAAAAAH/AP////////////////////+yAB/gAAAAAAAAADP///////x///+AAAAAAAPfj//////////////////////+AB+AAAAAAAAAABv///////5///+AAAAAAAPfz///////////////////////AA4AAAAAAAAAAAD///////////+AAAAAAAM/////////////////////////AA4AAAAAAAAAAAH///////////MAAAAAAAA////////////////////////7AAAAAAAAAAAAAAH//////////+fgAAAAAAAj///////////////////////7AAAAAAAAAAAAAAA//////////w/wAAAAAAAf///////////////////////+gAAAAAAAAAAAAAAf/////////x/wAAAAAAAf////////7//////////////yAAAAAAAAAAAAAAAf/////////9DgAAAAAAAD////////g//////////////nAAAAAAAAAAAAAAAP//////////gAAAAAAAAD/////P/+A/////////////+GAAAAAAAAAAAAAAAP/////////4AAAAAAAAAD/////Hf8D/////////////8HQAAAAAAAAAAAAAAf////////5gAAAAAAAAP//3z/+AH+D/////////////8PwAAAAAAAAAAAAAAf////////wAAAAAAAAAH/4P5/8HB+A////////////+wfgAAAAAAAAAAAAAAf////////4AAAAAAAAAP/8M+f//n/Af///////////8AdAAAAAAAAAAAAAAAf////////gAAAAAAAAAH/gMP/////gf///////////8AcAAAAAAAAAAAAAAAP///////8AAAAAAAAAAP/AMH/P///g///////////fwAMAAAAAAAAAAAAAAAP///////8AAAAAAAAAAP/gI/Pv///A//////////+T4AYAAAAAAAAAAAAAAAH///////4AAAAAAAAAAH/A3+Hn///g///////////78C4AAAAAAAAAAAAAAAD///////4AAAAAAAAAAH8//MHH///w///////////48D4AAAAAAAAAAAAAAAB///////4AAAAAAAAAAB//+AB4P//////////////A8/4AAAAAAAAAAAAAAAB///////wAAAAAAAAAAB//+AAgP//////////////g7/gAAAAAAAAAAAAAAAAf//////AAAAAAAAAAAH///AAAB//////////////gH8AAAAAAAAAAAAAAAAAP/////8AAAAAAAAAAAP///8PAD//////////////wHwAAAAAAAAAAAAAAAAAH/////4AAAAAAAAAAAP///+f/7//////////////wDAAAAAAAAAAAAAAAAAAH/////4AAAAAAAAAAAP/////////////////////wAAAAAAAAAAAAAAAAAAAD////i8AAAAAAAAAAAf/////////////////////4AAAAAAAAAAAAAAAAAAAB///gAcAAAAAAAAAAB//////////v///////////wAAAAAAAAAAAAAAAAAAAD//+AAcgAAAAAAAAAD//////////3///////////gAAAAAAAAAAAAAAAAAAAA7/+AAdwAAAAAAAAAH///////+//9///////////AAAAAAAAAAAAAAAAAAAAAf/+AANgAAAAAAAAAH///////+//8f//////////QAAAAAAAAAAAAAAAAAAAAc/+AABgAAAAAAAAAP///////+f//4Af///////+wAAAAAAAAAAAAAAAAAAAAGf+AAcgAAAAAAAAAf////////P//+Af///////8wAAAAAAAAAAAAIAAAAAAAGf+AB/gAAAAAAAAAf////////n///AH///////wwAAAAAAAAAAAAPAAAAAAAAP+B9H4AAAAAAAAA/////////3///AD///v//8AgAAAAAAAAAAAABgAAAAAAAP+B8B8AAAAAAAAAf////////n//+AD//8P/+YAAAAAAAAAAAAAABwAAAAAAAP/B4A/4AAAAAAAAf////////z//8AA//wH/88AAAAAAAAAAAAAAAgAAAAAAAD//4B3/gAAAAAAAf////////x//8AAf/AD/+4A4AAAAAAAAAAAAAAAAAAAAAB//wAwjgAAAAAAAf////////5//4AAf/AD/+AA4AAAAAAAAAAAAAAAAAAAAAAP/0AAAAAAAAAAAf////////4//gAAf+AD//gB4AAAAAAAAAAAAAAAAAAAAAADP/gAAAAAAAAAAf////////8/+AAAf4ADf/gBwAAAAAAAAAAAAAAAAAAAAAAAH/gAAAAAAAAAA///////////wAAAP4AAf/gA4AAAAAAAAAAAAAAAAAAAAAAAD/gAAAAAAAAAAf//////////gAAAP4AAP/wA8AAAAAAAAAAAAAAAAAAAAAAAAPgAoAAAAAAAAf/////////8MAAAPwAAP/wAzAAAAAAAAAAAAAAAAAAAAAAAAHgH8AAAAAAAAf/////////x8AAAHwAAMfwBfAAAAAAAAAAAAAAAAAAAAAAAADgP//AAAAAAAH//////////8AAADwAAMfADfAAAAAAAAAAAAAAAAAAAAAAAAD/f//AAAAAAAH//////////4AAAD4AAMOAGNgAAAAAAAAAAAAAAAAAAAAAAAA////gAAAAAAD//////////4AAAD8AAOEAEPgAAAAAAAAAAAAAAAAAAAAAAAAN///wAAAAAAB//////////wAAABcAAOAAAfgAAAAAAAAAAAAAAAAAAAAAAAAA///6AAAAAAA//////////wAAAAcAAHgAMPgAAAAAAAAAAAAAAAAAAAAAAAAA////wAAAAAAP/x///////gAAAAIABzgAfBAAAAAAAAAAAAAAAAAAAAAAAAAA////4AAAAAAPuB///////AAAAAAAB7wA+AAAAAAAAAAAAAAAAAAAAAAAAAAA////4AAAAAAAAAP/////+AAAAAAAA/wD8AAAAAAAAAAAAAAAAAAAAAAAAAAB////4AAAAAAAAAH/////+AAAAAAAAfwX+AQAAAAAAAAAAAAAAAAAAAAAAAAB////+AAAAAAAAAH/////4AAAAAAAAP4f8xYAAAAAAAAAAAAAAAAAAAAAAAAH////8AAAAAAAAAH/////wAAAAAAAAHw//+YAAAAAAAAAAAAAAAAAAAAAAAAH/////wAAAAAAAAP/////gAAAAAAAADwf98bwAAAAAAAAAAAAAAAAAAAAAAAH/////8AAAAAAAAP/////AAAAAAAAAD4f58D5gAAAAAAAAAAAAAAAAAAAAAAH//////4AAAAAAAH////+AAAAAAAAAD8P7wN78AwAAAAAAAAAAAAAAAAAAAAH//////8AAAAAAAB////+AAAAAAAAAA+H55+//gcAAAAAAAAAAAAAAAAAAAAP//////+AAAAAAAB////8AAAAAAAAAA8Ap8A3/wcAAAAAAAAAAAAAAAAAAAAH///////gAAAAAAB////4AAAAAAAAAAfABsAJ/zzAAAAAAAAAAAAAAAAAAAAP///////wAAAAAAA////8AAAAAAAAAAH+AAAI//hgAAAAAAAAAAAAAAAAAAAD///////wAAAAAAA////8AAAAAAAAAAD/gAAA/8A4AAAAAAAAAAAAAAAAAAAD///////gAAAAAAA////8AAAAAAAAAAAP37wB/OAGAAAAAAAAAAAAAAAAAAAB///////gAAAAAAA////8AAAAAAAAAAAAPnAAGHgHAAAAAAAAAAAAAAAAAAAB///////AAAAAAAAf///+AAAAAAAAAAAAAmAACHgBgAAAAAAAAAAAAAAAAAAA//////+AAAAAAAAf///+AAAAAAAAAAAAAAB+HAAAAAAAAAAAAAAAAAAAAAAA//////+AAAAAAAAf///+AwAAAAAAAAAAAAD+HAAAAAAAAAAAAAAAAAAAAAAAf/////8AAAAAAAA////+B4AAAAAAAAAAAA3+HAAAAAAAAAAAAAAAAAAAAAAAf/////8AAAAAAAA////+B4AAAAAAAAAAAB/8HwAADAAAAAAAAAAAAAAAAAAAP/////8AAAAAAAB////+H4AAAAAAAAAAAD//HwAADAA////////////////////////////////////////////////////////////AAAAAAAAAAAAAAAAAA/////4AAAAAAAB////4fwAAAAAAAAAAAP///4AAAAGAAAAAAAAAAAAAAAAAAf////4AAAAAAAB////gPwAAAAAAAAAAAf///4AAAAGAAAAAAAAAAAAAAAAAAf////4AAAAAAAA////APwAAAAAAAAAAB////+AAAAAAAAAAAAAAAAAAAAAAAf////wAAAAAAAAf//+AfgAAAAAAAAAAP////+AAMAAAAAAAAAAAAAAAAAAAAf////wAAAAAAAAf///AfAAAAAAAAAAA//////AAOAAAAAAAAAAAAAAAAAAAAf////gAAAAAAAAP///AfAAAAAAAAAAB//////gADAAAAAAAAAAAAAAAAAAAAf///8AAAAAAAAAP///AfAAAAAAAAAAB//////gAAAAAAAAAAAAAAAAAAAAAAf///wAAAAAAAAAP///AfAAAAAAAAAAB//////4AAAAAAAAAAAAAAAAAAAAAAf///AAAAAAAAAAP//8AOAAAAAAAAAAB//////4AAAAAAAAAAAAAAAAAAAAAAf///AAAAAAAAAAP//4AAAAAAAAAAAAB//////8AAAAAAAAAAAAAAAAAAAAAAf///AAAAAAAAAAH//4AAAAAAAAAAAAA//////8AAAAAAAAAAAAAAAAAAAAAA////AAAAAAAAAAD//4AAAAAAAAAAAAA//////8AAAAAAAAAAAAAAAAAAAAAA///+AAAAAAAAAAB//wAAAAAAAAAAAAAf/////8AAAAAAAAAAAAAAAAAAAAAA///8AAAAAAAAAAB//gAAAAAAAAAAAAA//////8AAAAAAAAAAAAAAAAAAAAAA///4AAAAAAAAAAA//gAAAAAAAAAAAAAf/////4AAAAAAAAAAAAAAAAAAAAAA///wAAAAAAAAAAB/+AAAAAAAAAAAAAAf/w///4AAAAAAAAAAAAAAAAAAAAAA///wAAAAAAAAAAA/8AAAAAAAAAAAAAAf+AP//wAAAAAAAAAAAAAAAAAAAAAA///gAAAAAAAAAAA8AAAAAAAAAAAAAAAfIAH//wAADAAAAAAAAAAAAAAAAAAB//4AAAAAAAAAAAAAAAAAAAAAAAAAAAAOAAD//gAABgAAAAAAAAAAAAAAAAAB//8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAf/gAABwAAAAAAAAAAAAAAAAAD//4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAf/AAAA+AAAAAAAAAAAAAAAAAD//4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP8AAAA+AAAAAAAAAAAAAAAAAD/8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIAAAB8AAAAAAAAAAAAAAAAAD/8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA+AAADYAAAAAAAAAAAAAAAAAH/sAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA+AAAH4AAAAAAAAAAAAAAAAAH/4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAeAAAHAAAAAAAAAAAAAAAAAAH/gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMAAA/AAAAAAAAAAAAAAAAAAH/gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA8AAAAAAAAAAAAAAAAAAH/gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD4AAAAAAAAAAAAAAAAAAP+AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADwAAAAAAAAAAAAAAAAAAP/gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/gAAAAAAAAAAAAAAAAAAAAAMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP+AAAAAAAAAAAAAAAAAAAAAAOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP8D4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAH8BgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD+AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB/gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA8AAAAAAAAAAAAAAAAAAB4AAAAAAA4BAAAEAAAAAAAAAAAAAAAAAAAAAAAAAD8AAAAAAAAAAAAAAAAAAP8AAAAGAD//8f///wAAAAAAAAAAAAAAAAAAAAAAADwAAAAAAAAAAAAAAAAAH//34AP//////////4AAAAAAAAAAAAAAAAAAAAAAAT4AAAAAAAAAAAAAAAGD////8A/////////////AAAAAAAAAAAAAAAAAAAAAA/8AAAAAAAAAAAQRwA//////8f/////////////8AAAAAAAAAAAAAAAAAAAAA/+AAAAAAAABAH//////////8f///////////////gAAAAAAAAAAAAAB9AAAP/+AAAAAAAA/////////////5////////////////8AAAAAAAAAAAAAD/AgAH/+AAAAAAAH//////////////////////////////8AAAAAAAAAD3wgD///////AAAAAAAf//////////////////////////////wAAAAAAAB/////H//////+AAAAAAAf//////////////////////////////AAAAAAAH/////////////wAAAAAAP//////////////////////////////4AAAAAGAf////////////8AAAAAAf///////////////////////////////wAAAAAH/////////////+AAAAQAP////////////////////////////////4AAAAD3/////////////8AAAD+A/////////////////////////////////+AAAAB4/////////////wADAP+A/////////////////////////////////wAAAAAAAP////////////h/h/+Af///////////////////////////////+AAAAAAB///////////////5AH9//////////////////////////////////AAAAAAAP////////////////////////////////////////////////////8AAACAAP/////////////////////////////////////////////////////wA///////////////////////////////////////////////////////////+AAA///gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';
  const bits = Uint8Array.from(atob(LAND), c => c.charCodeAt(0));
  const isLand = (lat, lon) => { const x = Math.floor(((lon + 540) % 360)), y = clamp(Math.floor(90 - lat), 0, 179), i = y * 360 + x; return (bits[i >> 3] >> (7 - (i & 7))) & 1; };
  const vec = (lat, lon) => { const a = lat * RAD, o = lon * RAD; return [Math.cos(a) * Math.sin(o), Math.sin(a), Math.cos(a) * Math.cos(o)]; };
  const STEP = innerWidth < 1000 ? 1.9 : 1.15;
  const dots = [];
  for (let lat = -84; lat <= 84; lat += STEP) {
    const n = Math.max(1, Math.round(360 * Math.cos(lat * RAD) / STEP));
    for (let k = 0; k < n; k++) { const lon = -180 + (k + .5) * 360 / n; if (isLand(lat, lon)) dots.push(vec(lat, lon)); }
  }
  const D = new Float32Array(dots.length * 3);
  const TIER = [0, 1, 2, 3].map(() => new Float32Array(dots.length * 3));
  dots.forEach((d, i) => D.set(d, i * 3));

  /* ───────── ServiceNow releases, in order. Each is named after a place, so each has a place on the globe ───────── */
  const REL = [
    ['Aspen', 39.19, -106.82], ['Berlin', 52.52, 13.4], ['Calgary', 51.05, -114.07], ['Dublin', 53.35, -6.26], ['Eureka', 40.8, -124.16], ['Fuji', 35.36, 138.73],
    ['Geneva', 46.2, 6.14], ['Helsinki', 60.17, 24.94], ['Istanbul', 41.01, 28.98], ['Jakarta', -6.21, 106.85], ['Kingston', 17.97, -76.79], ['London', 51.51, -.13],
    ['Madrid', 40.42, -3.7], ['New York', 40.71, -74.01], ['Orlando', 28.54, -81.38], ['Paris', 48.86, 2.35], ['Quebec', 46.81, -71.21], ['Rome', 41.9, 12.5],
    ['San Diego', 32.72, -117.16], ['Tokyo', 35.68, 139.69], ['Utah', 39.32, -111.09], ['Vancouver', 49.28, -123.12], ['Washington DC', 38.91, -77.04],
    ['Xanadu', 42.36, 116.18], ['Yokohama', 35.44, 139.64], ['Zurich', 47.37, 8.54], ['Australia', -25.3, 133.8],
  ].map(([name, lat, lon], i, all) => {
    const el = document.createElement('div');
    el.className = 'glabel' + (i >= all.length - 3 ? ' glabel--new' : '');
    el.innerHTML = `<b>${name}</b><i></i>`;
    labelRoot.appendChild(el);
    return { name, v: vec(lat, lon), el, on: false, until: 0, next: Math.random() * 4, shown: false };
  });
  // routes: each release hands over to the next
  const ARCS = [];
  for (let i = 0; i < REL.length - 1; i += 2) ARCS.push([REL[i].v, REL[i + 1].v, Math.random()]);
  const slerp = (a, b, t) => {
    const d = clamp(a[0] * b[0] + a[1] * b[1] + a[2] * b[2], -1, 1), w = Math.acos(d), s = Math.sin(w) || 1;
    const p = Math.sin((1 - t) * w) / s, q = Math.sin(t * w) / s;
    return [a[0] * p + b[0] * q, a[1] * p + b[1] * q, a[2] * p + b[2] * q];
  };

  const stars = Array.from({ length: 150 }, () => [Math.random(), Math.random(), Math.random() * 1.3 + .3, Math.random() * 6.28]);
  let W = 0, H = 0, DPR = 1, mobile = false, heroTop = 0, heroRun = 1;
  function measure() {
    W = canvas.clientWidth; H = canvas.clientHeight; mobile = innerWidth < 1000;
    DPR = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
    heroTop = hero.getBoundingClientRect().top + scrollY; heroRun = Math.max(1, hero.offsetHeight - innerHeight);
  }
  let mx = 0, my = 0, tx = 0, ty = 0;
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });

  let T = 0, last = performance.now(), qs = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    const qRaw = clamp((scrollY - heroTop) / heroRun);
    // while the globe fills the screen, the story's stage behind it is switched off: nobody can see it and it costs frames
    const covering = qRaw < .9;
    if (covering !== window.__globeOn) { window.__globeOn = covering; document.body.classList.toggle('on-globe', covering); }
    if (scrollY > heroTop + hero.offsetHeight) return;               // the hero has left the screen
    if (!REDUCE) T += dt;
    qs += (qRaw - qs) * (REDUCE ? 1 : 1 - Math.exp(-dt * 7));
    const q = qs, e = q * q * (3 - 2 * q);
    tx += (mx - tx) * .05; ty += (my - ty) * .05;

    // scroll turns the globe, grows it and lifts it toward the top of the screen
    const R = (mobile ? Math.max(H * .46, W * .72) : Math.max(H * .66, W * .4)) * (1 + e * .85);
    const cx = (mobile ? .62 : .705) * W + tx * 26, cy = lerp(mobile ? H * .4 : H * .56, -R * .34, e) + ty * 18;
    const rot = 1.66 - T * .035 - q * 2.1 + tx * .25, tilt = .36 + ty * .12 - e * .1;
    const cr = Math.cos(rot), sr = Math.sin(rot), ct = Math.cos(tilt), st = Math.sin(tilt);
    const P = v => { const x = v[0] * cr + v[2] * sr, z0 = v[2] * cr - v[0] * sr, y = v[1] * ct - z0 * st, z = v[1] * st + z0 * ct; return [cx + x * R, cy - y * R, z]; };

    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, W, H);

    // stars
    for (const s of stars) { ctx.globalAlpha = (.25 + .5 * Math.abs(Math.sin(T * .6 + s[3]))) * (1 - e); ctx.fillStyle = '#cfe9ff'; ctx.fillRect(s[0] * W, s[1] * H, s[2], s[2]); }
    ctx.globalAlpha = 1;

    // atmosphere outside the limb: green-teal over the top-left, blue underneath
    let g = ctx.createRadialGradient(cx - R * .05, cy - R * .05, R * .96, cx - R * .05, cy - R * .05, R * 1.22);
    g.addColorStop(0, 'rgba(76,218,132,.55)'); g.addColorStop(.25, 'rgba(72,209,204,.2)'); g.addColorStop(1, 'rgba(72,209,204,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R * 1.3, 0, 7); ctx.fill();
    g = ctx.createRadialGradient(cx, cy + R * .1, R * .95, cx, cy + R * .1, R * 1.34);
    g.addColorStop(0, 'rgba(47,155,255,.85)'); g.addColorStop(.3, 'rgba(47,120,255,.3)'); g.addColorStop(1, 'rgba(47,120,255,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy + R * .1, R * 1.36, 0, 7); ctx.fill();

    // the body
    g = ctx.createRadialGradient(cx - R * .3, cy - R * .3, R * .1, cx, cy, R);
    g.addColorStop(0, '#04202d'); g.addColorStop(.6, '#020d14'); g.addColorStop(1, '#000306');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.clip();
    g = ctx.createRadialGradient(cx, cy - R * .2, R * .9, cx, cy - R * .2, R * 1.2);          // blue light pooled along the lower limb
    g.addColorStop(0, 'rgba(47,155,255,0)'); g.addColorStop(1, 'rgba(47,155,255,.75)');
    ctx.fillStyle = g; ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
    g = ctx.createRadialGradient(cx + R * .16, cy + R * .16, R * .95, cx + R * .16, cy + R * .16, R * 1.17); // green light along the upper-left limb
    g.addColorStop(0, 'rgba(76,218,132,0)'); g.addColorStop(1, 'rgba(126,240,176,.6)');
    ctx.fillStyle = g; ctx.fillRect(cx - R, cy - R, R * 2, R * 2);

    // land, as dots
    ctx.fillStyle = '#e8fbff';
    const base = mobile ? 1.5 : 1.9, grow = Math.max(.8, R / 620);
    // four brightness tiers: sort the visible dots into them, then paint each tier with one alpha
    let n0 = 0, n1 = 0, n2 = 0, n3 = 0;
    for (let i = 0; i < D.length; i += 3) {
      const x0 = D[i], y0 = D[i + 1], z0 = D[i + 2];
      const x = x0 * cr + z0 * sr, zz = z0 * cr - x0 * sr, z = y0 * st + zz * ct;
      if (z < .03) continue;
      const y = y0 * ct - zz * st, s = base * grow * (.55 + .65 * z), px = cx + x * R - s / 2, py = cy - y * R - s / 2;
      if (px < -4 || py < -4 || px > W + 4 || py > H + 4) continue;              // most of the sphere is off screen
      const k = Math.min(3, (z * 4) | 0), buf = TIER[k];
      let o = k === 0 ? n0 : k === 1 ? n1 : k === 2 ? n2 : n3;
      buf[o] = px; buf[o + 1] = py; buf[o + 2] = s;
      if (k === 0) n0 += 3; else if (k === 1) n1 += 3; else if (k === 2) n2 += 3; else n3 += 3;
    }
    const counts = [n0, n1, n2, n3], alphas = [.3, .52, .76, 1];
    for (let k = 0; k < 4; k++) { ctx.globalAlpha = alphas[k]; const buf = TIER[k]; for (let o = 0; o < counts[k]; o += 3) ctx.fillRect(buf[o], buf[o + 1], buf[o + 2], buf[o + 2]); }
    ctx.globalAlpha = 1;
    ctx.restore();

    // a bright line on the limb
    ctx.lineWidth = Math.max(2, R * .005);
    const rim = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
    rim.addColorStop(0, 'rgba(180,247,216,.95)'); rim.addColorStop(.45, 'rgba(72,209,204,.25)'); rim.addColorStop(1, 'rgba(47,155,255,.9)');
    ctx.strokeStyle = rim; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke();

    // routes: arcs that lift off the surface, with a light running along each
    ctx.lineCap = 'round';
    for (const a of ARCS) {
      const head = (T * .09 + a[2]) % 1;
      let prev = null;
      for (let k = 0; k <= 40; k++) {
        const t = k / 40, lift = 1 + .22 * Math.sin(Math.PI * t), v = slerp(a[0], a[1], t), p = P([v[0] * lift, v[1] * lift, v[2] * lift]);
        const behind = p[2] < 0 && Math.hypot(p[0] - cx, p[1] - cy) < R;
        if (prev && !behind && !prev.b) {
          const near = 1 - clamp(Math.abs(t - head) * 5);
          ctx.strokeStyle = `rgba(${near > 0 ? '180,247,216' : '76,218,132'},${(.5 + .5 * near) * (p[2] > 0 ? 1 : .5)})`;
          ctx.lineWidth = 1.5 + 2 * near;
          ctx.beginPath(); ctx.moveTo(prev.p[0], prev.p[1]); ctx.lineTo(p[0], p[1]); ctx.stroke();
        }
        prev = { p, b: behind };
      }
    }

    // labels: only those facing us can show, and only a few at a time, chosen at random
    let showing = 0;
    for (const r of REL) if (r.on) showing++;
    for (const r of REL) {
      const p = P(r.v), front = p[2] > .22 && p[0] > (mobile ? 16 : W * .36) && p[0] < W - (mobile ? 90 : 120) && p[1] > 76 && p[1] < (mobile ? H * .3 : H - 150);   // keep labels clear of the headline
      if (r.on && (T > r.until || !front)) { r.on = false; r.next = T + 1.5 + Math.random() * 5; showing--; }
      else if (!r.on && front && T > r.next && showing < (mobile ? 5 : 9)) { r.on = true; r.until = T + 3.5 + Math.random() * 4; showing++; }
      const vis = r.on && e < .8;
      if (vis !== r.shown) { r.el.classList.toggle('is-on', vis); r.shown = vis; }
      if (front || r.shown) r.el.style.transform = `translate3d(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px,0)`;
      // the place itself is always marked when it faces us
      if (p[2] > .05) { ctx.globalAlpha = .35 + .65 * p[2]; ctx.fillStyle = r.on ? '#b4f7d8' : '#4cda84'; ctx.beginPath(); ctx.arc(p[0], p[1], r.on ? 3.2 : 1.8, 0, 7); ctx.fill(); }
    }
    ctx.globalAlpha = 1;

    // the horizon: as the globe rises, its lower glow floods the screen and hands over to the story
    if (glow) glow.style.opacity = clamp((e - .45) / .5).toFixed(3);
    hero.style.setProperty('--gq', e.toFixed(3));
  }

  measure();
  addEventListener('resize', measure); addEventListener('load', measure);
  if ('ResizeObserver' in window) new ResizeObserver(measure).observe(document.body);
  requestAnimationFrame(frame);
})();
