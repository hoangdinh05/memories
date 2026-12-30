// Mặt bàn quanh cuốn sổ: đồ vật, bóng lá, hạt sáng bay, chiều sâu theo chuột, âm thanh.
window.CANH = (() => {
  "use strict";
  const SO = window.SO || {}, $ = (id) => document.getElementById(id);
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let W = 420, SW = 1280, SH = 800;

  // ---------------------------------------------------------------- đồ vật. Toạ độ theo u, gốc ở gáy sổ
  // tên: [bề ngang, [x, y, xoay] khi đóng, [x, y, xoay] khi mở]
  const NGANG = {
    thuong: [198, [152, 14, -65], [111, 13, -65]], canhhoa: [72, [186, 64, 172], [152, 62, 172]], tra: [80, [-64, -46, -4], [-146, -46, -4]],
    but: [122, [-58, 52, -47], [-129, 34, -69]], bonghoa: [15, [-14, -76, 10], [-153, -2, 10]],
  };
  const DOC = {
    thuong: [205, [8, 95, -9], [8, 95, -9]], canhhoa: [62, [4, -108, 0], [-62, -106, 0]], tra: [66, [82, -106, 0], [58, -108, 0]],
    but: [104, [50, 98, 3], [-54, 86, -5]], bonghoa: [13, [96, 100, 0], [-98, 99, 30]],
  };
  // cành và hoa rơi rải thêm cho đỡ trống, nằm dưới các đồ vật khác. Tên: [hình, lật gương, khi màn ngang, khi màn dọc]
  const HOA = {
    canhtren1: ["canhhoa2", 0, [104, [-66, -84, -7], [-126, -89, -4]], [84, [-6, -122, 0], [6, -118, 6]]],
    canhtren2: ["canhhoa2", 1, [100, [158, -87, -4], [124, -91, -5]]],
    canhtren3: ["canhhoa2", 0, [72, [58, -101, 9], [-24, -97, 7]]],
    canhduoi: ["canhhoa", 0, [54, [-9, 86, 8], [-54, 98, 14]]],
    hoa1: ["bonghoa", 0, [13, [-88, 4, 50], [-111, -28, 50]], [11, [2, 88, 40], [92, 84, 40]]],
    hoa2: ["bonghoa", 0, [9, [-75, 14, 150], [-158, 22, 150]], [8, [27, -94, 100], [-6, -82, 100]]],
    hoa3: ["bonghoa", 0, [11, [-20, -4, 200], [-112, 82, 200]]],
    hoa4: ["bonghoa", 0, [12, [118, -34, 80], [150, -52, 80]]],
    hoa5: ["bonghoa", 0, [9, [128, 44, 250], [113, 62, 250]]],
    hoa6: ["bonghoa", 0, [10, [205, 8, 20], [158, 12, 20]]],
  };
  const props = {}, hinh = {}, guong = {};
  const files = [];
  for (const k in HOA) { const [f, g, a, b] = HOA[k]; hinh[k] = f; guong[k] = g; NGANG[k] = a; if (b) DOC[k] = b; }
  for (const k of [...Object.keys(HOA), ...Object.keys(NGANG).filter((k) => !HOA[k])]) {
    const e = document.createElement("img"); e.src = `hinh/tien/ban/${hinh[k] || k}.webp`; e.alt = ""; e.draggable = false; e.className = "vat"; props[k] = e; $("props").append(e); files.push(e);
  }
  function doVat(open, single) {
    const T = single ? DOC : NGANG;
    for (const k in props) { props[k].hidden = !T[k]; if (!T[k]) continue; const [w, a, b] = T[k], [x, y, r] = open ? b : a; props[k].style.width = w * W / 100 + "px"; props[k].style.transform = `translate(-50%, -50%) translate(${x * W / 100}px, ${y * W / 100}px) rotate(${r}deg)${guong[k] ? " scaleX(-1)" : ""}`; }
  }

  // ---------------------------------------------------------------- hạt bay: linh khí, đom đóm, cánh đào
  const cv = $("fx"), cx = cv.getContext("2d"); let mood = "", bits = [], dpr = 1, nhip = 0;
  const cham = () => document.body.classList.contains("cham");      // điện thoại: ít hạt hơn, vẽ 30 hình mỗi giây cho mát máy
  const rnd = (a, b) => a + Math.random() * (b - a);
  const KIEU = {
    "": { n: 26, c: ["125,255,217", "191,243,226", "255,227,163"], r: [.8, 2.3], v: [-5, 5, -16, -4], a: .7, blink: 1 },
    sonmon: { n: 24, c: ["255,196,210", "255,224,230", "255,159,181"], r: [4, 8], v: [10, 34, 16, 36], a: .95, petal: 1 },
    kiemdao: { n: 40, c: ["125,255,217", "169,255,230", "255,224,138"], r: [1.4, 3], v: [6, 34, -22, -4], a: .95, blink: 1 },
    linhthu: { n: 28, c: ["255,196,210", "255,224,230", "255,159,181"], r: [4, 9], v: [10, 34, 18, 40], a: .95, petal: 1 },
    vanhai: { n: 22, c: ["240,255,248", "191,243,226"], r: [3, 12], v: [8, 26, -6, 2], a: .3, soft: 1 },
    pho: { n: 26, c: ["255,214,120", "255,240,200"], r: [2, 9], v: [-6, 6, -22, -8], a: .34, soft: 1 },
    trai: { n: 34, c: ["255,240,150", "255,214,110"], r: [1.6, 3.2], v: [-14, 14, -12, 10], a: .95, blink: 1 },
    meo: { n: 24, c: ["255,190,205", "255,225,228", "250,140,170"], r: [4, 8], v: [10, 34, 18, 40], a: .95, petal: 1 },
    nui: { n: 20, c: ["255,250,236", "255,226,150"], r: [4, 8], v: [16, 42, 10, 28], a: .95, petal: 1 },
    phong: { n: 20, c: ["125,255,217"], r: [1, 3], v: [-6, 6, -12, 2], a: .7 },
  };
  function make(k, any) {
    const K = KIEU[k]; return { k, x: rnd(-.05, 1.05) * SW, y: any ? rnd(0, 1) * SH : K.v[3] < 5 ? SH + 12 : -14, r: rnd(...K.r), vx: rnd(K.v[0], K.v[1]), vy: rnd(K.v[2], K.v[3]), c: K.c[Math.random() * K.c.length | 0], p: rnd(0, 6.3), s: rnd(.6, 1.6), life: 0, die: 0 };
  }
  function khongKhi(k) { if (!KIEU[k]) k = ""; if (k === mood && bits.length) return; mood = k; bits.forEach((b) => (b.die = b.die || .001)); const K = KIEU[k]; for (let i = 0; i < (cham() ? K.n * .5 : K.n); i++) bits.push(make(k, true)); }
  function draw(dt, t) {
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, SW, SH);
    bits = bits.filter((b) => {
      const K = KIEU[b.k]; b.life += dt; if (b.die) b.die += dt; if (b.die > 1) return false;
      b.x += (b.vx + Math.sin(t * b.s + b.p) * 12) * dt; b.y += (b.vy + Math.cos(t * b.s * .8 + b.p) * 8) * dt;
      if (b.y > SH + 20 || b.y < -20 || b.x > SW + 30 || b.x < -30) { if (b.die) return false; Object.assign(b, make(b.k)); }
      let a = K.a * Math.min(1, b.life * 1.4) * (b.die ? 1 - b.die : 1); if (K.blink) a *= .25 + .75 * Math.pow(.5 + .5 * Math.sin(t * 1.7 * b.s + b.p), 2);
      if (K.petal) { const q = t * b.s + b.p; cx.save(); cx.translate(b.x, b.y); cx.rotate(q); cx.scale(1, .35 + .65 * Math.abs(Math.sin(q * 1.3))); cx.fillStyle = `rgba(${b.c},${a})`; cx.beginPath(); cx.moveTo(-b.r, 0); cx.quadraticCurveTo(0, -b.r * .9, b.r, 0); cx.quadraticCurveTo(0, b.r * .9, -b.r, 0); cx.fill(); cx.restore(); return true; }
      const R = b.r * (K.blink ? 6 : K.soft ? 1.5 : 2.2), gr = cx.createRadialGradient(b.x, b.y, 0, b.x, b.y, R);
      gr.addColorStop(0, `rgba(${b.c},${a})`); gr.addColorStop(K.soft ? .7 : .28, `rgba(${b.c},${a * (K.soft ? .7 : .3)})`); gr.addColorStop(1, `rgba(${b.c},0)`);
      cx.fillStyle = gr; cx.beginPath(); cx.arc(b.x, b.y, R, 0, 6.3); cx.fill(); return true;
    });
  }

  // ---------------------------------------------------------------- chiều sâu: các lớp giấy, đồ vật và nhũ vàng nghiêng theo chuột
  let tre = 0, dem = 0;
  let layers = [], foil = [], mx = 0, my = 0, tx = 0, ty = 0, lastMove = -9, t0 = 0;
  const lop = (a, b) => { layers = a; foil = b; };
  addEventListener("pointermove", (e) => { if (e.pointerType === "touch") return; tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; lastMove = performance.now() / 1000; }, { passive: true });
  addEventListener("deviceorientation", (e) => { if (e.gamma == null) return; tx = Math.max(-1, Math.min(1, e.gamma / 28)); ty = Math.max(-1, Math.min(1, (e.beta - 45) / 30)); lastMove = performance.now() / 1000; });
  function tick(ms) {
    if (cham() && nhip++ % 2) return void requestAnimationFrame(tick);
    const t = ms / 1000, that = t - t0, dt = Math.min(.05, that); t0 = t;
    if (!document.hidden && that < .5 && dem++ > 90) { tre += (that - tre) * .02; if (tre > (cham() ? .075 : .042) && !document.body.classList.contains("nhe")) { document.body.classList.add("nhe"); bits = []; } }   // máy yếu: tự tắt bớt hiệu ứng
    if (t - lastMove > 2.5) { tx = Math.sin(t * .42) * .75; ty = Math.sin(t * .31 + 1) * .5; }     // để yên thì tự đung đưa nhẹ
    const k = 1 - Math.exp(-dt * 3.2); mx += (tx - mx) * k; my += (ty - my) * k;
    const u = W / 100;
    for (const l of layers) { const i = +l.style.getPropertyValue("--i"); l.style.translate = `${(-mx * (i - 1) * .30 * u).toFixed(2)}px ${(-my * (i - 1) * .16 * u).toFixed(2)}px`; }
    for (const f of foil) if (f.isConnected) f.style.setProperty("--g", (50 + mx * 38 + Math.sin(t * .6) * 6).toFixed(1) + "%");
    $("props").style.translate = `${(-mx * .5 * u).toFixed(2)}px ${(-my * .35 * u).toFixed(2)}px`;
    $("la1").style.translate = `${(-mx * 5 * u).toFixed(1)}px ${(-my * 3 * u).toFixed(1)}px`; $("la2").style.translate = `${(-mx * 4 * u).toFixed(1)}px ${(-my * 2.5 * u).toFixed(1)}px`;
    if (!document.body.classList.contains("nhe")) draw(dt, t); else if (bits.length) { bits = []; cx.clearRect(0, 0, cv.width, cv.height); }
    requestAnimationFrame(tick);
  }
  function co(sw, sh, w) { SW = sw; SH = sh; W = w; dpr = Math.min(cham() ? 1 : 1.5, devicePixelRatio || 1); cv.width = Math.round(sw * dpr); cv.height = Math.round(sh * dpr); if (!bits.length) khongKhi(""); }
  if (SO.bongLa === false) $("bong").hidden = true;

  // ---------------------------------------------------------------- âm thanh tạo bằng code, không cần file
  const on = SO.tieng !== false; let ac = null, master = null, noise = null;
  function audio() {
    if (!ac) {
      ac = new AudioContext(); master = ac.createGain(); master.gain.value = .9; master.connect(ac.destination);
      noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noise.getChannelData(0); let g = 1; for (let i = 0; i < d.length; i++) { if (i % 70 === 0) g = .3 + Math.random() * .7; d[i] = (Math.random() * 2 - 1) * g; }
    }
    ac.resume(); return ac;
  }
  function hiss(t, len, f0, f1, vol, q = .8, type = "bandpass") {
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), v = ac.createGain(); s.buffer = noise; s.loop = true; f.type = type; f.Q.value = q;
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + len); v.gain.setValueAtTime(.0001, t); v.gain.exponentialRampToValueAtTime(vol, t + len * .3); v.gain.exponentialRampToValueAtTime(.0001, t + len);
    s.connect(f).connect(v).connect(master); s.start(t, Math.random()); s.stop(t + len + .05);
  }
  function thud(t, f0, f1, len, vol) { const o = ac.createOscillator(), v = ac.createGain(); o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len); v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(v).connect(master); o.start(t); o.stop(t + len + .02); }
  function tieng(k, ms = 1000) {
    if (!on || (navigator.userActivation && !navigator.userActivation.hasBeenActive)) return;
    try {
      audio(); const t = ac.currentTime + .01, s = ms / 1000;
      if (k === "lat") { hiss(t, Math.min(.5, s * .42), 1500, 4600, .11); hiss(t + s * .42, Math.min(.42, s * .34), 3600, 1300, .09); }
      else if (k === "bia") { hiss(t, .5, 420, 900, .10); hiss(t + s * .78, .16, 700, 260, .16); thud(t + s * .8, 120, 52, .2, .34); }
      else if (k === "roi") { hiss(t, .09, 2200, 700, .10); thud(t, 170, 80, .09, .13); }
      else if (k === "dan") hiss(t, .10, 5200, 2600, .07, 1.4);
      else if (k === "dap") { thud(t, 150, 60, .12, .24); hiss(t, .05, 1600, 500, .10); }
      else if (k === "tha") hiss(t, .14, 2800, 1400, .05);
    } catch { /* trình duyệt chưa cho phát tiếng */ }
  }
  const mo = () => { if (on) try { audio(); } catch { /* bỏ qua */ } };      // iPhone chỉ cho mở tiếng ngay trong cú chạm đầu tiên
  addEventListener("pointerup", mo, { once: true });

  const sanSang = () => Promise.race([Promise.all([...files.map((e) => e.decode().catch(() => {})), new Promise((r) => { const i = new Image(); i.onload = i.onerror = r; i.src = "hinh/tien/ban/ngoc.webp"; })]), new Promise((r) => setTimeout(r, 4000))]);
  const taiTruoc = () => {                             // nạp sẵn tranh và sticker để lật trang không khựng
    const fs = new Set(); for (const f of window.SO_MAT || []) for (const e of f.querySelectorAll(".art, .lop, .dep")) { const m = /url\("?([^")]+)/.exec(e.style.backgroundImage); if (m) fs.add(m[1]); }
    const q = [...fs], keep = (window.SO_ANH = []); const go = () => { const s = q.shift(); if (!s) return; const i = new Image(); keep.push(i); i.onload = i.onerror = go; i.src = s; }; go(); if (!cham()) { go(); go(); }
  };
  if (calm) requestAnimationFrame((t) => { t0 = t / 1000; }); else requestAnimationFrame(tick);
  return { doVat, khongKhi, lop, co, tieng, sanSang, taiTruoc };
})();
