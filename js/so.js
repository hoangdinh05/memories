// Cuốn sổ: đặt trên bàn, lật giấy (bấm hoặc kéo), dấu trang, tự lật.
(async () => {
  "use strict";
  const SO = window.SO || {}, $ = (id) => document.getElementById(id), root = document.documentElement;
  const stage = $("stage"), world = $("world"), book = $("book"), turner = $("turner");
  const CHAM = matchMedia("(pointer: coarse)").matches && Math.min(screen.width, screen.height) < 700 || Math.min(innerWidth, innerHeight) < 560;   // điện thoại
  document.body.classList.toggle("cham", CHAM);
  const DAI = CHAM ? 8 : 14;                                      // số dải của tờ giấy khi lật, nhiều hơn thì cong mượt hơn
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const wait = (ms) => new Promise((r) => setTimeout(r, calm ? Math.min(ms, 300) : ms));
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const smooth = (t) => t * t * (3 - 2 * t), inout = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2), out = (t) => 1 - Math.pow(1 - t, 3);
  const el = (cls) => { const e = document.createElement("div"); e.className = cls; return e; };

  document.title = SO.ten || "Sổ kỷ niệm";
  for (const [k, v] of [["--bia", SO.mauBia], ["--ruy", SO.mauRuyBang]]) if (v) root.style.setProperty(k, v);

  const { faces, muc } = await dungTrang(SO), canh = window.CANH;
  const last = (faces.length - 1) / 2;                 // số tờ đã lật khi tới trang cuối
  const band = faces[0].querySelector(".band");
  let W = 420, single = false, tall = false;
  let n = 0, side = "R", busy = false, run = 0;        // n: số tờ đã lật (0 = sổ đóng); side: trang đang nhìn khi màn hình dọc

  // ---------------------------------------------------------------- hiệu ứng khi mở trang
  const lively = SO.hieuUng !== false && !calm;
  const timers = new Map();
  const fresh = () => { if (lively) faces.forEach((f, i) => { settle(f); if (i > 1 && f.querySelector("[data-vao], .lop")) f.classList.add("cho"); }); };
  function settle(f) { f.classList.remove("cho", "vao"); (timers.get(f) || []).forEach(clearTimeout); timers.delete(f); }
  function enter(f) {
    if (!f || !f.classList.contains("cho")) return;
    f.classList.replace("cho", "vao");
    const list = []; let end = 1.6;
    for (const e of f.querySelectorAll("[data-vao]")) {
      const t = +e.dataset.t || 0, k = e.dataset.vao; end = Math.max(end, t + 1);
      if (["roi", "dan", "dap", "tha"].includes(k)) list.push(setTimeout(() => canh.tieng(k), t * 1000 + ({ roi: 330, dan: 140, dap: 170, tha: 260 })[k]));
    }
    for (const e of f.querySelectorAll(".ln")) end = Math.max(end, parseFloat(e.style.getPropertyValue("--t")) + 1.1);
    if (f.matches(".tranh")) end = 2.6;
    list.push(setTimeout(() => settle(f), end * 1000 + 200)); timers.set(f, list);
    f.vaoXong = end;
  }
  function arrive() {
    if (!n) return;
    const L = faces[2 * n - 1], R = faces[2 * n], spread = L.matches(".tranh") && R.matches(".tranh");
    if (spread || !single) { enter(L); if (spread) enter(R); else setTimeout(() => R.isConnected && !turner.childElementCount && enter(R), L.classList.contains("vao") ? 450 : 0); }
    else enter(side === "L" ? L : R);
    theme();
  }
  function theme() {
    const i = single && side === "L" ? 2 * n - 1 : 2 * n, f = n && faces[i], L = n && faces[2 * n - 1];
    const m = here(); canh.khongKhi(f && (f.matches(".tranh") || (L && L.matches(".tranh"))) && m ? m.canhMau : "");
  }

  // ---------------------------------------------------------------- dấu trang
  const share = 1 / Math.max(muc.length, 4);
  function tab(m, left, tag = "div") {                 // tờ đã lật sang trái thì dấu trang nằm đối xứng
    const t = document.createElement(tag), x = (m.no + .03) * share, w = share * .94;
    t.className = "tab"; t.dataset.tab = m.id;
    t.style.cssText = `--c:${m.mau};width:calc(var(--w) * ${w.toFixed(4)});left:calc(var(--w) * ${(left ? 1 - x - w : x).toFixed(4)})`;
    t.innerHTML = icon(m.icon);
    const s = document.createElement("span"); s.textContent = m.ten; if (m.ten.length > 9) s.style.setProperty("--co", Math.max(2.6, 34.5 / m.ten.length).toFixed(2)); t.append(s);
    return t;
  }
  function here() { const i = single && side === "L" ? 2 * n - 1 : 2 * n; return n ? muc.filter((m) => m.start <= i).pop() || muc[0] : null; }
  function tabs(l, r) {                                // l: số tờ nằm bên trái, r: tờ đầu tiên còn nằm bên phải
    const now = here();
    $("tabs").replaceChildren(...muc.filter((m) => m.leaf < l || m.leaf >= r).map((m) => {
      const left = m.leaf < l, t = tab(m, left, "button");
      t.type = "button"; t.setAttribute("aria-label", "Mở mục " + m.ten);
      if (left) t.style.left = `calc(${t.style.left} - var(--w))`;
      if (m === now) t.classList.add("now");
      return t;
    }));
  }
  function mark() {
    const now = here();
    document.querySelectorAll("#tabs .tab, #chips [data-tab]").forEach((t) => t.classList.toggle("now", !!now && t.dataset.tab === now.id));
    $("bPrev").disabled = n === 0; $("bNext").disabled = n === last && !(single && side === "L");
    $("bNext").querySelector("span").textContent = n ? "Trang sau" : "Mở sổ";
    cPrev.disabled = $("bPrev").disabled; cNext.disabled = $("bNext").disabled;
  }
  const nut = (ten, nhan, lam) => { const b = document.createElement("button"); b.type = "button"; b.className = "mui"; b.innerHTML = icon(ten); b.setAttribute("aria-label", nhan); b.onclick = () => lam(); return b; };
  const cPrev = nut("truoc", "Trang trước", () => prev()), cNext = nut("sau", "Trang sau", () => next());
  { const o = document.createElement("option"); o.value = ""; o.textContent = "Cả cuốn"; $("sPlay").append(o); }
  muc.forEach((m) => {
    const c = document.createElement("button"), o = document.createElement("option"), s = document.createElement("span");
    c.type = "button"; c.dataset.tab = m.id; c.style.setProperty("--c", m.mau); c.innerHTML = icon(m.icon); c.setAttribute("aria-label", "Mở mục " + m.ten);
    s.textContent = m.ten; c.append(s); c.onclick = () => open(m); $("chips").append(c);
    o.value = m.id; o.textContent = "Mục " + m.ten; $("sPlay").append(o);
  });
  $("chips").prepend(cPrev); $("chips").append(cNext);

  // ---------------------------------------------------------------- đặt sổ lên bàn
  function under(l, r) {
    book.classList.toggle("open", l > 0);
    $("edgeL").style.width = `calc(var(--u) * ${(l > 1 ? .5 + 1.3 * l / last : 0).toFixed(2)})`;
    $("edgeR").style.width = `calc(var(--u) * ${(r < last ? .5 + 1.3 * (1 - r / last) : 0).toFixed(2)})`;
    tabs(l, r);
  }
  function rest() {
    $("slotL").replaceChildren(...(n ? [faces[2 * n - 1]] : []));
    $("slotR").replaceChildren(...(n ? [faces[2 * n]] : []));
    $("coverSlot").replaceChildren(...(n ? [] : [faces[0]]));
    under(n, n); turner.replaceChildren();
    $("castL").style.opacity = $("castR").style.opacity = 0;
    mark(); canh.lop([...document.querySelectorAll(".slot .lop")], [...document.querySelectorAll(".nhu, .tenbia")]);
  }
  function look(ms = 1100, zoom = 1) {                 // máy quay: màn hình dọc nhìn từng trang, màn hình ngang nhìn cả hai
    const x = n === 0 ? 50 : !single ? 0 : side === "L" ? -50 : 50, y = zoom > 1 ? -8 : single ? -2 : -3.5;
    world.style.transitionDuration = (calm ? 0 : ms) + "ms";
    world.style.transform = `scale(${zoom}) translate(${(-x * W / 100).toFixed(1)}px, ${(-y * W / 100).toFixed(1)}px)`;
    canh.doVat(n > 0, single); mark();
  }
  function fit() {
    const vw = innerWidth, vh = innerHeight, sh = vh, sw = tall ? Math.min(vw, vh * 9 / 16) : vw;
    stage.style.width = Math.round(sw) + "px"; stage.style.height = sh + "px";
    single = sw < sh * .95;
    document.body.classList.toggle("single", single);
    const w = Math.min(sw * (single ? .855 : .415), sh * (single ? .66 : CHAM ? .8 : .715) / 1.38);
    W = Math.max(DAI * 10, Math.floor(w / DAI) * DAI);
    root.style.setProperty("--w", W + "px");
    if (!busy) rest();
    look(0); canh.co(sw, sh, W);
  }

  // ---------------------------------------------------------------- lật
  function makeTurner(a, b, count) {                   // lật tờ a tới b - 1 như một xấp: mặt trước 2a, mặt sau 2b - 1
    const mk = (cls, w) => { const s = el("side " + cls), sh = el("shade"); s.style.width = w + "px"; return [s, sh]; };
    turner.replaceChildren();
    if (a === 0) {                                     // bìa cứng, không cong
      const st = el("strip"), [f, fs] = mk("rigid", W), [k, bs] = mk("back rigid", W), board = el("board left");
      st.style.width = W + "px";
      f.append(faces[0].cloneNode(true), fs); k.append(board, faces[1].cloneNode(true), bs);
      st.append(f, k); turner.append(st);
      return [{ st, fs, bs }];
    }
    const w = W / count, own = muc.filter((m) => m.leaf >= a && m.leaf < b), list = [];
    [faces[2 * a], faces[2 * b - 1]].forEach((f) => f.classList.contains("vao") && settle(f));
    const paper = (face, left, x) => { const g = el("sheet"); g.style.left = x + "px"; g.append(...own.map((m) => tab(m, left)), face.cloneNode(true)); return g; };
    let parent = turner;
    for (let i = 0; i < count; i++) {
      const st = el("strip"), over = i < count - 1 ? .7 : 0;   // chờm nhẹ để không hở khe
      const [f, fs] = mk("front", w + over), [k, bs] = mk("back", w + over);
      st.style.width = w + "px"; st.style.left = (i ? w : 0) + "px";
      f.append(paper(faces[2 * a], false, -i * w), fs);
      k.append(paper(faces[2 * b - 1], true, -(W - (i + 1) * w - over)), bs);
      st.append(f, k); parent.append(st); parent = st;
      list.push({ st, fs, bs });
    }
    return list;
  }
  // ánh sáng từ trên bên trái: giấy vừa nhấc lên thì sáng hơn, dựng đứng thì tối dần
  const lit = (a, back) => {
    const t = Math.sin(a), c = Math.cos(a);
    const v = back ? -.40 * Math.pow(t, 1.2) + .05 * t * -c : a < 1.2 ? .20 * Math.sin(2.4 * a) - .10 * a : -.16 - .22 * (a - 1.2);
    return v >= 0 ? `rgba(255,250,235,${v.toFixed(3)})` : `rgba(38,22,14,${(-v).toFixed(3)})`;
  };
  function pose(list, p) {
    const N = list.length, lag = N > 1 ? .55 : 0, ang = (i) => Math.PI * smooth(clamp(p * (1 + lag) - lag * i / Math.max(1, N)));
    let prev = 0, x = 0, z = 0;
    list.forEach(({ st, fs, bs }, i) => {
      const a = ang(i), b = ang(i + 1), d = (a - prev) * 180 / Math.PI;
      st.style.transform = `rotateY(${(-d).toFixed(3)}deg)`;
      fs.style.background = `linear-gradient(90deg, ${lit(a, 0)}, ${lit(N > 1 ? b : a, 0)})`;
      bs.style.background = `linear-gradient(270deg, ${lit(a, 1)}, ${lit(N > 1 ? b : a, 1)})`;
      x += Math.cos(a) / N; z += Math.sin(a) / N; prev = a;
    });
    const R = $("castR").style, L = $("castL").style;  // bóng tờ giấy đổ sang phải, xa dần khi giấy lên cao
    R.opacity = clamp(z * 1.5) * .62; R.transform = `scaleX(${clamp(Math.max(x, 0) + z * .62, .02, 1).toFixed(3)})`;
    L.opacity = N > 1 || n > 1 ? clamp(z * 1.4) * (x < 0 ? .5 : 0) : 0; L.transform = `scaleX(${clamp(-x + .1, .02, 1).toFixed(3)})`;
  }
  function begin(to) {                                 // chuẩn bị lật n -> to; bìa luôn lật riêng
    to = clamp(to, 0, last);
    if (busy || to === n) return null;
    const fwd = to > n, a = Math.min(n, to), b = a === 0 ? 1 : Math.max(n, to);
    if (a === 0) { if (!fwd && n > 1) return null; to = fwd ? 1 : 0; }
    busy = true; document.body.classList.add("lat");
    const F = { to, fwd, a, b, list: makeTurner(a, b, b - a > 1 || document.body.classList.contains("nhe") ? 7 : DAI), early: false };
    if (a === 0) { band.classList.toggle("off", true); F.list[0].st.querySelector(".band").classList.add("off"); }
    pose(F.list, fwd ? 0 : 1);
    $("coverSlot").replaceChildren();
    $("slotL").replaceChildren(...(a ? [faces[2 * a - 1]] : []));
    $("slotR").replaceChildren(faces[2 * b]);
    canh.lop([...document.querySelectorAll(".slot .lop")], [...document.querySelectorAll(".nhu, .tenbia")]);
    under(a, b);
    return F;
  }
  const animate = (from, to, ms, f, curve) => new Promise((done) => {
    const t0 = performance.now(), step = (t) => { const q = clamp((t - t0) / Math.max(1, ms)); f(from + (to - from) * curve(q), q); q < 1 ? requestAnimationFrame(step) : done(); };
    requestAnimationFrame(step);
  });
  function finish(F, ok) {
    if (ok) n = F.to;
    if (n === 0) { band.classList.add("off"); requestAnimationFrame(() => requestAnimationFrame(() => band.classList.remove("off"))); }
    busy = false; document.body.classList.remove("lat"); rest(); look(700); arrive();
  }
  async function flipTo(to, ms) {
    const F = begin(to); if (!F) return false;
    const time = calm ? 1 : ms || (F.a === 0 ? 1650 : 1250), was = n;
    n = F.to; side = F.fwd && n > 1 && F.b - F.a === 1 ? "L" : "R"; look(Math.max(700, time * .95)); n = was;
    canh.tieng(F.a === 0 ? "bia" : "lat", time);
    if (F.a === 0 && F.fwd) await wait(260);
    await animate(F.fwd ? 0 : 1, F.fwd ? 1 : 0, time, (p, q) => {
      pose(F.list, p);
      if (!F.early && q > .62 && F.fwd && F.b - F.a === 1 && !single) { F.early = true; const r = faces[2 * F.b]; if (!r.matches(".tranh")) enter(r); }
    }, F.a === 0 || F.b - F.a > 1 ? inout : (t) => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
    finish(F, true); return true;
  }
  async function go(to, alive = () => true) {          // tới một tờ bất kỳ: xa thì lật thành vài xấp cho nhanh
    if (busy) return;
    if (n === 0 && to > 0) await flipTo(1);
    const goal = Math.max(1, to), steps = Math.min(4, Math.abs(goal - n)), from = n;
    for (let i = 1; i <= steps && alive(); i++) await flipTo(Math.round(from + (goal - from) * i / steps), steps > 1 ? 480 : 1100);
    if (to === 0 && alive()) await flipTo(0, 1400);
  }
  async function open(m, alive) {
    if (busy) return;
    if (n === 1 && m.leaf === 1) { side = "R"; look(); return; }
    await go(m.leaf, alive); side = m.doi ? "L" : "R"; look(); arrive();
  }
  async function next() {
    if (busy) return false;
    if (single && n > 1 && side === "L" && n <= last) { if (n === last) return false; side = "R"; look(950); await wait(620); arrive(); await wait(330); return true; }
    return flipTo(n + 1);
  }
  async function prev() {
    if (busy) return false;
    if (single && n > 1 && side === "R") { side = "L"; look(950); arrive(); return true; }
    return flipTo(n - 1);
  }

  // ---------------------------------------------------------------- tự lật
  const seen = () => (n === 0 ? [] : single ? [faces[side === "L" ? 2 * n - 1 : 2 * n]] : [faces[2 * n - 1], faces[2 * n]]);
  function dwell() {                                   // trang nhiều chữ dừng lâu hơn, trang đệm lướt nhanh
    const s = seen(); if (s.every((f) => f.matches(".dem, .lot"))) return 700;
    if (single && side === "R" && s[0].matches(".tranh")) return 1700;
    const show = Math.max(...s.map((f) => (f.classList.contains("vao") ? (f.vaoXong || 0) * .8 : 0)));
    return Math.max((SO.giayMoiTrang || 3) * 1000, show * 1000 + 700 + s.reduce((k, f) => k + f.textContent.length, 0) * 22);
  }
  async function play(id) {
    if (busy || playing()) return;
    const me = ++run, on = () => me === run, m = muc.find((x) => x.id === id), end = m ? m.end : faces.length - 2;
    document.body.classList.add("playing"); canh.batNhac(true);
    n = 0; side = "R"; band.classList.remove("off"); fresh(); rest(); look(0, 1.75);
    await wait(500); look(2600); await wait(2900);
    if (on()) await (m && m.leaf > 1 ? open(m, on) : next());
    if (on()) await wait(dwell());
    while (on() && (single && side === "L" ? 2 * n - 1 : 2 * n) < end && await next()) if (on()) await wait(dwell());
    if (on()) await go(0, on);                         // gấp sổ lại
    if (on()) await wait(1800);
    if (on()) stop();
  }
  function stop() { run++; document.body.classList.remove("playing"); canh.batNhac(false); }
  const playing = () => document.body.classList.contains("playing");

  // ---------------------------------------------------------------- tay và chuột
  const zoom = $("zoom"); let g = null;
  stage.addEventListener("pointerdown", (e) => { if (playing() && CHAM) return void stop(); if (e.button || playing() || zoom.open) return; g = { x: e.clientX, y: e.clientY, t: e.timeStamp, id: e.pointerId, target: e.target, vx: 0, lx: e.clientX, lt: e.timeStamp }; });
  stage.addEventListener("pointermove", (e) => {
    if (!g || g.id !== e.pointerId) return;
    const dx = e.clientX - g.x, dt = e.timeStamp - g.lt; if (dt > 8) { g.vx = .6 * (e.clientX - g.lx) / dt + .4 * g.vx; g.lx = e.clientX; g.lt = e.timeStamp; }
    if (!g.F && !g.swipe && Math.abs(dx) > 9 && Math.abs(dx) > Math.abs(e.clientY - g.y)) {
      const fwd = dx < 0, pan = single && n > 1 && (fwd ? side === "L" : side === "R");
      try { stage.setPointerCapture(e.pointerId); } catch { /* bỏ qua */ }
      if (pan || busy) { g.swipe = true; return; }
      g.F = begin(n + (fwd ? 1 : -1)); if (!g.F) { g.swipe = true; return; }
      g.span = g.F.a === 0 ? W * 1.5 : single ? W * 1.15 : W * 1.8; document.body.classList.add("keo");
    }
    if (g.F) { g.q = clamp((g.F.fwd ? -dx : dx) / g.span); pose(g.F.list, g.F.fwd ? g.q : 1 - g.q); }
  });
  async function release(e, cancel) {
    const s = g; if (!s) return; g = null; document.body.classList.remove("keo");
    if (s.F) {
      const v = s.F.fwd ? -s.vx : s.vx, ok = !cancel && (s.q > .38 && v > -.2 || v > .45 && s.q > .05), F = s.F, p = F.fwd ? s.q : 1 - s.q, goal = ok === F.fwd ? 1 : 0;
      if (ok) { canh.tieng(F.a === 0 ? "bia" : "lat", 800); const was = n; n = F.to; side = F.fwd && n > 1 ? "L" : "R"; look(800); n = was; }
      await animate(p, goal, 260 + 620 * Math.abs(goal - p), (x) => pose(F.list, x), out);
      finish(F, ok); return;
    }
    if (cancel) return;
    const dx = e.clientX - s.x;
    if (s.swipe) return void (Math.abs(dx) > 34 && (dx < 0 ? next() : prev()));
    if (busy) return;
    const t = s.target.closest?.("[data-tab]"); if (t) return void open(muc.find((m) => m.id === t.dataset.tab));
    const ph = n && s.target.closest?.("[data-zoom]"); if (ph) return enlarge(ph);
    const r = stage.getBoundingClientRect(); n && e.clientX < r.left + r.width / 2 ? prev() : next();
  }
  stage.addEventListener("pointerup", (e) => release(e, false));
  stage.addEventListener("pointercancel", (e) => release(e, true));
  stage.addEventListener("dragstart", (e) => e.preventDefault());
  $("tabs").addEventListener("keydown", (e) => { const t = e.target.closest("[data-tab]"); if (t && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); e.stopPropagation(); open(muc.find((m) => m.id === t.dataset.tab)); } });
  function enlarge(ph) {                               // tấm ảnh bay lên khỏi trang giấy
    const im = ph.querySelector("img"), a = im.getBoundingClientRect(), mau = ph.dataset.thieu;
    $("zImg").src = im.src; $("zImg").alt = im.alt; $("zText").textContent = ph.dataset.zoom || "";
    $("zMau").hidden = mau == null; if (mau != null) $("zMau").textContent = mau ? `Đây là tranh mẫu. Bỏ ảnh của bạn vào ${mau} để thay.` : "Đây là tranh mẫu. Ghi tên ảnh của bạn trong kyniem.js để thay.";
    zoom.showModal();
    const c = $("zCard"), b = $("zImg").getBoundingClientRect(), k = a.width / b.width;
    if (!calm) c.animate([{ transform: `translate(${a.left + a.width / 2 - b.left - b.width / 2}px, ${a.top + a.height / 2 - b.top - b.height / 2}px) scale(${k}) rotate(-3deg)` }, { transform: "none" }], { duration: 420, easing: "cubic-bezier(.2,.9,.25,1.05)" });
  }
  zoom.addEventListener("click", () => zoom.close());
  addEventListener("keydown", (e) => {
    if (e.key === "Escape") return window.QUAY?.dung ? window.QUAY.dung() : stop();
    if (playing() || zoom.open || e.target.matches("select")) return;
    if (e.key === "ArrowRight") next(); else if (e.key === "ArrowLeft") prev();
    else if (muc[+e.key - 1]) open(muc[+e.key - 1]);   // phím 1, 2, 3... nhảy tới mục
  });
  $("bNext").onclick = next; $("bPrev").onclick = prev; $("bPlay").onclick = () => play($("sPlay").value);
  const frame = (v) => { tall = v; $("bFrame").setAttribute("aria-pressed", tall); fit(); };
  $("bFrame").onclick = () => frame(!tall);
  const hienTieng = (v) => { $("bSound").setAttribute("aria-pressed", v); $("cSound").setAttribute("aria-pressed", v); $("cSound").innerHTML = icon(v ? "loa" : "tatloa"); };
  hienTieng(canh.batTieng());
  $("bSound").onclick = $("cSound").onclick = () => hienTieng(canh.batTieng(!canh.batTieng()));
  $("cPlay").innerHTML = icon("chay"); $("cPlay").onclick = () => play("");
  addEventListener("resize", () => { if (!g) fit(); });
  let idle; const wake = () => { document.body.classList.remove("idle"); clearTimeout(idle); idle = setTimeout(() => n && !CHAM && document.body.classList.add("idle"), 3800); };
  ["pointermove", "pointerdown", "keydown", "focusin"].forEach((k) => addEventListener(k, wake, { passive: true }));

  // ---------------------------------------------------------------- bắt đầu
  window.SOBOOK = { play, stop, playing, frame, stage, muc, get tall() { return tall; } };
  fresh(); fit();
  const want = muc.find((m) => "#" + m.id === decodeURIComponent(location.hash));   // index.html#thu-cung mở thẳng mục đó
  if (!calm && !want) look(0, 1.75);
  await canh.sanSang();
  document.body.classList.add("ready"); window.SO_MAT = faces; canh.taiTruoc();
  if (want) { await wait(500); open(want); } else if (!calm) { await wait(450); if (!n && !busy) look(2600); }
  wake();
})();
