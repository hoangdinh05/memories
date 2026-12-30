// Cuốn sổ: đặt trên bàn, lật giấy (bấm hoặc kéo), dấu trang.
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

  document.title = SO.tenThe || SO.ten || "Memories";
  for (const [k, v] of [["--bia", SO.mauBia], ["--ruy", SO.mauRuyBang]]) if (v) root.style.setProperty(k, v);

  document.fonts.load("20px Mynerve", "ăâ abc").catch(() => {}); document.fonts.load("20px Pattaya", "ăâ abc").catch(() => {});
  await window.KHO?.nap(SO);                           // chạy trên mạng thì lấy trang từ kho ảnh
  const { faces, muc } = await dungTrang(SO), canh = window.CANH;
  const last = (faces.length - 1) / 2;                 // số tờ đã lật khi tới trang cuối
  const band = faces[0].querySelector(".band");
  let W = 420, single = false;
  let n = 0, side = "R", busy = false;                 // n: số tờ đã lật (0 = sổ đóng); side: trang đang nhìn khi màn hình dọc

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
  }
  function arrive() {
    if (!n) return;
    const L = faces[2 * n - 1], R = faces[2 * n], spread = L.matches(".tranh") && R.matches(".tranh");
    if (spread || !single) { enter(L); if (spread) enter(R); else setTimeout(() => R.isConnected && !turner.childElementCount && enter(R), L.classList.contains("vao") ? 450 : 0); }
    else enter(side === "L" ? L : R);
    theme();
  }
  function napAnh(k = n) {                               // ảnh trong kho: chỉ tải ảnh gần trang đang xem và đầu mỗi mục
    faces.forEach((f, i) => { if (Math.abs(i - 2 * k) < 8 || muc.some((m) => i >= m.start && i < m.start + 4)) f.querySelectorAll("img[data-cho]").forEach((e) => { e.src = e.dataset.cho; e.removeAttribute("data-cho"); }); });
  }
  function theme() {
    napAnh();
    const i = single && side === "L" ? 2 * n - 1 : 2 * n, f = n && faces[i], L = n && faces[2 * n - 1];
    const m = here(); canh.khongKhi(f && (f.matches(".tranh") || (L && L.matches(".tranh"))) && m ? m.canhMau : "");
  }

  // ---------------------------------------------------------------- dấu trang
  const share = 1 / Math.max(muc.length, 4);
  function tab(m, left, tag = "div") {                 // bên trái hay bên phải thì dấu trang vẫn giữ đúng chỗ của nó, đọc từ trái sang luôn theo thứ tự trong kyniem.js
    const t = document.createElement(tag), x = (m.no + .03) * share, w = share * .94;
    t.className = "tab"; t.dataset.tab = m.id;
    t.style.cssText = `--lua:${m.lua || m.mau};width:calc(var(--w) * ${w.toFixed(4)});left:calc(var(--w) * ${(left ? x - 1 : x).toFixed(4)})`;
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
      if (m === now) t.classList.add("now");
      return t;
    }));
  }
  function mark() {
    const now = here();
    document.querySelectorAll("#tabs .tab, #chips [data-tab]").forEach((t) => t.classList.toggle("now", !!now && t.dataset.tab === now.id));
    cPrev.disabled = !con(-1); cNext.disabled = !con(1); mui();
  }
  const con = (d) => (d < 0 ? n > 0 : n < last || single && side === "L");       // còn trang để lùi / tới không
  const nut = (ten, nhan, lam) => { const b = document.createElement("button"); b.type = "button"; b.className = "mui"; b.innerHTML = icon(ten); b.setAttribute("aria-label", nhan); b.onclick = () => lam(); return b; };
  const cPrev = nut("truoc", "Trang trước", () => prev()), cNext = nut("sau", "Trang sau", () => next());
  muc.forEach((m) => {
    const c = document.createElement("button"), s = document.createElement("span");
    c.type = "button"; c.dataset.tab = m.id; c.style.setProperty("--lua", m.lua || m.mau); c.innerHTML = icon(m.icon); c.setAttribute("aria-label", "Mở mục " + m.ten);
    s.textContent = m.ten; c.append(s); c.onclick = () => open(m); $("chips").append(c);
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
    const vw = innerWidth, vh = innerHeight, sh = vh, sw = vw;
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
    const own = muc.filter((m) => m.leaf >= a && m.leaf < b);
    turner.replaceChildren(); [faces[2 * a], faces[2 * b - 1]].forEach((f) => f.classList.contains("vao") && settle(f));
    if (a === 0) {                                     // bìa cứng, không cong; các tờ phía sau đi theo bìa
      const st = el("strip"), [f, fs] = mk("rigid", W), [k, bs] = mk("back rigid", W), board = el("board left");
      st.style.width = W + "px";
      f.append(...own.map((m) => tab(m)), faces[0].cloneNode(true), fs); k.append(board, ...own.map((m) => tab(m)), faces[2 * b - 1].cloneNode(true), bs);
      st.append(f, k); turner.append(st);
      return [{ st, fs, bs }];
    }
    const w = W / count, list = [];
    const paper = (face, x) => { const g = el("sheet"); g.style.left = x + "px"; g.append(...own.map((m) => tab(m)), face.cloneNode(true)); return g; };
    let parent = turner;
    for (let i = 0; i < count; i++) {
      const st = el("strip"), over = i < count - 1 ? .7 : 0;   // chờm nhẹ để không hở khe
      const [f, fs] = mk("front", w + over), [k, bs] = mk("back", w + over);
      st.style.width = w + "px"; st.style.left = (i ? w : 0) + "px";
      f.append(paper(faces[2 * a], -i * w), fs);
      k.append(paper(faces[2 * b - 1], -(W - (i + 1) * w - over)), bs);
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
  function begin(to) {                                 // chuẩn bị lật n -> to, xa mấy cũng chỉ một lần lật
    to = clamp(to, 0, last);
    if (busy || to === n) return null;
    const fwd = to > n, a = Math.min(n, to), b = Math.max(n, to);
    busy = true; document.body.classList.add("lat");
    napAnh(to);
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
    n = F.to; side = F.fwd && F.b - F.a === 1 ? "L" : "R"; look(Math.max(700, time * .95)); n = was;
    canh.tieng(F.a === 0 ? "bia" : "lat", time);
    if (F.a === 0 && F.fwd) await wait(260);
    await animate(F.fwd ? 0 : 1, F.fwd ? 1 : 0, time, (p, q) => {
      pose(F.list, p);
      if (!F.early && q > .62 && F.fwd && F.b - F.a === 1 && !single) { F.early = true; const r = faces[2 * F.b]; if (!r.matches(".tranh")) enter(r); }
    }, F.a === 0 || F.b - F.a > 1 ? inout : (t) => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
    finish(F, true); return true;
  }
  async function open(m) {                             // nhảy thẳng tới mục bằng một lần lật
    if (busy) return;
    if (n === 1 && m.leaf === 1) { side = "R"; look(); arrive(); return; }
    await flipTo(m.leaf); side = m.doi ? "L" : "R"; look(); arrive();
  }
  async function next() {
    if (busy) return false;
    if (single && n && side === "L") { side = "R"; look(950); await wait(620); arrive(); await wait(330); return true; }
    return flipTo(n + 1);
  }
  async function prev() {
    if (busy) return false;
    if (single && n && side === "R") { side = "L"; look(950); arrive(); return true; }
    return flipTo(n - 1);
  }

  // ---------------------------------------------------------------- tay và chuột
  const zoom = $("zoom"); let g = null, moLuc = 0;
  stage.addEventListener("pointerdown", (e) => { if (e.button || zoom.open) return; g = { x: e.clientX, y: e.clientY, t: e.timeStamp, id: e.pointerId, target: e.target, vx: 0, lx: e.clientX, lt: e.timeStamp }; });
  stage.addEventListener("pointermove", (e) => {
    if (!g || g.id !== e.pointerId) return;
    const dx = e.clientX - g.x, dt = e.timeStamp - g.lt; if (dt > 8) { g.vx = .6 * (e.clientX - g.lx) / dt + .4 * g.vx; g.lx = e.clientX; g.lt = e.timeStamp; }
    if (!g.F && !g.swipe && Math.abs(dx) > 9 && Math.abs(dx) > Math.abs(e.clientY - g.y)) {
      const fwd = dx < 0, pan = single && n && (fwd ? side === "L" : side === "R");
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
      if (ok) { canh.tieng(F.a === 0 ? "bia" : "lat", 800); const was = n; n = F.to; side = F.fwd ? "L" : "R"; look(800); n = was; }
      await animate(p, goal, 260 + 620 * Math.abs(goal - p), (x) => pose(F.list, x), out);
      finish(F, ok); return;
    }
    if (cancel) return;
    const dx = e.clientX - s.x;
    if (s.swipe) return void (Math.abs(dx) > 34 && (dx < 0 ? next() : prev()));
    if (busy) return;
    const t = s.target.closest?.("[data-tab]"); if (t) return void open(muc.find((m) => m.id === t.dataset.tab));
    const mep = e.pointerType === "mouse" ? oMep(e) : 0; if (mep) return void (mep < 0 ? prev() : next());
    const ph = n && s.target.closest?.("[data-zoom]"); if (ph) return enlarge(ph);
    const r = stage.getBoundingClientRect(); n && e.clientX < r.left + r.width / 2 ? prev() : next();
  }
  // hơ chuột vào mép trái hoặc phải: hiện mũi tên lùi hoặc tới
  let hoMep = 0, chuot = null;
  function oMep(e) {
    const r = stage.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
    if (Math.abs(x) > r.width / 2 || Math.abs(y) > W * .76) return 0;
    const nua = n && !single ? W : W / 2, d = x < 0 ? -1 : 1;
    return Math.abs(x) > nua - W * .13 && con(d) ? d : 0;
  }
  function mui() {
    const d = chuot && !busy && !g && !zoom.open ? oMep(chuot) : 0; if (d === hoMep) return; hoMep = d;
    $("muiT").classList.toggle("hien", d < 0); $("muiS").classList.toggle("hien", d > 0);
  }
  addEventListener("pointermove", (e) => { chuot = e.pointerType === "mouse" && !e.target.closest?.("#ui, [data-tab]") ? { clientX: e.clientX, clientY: e.clientY } : null; mui(); }, { passive: true });
  document.documentElement.addEventListener("pointerleave", () => { chuot = null; mui(); });
  stage.addEventListener("pointerup", (e) => release(e, false));
  stage.addEventListener("pointercancel", (e) => release(e, true));
  stage.addEventListener("dragstart", (e) => e.preventDefault());
  $("tabs").addEventListener("keydown", (e) => { const t = e.target.closest("[data-tab]"); if (t && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); e.stopPropagation(); open(muc.find((m) => m.id === t.dataset.tab)); } });
  function enlarge(ph) {                               // tấm ảnh bay lên khỏi trang giấy
    const im = ph.querySelector("img"), a = im.getBoundingClientRect(), mau = ph.dataset.thieu;
    $("zImg").src = im.src; if (im.dataset.to) { const to = new Image(); to.onload = () => { if (zoom.open && $("zCard").dataset.to === im.dataset.to) $("zImg").src = to.src; }; to.src = im.dataset.to; } $("zCard").dataset.to = im.dataset.to || ""; $("zImg").alt = im.alt; $("zText").textContent = ph.dataset.zoom || "";
    $("zMau").hidden = mau == null; if (mau != null) $("zMau").textContent = window.KHO?.co ? "Đây là tranh mẫu. Bấm nút mũi tên lên để tải ảnh của bạn vào mục này." : mau ? `Đây là tranh mẫu. Bỏ ảnh của bạn vào ${mau} để thay.` : "Đây là tranh mẫu. Ghi tên ảnh của bạn trong kyniem.js để thay.";
    window.KHO?.phong(ph);
    zoom.showModal(); moLuc = performance.now();
    const c = $("zCard"), b = $("zImg").getBoundingClientRect(), k = a.width / b.width;
    if (!calm) c.animate([{ transform: `translate(${a.left + a.width / 2 - b.left - b.width / 2}px, ${a.top + a.height / 2 - b.top - b.height / 2}px) scale(${k}) rotate(-3deg)` }, { transform: "none" }], { duration: 420, easing: "cubic-bezier(.2,.9,.25,1.05)" });
  }
  // chạm trên điện thoại còn gửi thêm một cú bấm ngay sau khi ảnh mở, bỏ qua để ảnh không tự đóng
  zoom.addEventListener("click", (e) => { if (performance.now() - moLuc < 400) { e.stopPropagation(); e.preventDefault(); } }, true);
  zoom.addEventListener("click", () => { if (performance.now() - moLuc >= 400) zoom.close(); });
  addEventListener("keydown", (e) => {
    if (document.querySelector("dialog[open]") || e.ctrlKey || e.altKey || e.metaKey) return;
    if (e.key === "ArrowRight") next(); else if (e.key === "ArrowLeft") prev();
    else if (muc[+e.key - 1]) open(muc[+e.key - 1]);   // phím 1, 2, 3... nhảy tới mục
  });
  addEventListener("resize", () => { if (!g) fit(); });
  let idle; const wake = () => { document.body.classList.remove("idle"); clearTimeout(idle); idle = setTimeout(() => n && !CHAM && document.body.classList.add("idle"), 3800); };
  ["pointermove", "pointerdown", "keydown", "focusin"].forEach((k) => addEventListener(k, wake, { passive: true }));

  // ---------------------------------------------------------------- bắt đầu
  function moiSua() {                                 // vừa thêm hay sửa trang nào thì mở lại đúng trang đó
    const t = window.KHO?.toi, m = t && muc.find((x) => x.id === t[0]), i = t ? faces.findIndex((f) => t[1] && f.dataset.trang === t[1]) : -1;
    return i > 0 ? { mat: i } : m;
  }
  fresh(); fit();
  napAnh(); window.SO_MUC = () => here()?.id;
  const dan = moiSua(), want = dan || muc.find((m) => "#" + m.id === decodeURIComponent(location.hash));   // index.html#thu-cung mở thẳng mục đó
  if (!calm && !want) look(0, 1.75);
  await canh.sanSang();
  document.body.classList.add("ready"); window.SO_MAT = faces; canh.taiTruoc();
  if (dan?.mat) { await wait(400); await flipTo(Math.ceil(dan.mat / 2)); side = dan.mat % 2 ? "L" : "R"; look(); arrive(); } else if (want) { await wait(500); open(want); } else if (!calm) { await wait(450); if (!n && !busy) look(2600); }
  wake();
})();
