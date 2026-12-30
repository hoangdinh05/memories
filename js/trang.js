// Dựng từng trang giấy từ dữ liệu trong kyniem.js.
// Đơn vị "u" = 1/100 bề ngang trang. Trang cao 138u. Chữ của bạn luôn được chèn dạng văn bản thuần.
window.dungTrang = async (SO) => {
  "use strict";
  const H = 138, HINH = "hinh/";
  const TIEN = /^(sonmon|kiemdao|linhthu|vanhai)/;            // bộ tranh tu tiên; màn nhỏ dùng bản nhẹ
  const NHO = Math.min(screen.width, screen.height) < 700, canhUrl = (f) => url(TIEN.test(f) ? `tien/canh${NHO ? "-nho" : ""}/${f}` : "canh/" + f);
  const MAU = {                                        // tranh mẫu và sticker hợp với từng cảnh
    phong: { anh: ["tien/ban-than-1", "tien/ban-than-3", "tien/ban-than-2"], dan: ["anhdao", "tra", "hac", "may"] },
    sonmon: { anh: ["tien/gia-dinh-1", "tien/gia-dinh-2", "tien/gia-dinh-3", "tien/gia-dinh-4"], dan: ["denlong", "thap", "tra", "anhdao"] },
    kiemdao: { anh: ["tien/ban-be-1", "tien/ban-be-2", "tien/ban-be-3", "tien/ban-be-4", "tien/ban-be-5", "tien/ban-be-6"], dan: ["anhdao", "tra", "hac", "may"] },
    linhthu: { anh: ["tien/thu-cung-1", "tien/thu-cung-2", "tien/thu-cung-4", "tien/thu-cung-3"], dan: ["anhdao", "chan", "meo", "cho"] },
    vanhai: { anh: ["tien/phong-canh-1", "tien/phong-canh-2", "tien/phong-canh-3", "tien/phong-canh-4"], dan: ["hac", "may", "thap", "anhdao"] },
    pho: { anh: ["gia-dinh-1", "gia-dinh-2", "gia-dinh-3", "gia-dinh-4"], dan: ["nha", "pho", "non", "banhchung"] },
    trai: { anh: ["ban-be-1", "ban-be-2", "ban-be-3", "ban-be-4", "ban-be-5", "ban-be-6"], dan: ["trasua", "leu", "guitar", "maybay"] },
    meo: { anh: ["thu-cung-1", "thu-cung-2", "thu-cung-4", "thu-cung-3"], dan: ["chan", "ca", "meo", "cho"] },
    nui: { anh: ["phong-canh-1", "phong-canh-2", "phong-canh-3", "phong-canh-4"], dan: ["hoasu", "nui", "bando", "thuyen"] },
  };
  const LOP = { sonmon: 5, kiemdao: 6, linhthu: 5, vanhai: 6, nui: 6, pho: 5, trai: 6, meo: 5 };     // số lớp giấy của mỗi tranh
  const THEO_ICON = { nha: "sonmon", giadinh: "sonmon", banbe: "kiemdao", doihac: "kiemdao", duoitrang: "kiemdao", chan: "linhthu", holy: "linhthu", nui: "vanhai" };

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const el = (cls, text) => { const e = document.createElement("div"); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const u = (v) => `calc(var(--u) * ${(+v).toFixed(2)})`;
  const url = (f) => `url("${HINH}${f}.webp")`;
  const mauUrl = (n) => `${HINH}${n.startsWith("tien/") ? "tien/mau/" + n.slice(5) : "mau/" + n}.webp`;
  // Đặt một món lên trang. vao: kiểu xuất hiện, t: giây chờ kể từ lúc mở trang
  const put = (page, e, x, y, w, h, r = 0, vao = "", t = 0) => {
    Object.assign(e.style, { position: "absolute", left: u(x), top: u(y), width: u(w) });
    if (h != null) e.style.height = u(h);
    e.style.setProperty("--r", r + "deg");
    if (vao) { e.dataset.vao = vao; e.style.setProperty("--t", t + "s"); e.dataset.t = t; }
    page.append(e); return e;
  };
  const art = (file, cls = "") => { const e = el("art " + cls); e.style.backgroundImage = url(file); return e; };

  // ---------------------------------------------------------------- ảnh
  const TRONG = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";
  // bề ngang chia bề cao của tranh mẫu, biết trước để xếp trang ngay mà không phải đợi tranh tải xong. Tranh không có tên ở đây thì đợi tải
  const TI_LE = {"ban-than-0": 1, "ban-than-1": 1, "gia-dinh-4": 1, "phong-canh-3": 1, "ban-be-1": 1.488, "ban-be-2": 1.5, "ban-be-3": 1.503, "ban-be-4": 1.459, "ban-be-5": 0.724, "ban-be-6": 0.781, "ban-than-2": 0.8, "tien/phong-canh-3": 0.8, "ban-than-3": 2.296, "gia-dinh-1": 1.286, "gia-dinh-2": 0.794, "gia-dinh-3": 1.549, "phong-canh-1": 0.726, "phong-canh-2": 1.429, "tien/gia-dinh-2": 1.429, "phong-canh-4": 1.461, "thu-cung-1": 1.226, "thu-cung-2": 1.333, "thu-cung-3": 0.75, "thu-cung-4": 0.812, "tien/ban-be-1": 1.261, "tien/ban-be-2": 1.261, "tien/ban-be-3": 1.261, "tien/ban-be-4": 1.324, "tien/ban-than-1": 1.324, "tien/ban-than-3": 1.324, "tien/ban-be-5": 0.723, "tien/phong-canh-1": 0.723, "tien/ban-be-6": 1.107, "tien/ban-than-0": 0.889, "tien/ban-than-2": 0.791, "tien/gia-dinh-1": 1.316, "tien/gia-dinh-3": 2.133, "tien/gia-dinh-4": 0.757, "tien/phong-canh-2": 1.374, "tien/phong-canh-4": 1.304, "tien/thu-cung-1": 1.266, "tien/thu-cung-2": 1.149, "tien/thu-cung-3": 0.929, "tien/thu-cung-4": 0.85};
  const load = (src, m, spare) => src?.ratio ? Promise.resolve({ ...src, thieu: null, cho: true }) : new Promise((ok) => {      // ảnh trong kho đã biết tỉ lệ nên không cần chờ tải
    const img = new Image(); let mau = !src;
    const done = () => ok({ src: img.src, ratio: img.naturalWidth / img.naturalHeight || 4 / 3, thieu: mau ? src || "" : null, keep: img });
    const swap = () => { mau = true; img.onerror = done; const ds = MAU[m.canhMau].anh, ten = spare || ds[m.dem++ % ds.length]; TI_LE[ten] ? ok({ src: mauUrl(ten), ratio: TI_LE[ten], thieu: src || "", cho: true }) : (img.src = mauUrl(ten)); };
    img.onload = done; img.onerror = swap;
    src && !window.KHO?.co ? (img.src = src) : swap();                   // trên mạng không có thư mục anh nên khỏi hỏi
  });
  function photo(im, cap) {
    const i = document.createElement("img");
    i.decoding = "sync"; i.draggable = false; i.src = im.cho ? TRONG : im.src; if (im.cho) i.dataset.cho = im.src; if (im.to) i.dataset.to = im.to; i.alt = cap || "Ảnh kỷ niệm";
    return i;
  }
  function print(im, w, cap, style = "") {              // tấm ảnh in, w là bề ngang phần ảnh
    const h = w / im.ratio, p = el("print " + style), b = style === "tron" ? 0 : 2.3, foot = style === "lay" ? 8 : b;
    p.style.padding = `${u(b)} ${u(b)} ${u(foot)}`;
    p.append(photo(im, cap)); p.dataset.zoom = cap || ""; if (im.thieu != null) p.dataset.thieu = im.thieu;
    return { e: p, w: w + 2 * b, h: h + b + foot };
  }
  const fit = (im, bw, bh) => Math.min(bw, bh * im.ratio);

  // ---------------------------------------------------------------- chữ: đo chỗ xuống dòng trước để viết dần từng dòng
  const room = document.getElementById("measure");
  function write(text, width, size, { cls = "", lh = 1.36, t = .7 } = {}) {
    const e = el("say " + cls); e.style.fontSize = u(size); e.style.lineHeight = lh; e.style.width = u(width);
    room.append(e);
    let i = 0;
    for (const para of String(text).split("\n")) {
      const words = para.split(/\s+/).filter(Boolean).map((w) => { const s = document.createElement("span"); s.textContent = w; return s; });
      if (!words.length) { e.append(document.createElement("br")); continue; }
      const box = el(""); words.forEach((s, k) => { if (k) box.append(" "); box.append(s); }); e.append(box);
      const lines = []; let top = null;
      for (const s of words) { if (top === null || Math.abs(s.offsetTop - top) > 4) { lines.push([]); top = s.offsetTop; } lines[lines.length - 1].push(s.textContent); }
      box.replaceWith(...lines.map((l) => { const d = el("ln", l.join(" ")), long = Math.min(.9, .16 + l.join(" ").length * .017); d.style.setProperty("--t", t.toFixed(2) + "s"); d.style.setProperty("--s", long.toFixed(2) + "s"); t += long * .8; i++; return d; }));
    }
    const h = e.offsetHeight / 10;
    e.remove(); e.dataset.vao = "viet"; e.dataset.t = "0";
    const lens = [...e.querySelectorAll(".ln")].map((l) => l.textContent.length);
    return { e, h, lines: i, xong: t, cuoi: lens.length ? lens[lens.length - 1] / Math.max(...lens, 26) : 0 };
  }
  const writeFit = (text, width, maxH, size, min, o) => { let r; for (let s = size; s >= min; s -= .3) { r = write(text, width, s, o); if (r.h <= maxH) break; } return r; };

  // ---------------------------------------------------------------- món trang trí
  const KEO = [1, 2, 3, 6, 7], tape = (k) => art("tien/giay/keo-" + KEO[k % 5], "keo");      // chỉ dùng băng keo tông ngọc và vàng
  const scrap = (k) => art((k === "truc" ? "tien/giay/" : "giay/") + k, "manh");
  const leaf = (k) => art("tien/giay/la-" + ((k % 4) + 1), "la");
  const NHAN_TIEN = ["but", "thuong", "denlong", "hac", "thap", "may", "anhdao", "tra", "rong", "phuong"];
  const sticker = (n) => art((NHAN_TIEN.includes(n) ? "tien/nhan/" : "nhan/") + n, "nhan");
  const stamp = (m) => art((/^(phong|sonmon|kiemdao|linhthu|vanhai)$/.test(m.canhMau) ? "tien/" : "") + "giay/tem-" + m.canhMau, "tem");
  function ticket(noi) { const e = art("tien/giay/ve", "ve"), s = document.createElement("span"); s.textContent = noi; if (noi.length > 13) s.style.fontSize = u(Math.max(2.9, 4.9 * 13 / noi.length)); e.append(s); return e; }
  function postmark(m, date) {
    const e = el("dau"), [a, b] = String(date || "").split(","), esc = (s) => String(s || "").replace(/[<>&"]/g, "");
    e.innerHTML = `<svg viewBox="0 0 200 130" fill="none" stroke="currentColor"><circle cx="65" cy="65" r="58" stroke-width="3.4"/><circle cx="65" cy="65" r="39" stroke-width="1.8"/><path stroke-width="2.6" d="M128 38c12-9 22 9 34 0s22 9 34 0M130 56c12-9 22 9 34 0s22 9 34 0M130 74c12-9 22 9 34 0s22 9 34 0M128 92c12-9 22 9 34 0s22 9 34 0"/><g fill="currentColor" stroke="none" font-family="Mynerve" text-anchor="middle"><text font-size="15"><textPath href="#vongdau" startOffset="50%">${esc(m.ten)}</textPath></text><text x="65" y="${b ? 63 : 70}" font-size="${b ? 15 : 14}">${esc(a)}</text><text x="65" y="81" font-size="17">${esc(b)}</text></g></svg>`;
    return e;
  }
  const NET = {
    muiten: '<path pathLength="1" d="M6 52C20 14 58 4 88 22"/><path pathLength="1" d="M74 10 89 22 72 32"/>',
    toa: '<path pathLength="1" d="M50 30V8"/><path pathLength="1" d="M68 36 82 18"/><path pathLength="1" d="M32 36 18 18"/>',
    gach: '<path pathLength="1" d="M3 34C26 27 66 27 97 30 70 33 44 37 30 42"/>',
    tim: '<path pathLength="1" d="M50 54C22 38 14 26 20 14c6-11 24-8 30 7 6-15 24-18 30-7 6 12-2 24-30 40Z"/>',
  };
  const doodle = (k) => { const e = el("net"); e.innerHTML = `<svg viewBox="0 0 100 60" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${NET[k]}</svg>`; return e; };
  function pick(pg, m, i, n) {                          // sticker cho trang: theo "dan" hoặc xoay vòng bộ của mục
    if (pg.dan) return [].concat(pg.dan).filter((x) => x !== "khong" && x !== "tim" && x !== "sao").slice(0, 3);
    const s = MAU[m.canhMau].dan; return Array.from({ length: n }, (_, k) => s[(i * n + k) % s.length]);
  }
  const deco = (name, m, date) => (name === "tem" ? stamp(m) : name === "dau" ? postmark(m, date) : sticker(name));

  // ---------------------------------------------------------------- trang kỷ niệm
  function memory(pg, ims, m, i, right) {
    const p = el("page nho giay-" + (m.no + i) % 3 + (pg.diu ? " diu" : "")), cap = pg.loi || pg.ngay || "", k = m.no * 3 + i;
    if (pg.id) p.dataset.trang = pg.id;
    const X = (x, w) => (right ? x : 100 - x - w), R = (r) => (right ? r : -r);   // vẽ cho trang phải (gáy bên trái), trang trái thì lật gương
    const kind = pg.kieu || (ims.length > 2 ? "phim" : ims.length > 1 ? "doi" : "don");
    const dan = pick(pg, m, i, kind === "tran" ? 1 : 2), day = pg.ngay ? write(pg.ngay, 60, 4.7, { cls: "ngay", t: .75 }) : null;

    if (kind === "tran") {
      const f = print(ims[0], 100, cap, "tron").e; f.classList.add("kin");
      put(p, f, 0, 0, 100, H);
      const t = pg.loi ? writeFit(pg.loi, 62, 34, 6.4, 4.2, { t: 1.05 }) : null, h = (t ? t.h : 0) + (day ? 7 : 0) + 13;
      if (t || day) {
        const y = H - h - 9, n = put(p, scrap("mieng"), X(20, 76), y, 76, h, R(-2.2), "truot", .35);
        if (day) put(n, day.e, 8, 5.4, 60, null, 0); if (t) put(n, t.e, 8, day ? 11.8 : 6, 62, null, 0);
        put(p, tape(k), X(76, 24), y - 3, 24, 7.6, R(14), "dan", .75);
      }
      if (pg.noi) put(p, ticket(pg.noi), X(6, 42), 8, 42, 16.8, R(-6), "tha", .55);
      if (dan[0]) put(p, deco(dan[0], m, pg.ngay), X(68, 27), 6, 27, dan[0] === "tem" ? 33 : 27, R(8), "dap", .95);
      return p;
    }

    if (kind === "phim") {
      const w = 58, h = w * 1532 / 592, x = X(38, w), y = (H - h) / 2, film = el("phim"), order = ims.length > 3 ? [0, 1, 2, 3] : [2, 0, 1, 2];
      put(p, leaf(k + 2), X(4, 44), 8, 44, 44, R(-24), "truot", .1);
      const s = w / 592;
      order.forEach((q, j) => { const c = el("o"); c.append(photo(ims[q], cap)); c.dataset.zoom = cap; if (ims[q].thieu != null) c.dataset.thieu = ims[q].thieu; put(film, c, (16 + 60) * s, (16 + j * 375 + 12) * s, 440 * s, 351 * s); });
      const g = art("giay/phim"); put(film, g, 0, 0, w, h); g.style.pointerEvents = "none";
      put(p, film, x, y, w, h, R(4), "keo", .15);
      const t = pg.loi ? writeFit(pg.loi, 44, 52, 6.4, 4.2, { t: 1.1 }) : null, nh = (t ? t.h : 0) + (day ? 8 : 0) + 15;
      if (t || day) {
        const ny = H - nh - 14, n = put(p, scrap("trang"), X(4, 58), ny, 58, nh, R(-3.5), "tha", .6);
        if (day) put(n, day.e, 7.5, 6, 46, null, 0); if (t) put(n, t.e, 7.5, day ? 13 : 7, 44, null, 0);
        put(p, tape(k + 1), X(20, 25), ny - 2.5, 25, 8, R(-8), "dan", .95);
      }
      if (pg.noi) put(p, ticket(pg.noi), X(3, 40), 52, 40, 16, R(-7), "tha", .8);
      if (dan[0]) put(p, deco(dan[0], m, pg.ngay), X(5, 30), 15, 30, dan[0] === "tem" ? 36 : 30, R(-9), "dap", 1.15);
      if (dan[1]) put(p, deco(dan[1], m, pg.ngay), X(68, 27), H - 32, 27, dan[1] === "tem" ? 33 : 27, R(10), "dap", 1.3);
      return p;
    }

    if (kind === "chu") {
      const big = print(ims[0], fit(ims[0], 48, 40), cap, ""), top = 11;
      const ny = top + big.h - 4.5, nh = H - ny - 3, t = writeFit(pg.loi || "", 66, nh - 22, 6, 4.4, { lh: 1, t: .95 });
      put(p, scrap("kraft"), X(48, 48), 4, 48, 40, R(5), "truot", .05);
      const n = put(p, scrap("vo"), X(5, 91), ny, 91, 95, R(-1.4), "tha", .2);
      t.e.style.lineHeight = u(8.38); put(n, t.e, 13, 9.2, 72, null, 0);
      put(p, big.e, X(9, big.w), top, big.w, big.h, R(-4), "roi", .4);
      put(p, art("giay/kep", "kep"), X(18, 7.6), top - 6, 7.6, 16.6, R(-8), "dan", .85);
      if (day) put(p, day.e, right ? 64 : 7, 14, 32, null, R(3));
      if (pg.noi) put(p, ticket(pg.noi), X(59, 37), 23, 37, 14.8, R(5), "tha", .7);
      else if (dan[0]) put(p, deco(dan[0], m, pg.ngay), X(64, 28), 19, 28, dan[0] === "tem" ? 34 : 28, R(8), "dap", 1);
      if (dan[1]) put(p, deco(dan[1], m, pg.ngay), 72, H - 31, 25, dan[1] === "tem" ? 30 : 25, -9, "dap", 1.5);
      return p;
    }

    if (kind === "doi") {
      const t = pg.loi ? writeFit(pg.loi, 74, 38, 6.4, 4.4, { t: 1.2 }) : null, th = (t ? t.h : 0) + (day ? 7.5 : 0), free = H - th - (pg.noi ? 31 : 25);
      const dung = ims[0].ratio < .95 && ims[1].ratio < .95, cao = dung ? .78 : .52;    // hai ảnh đứng thì xếp so le cạnh nhau
      const a = print(ims[0], fit(ims[0], dung ? 45 : 56, free * cao), cap, ""), b = print(ims[1], fit(ims[1], dung ? 45 : 54, free * cao), cap, "");
      const y1 = 9, y2 = Math.max(y1 + 6, H - th - (pg.noi ? 21 : 17) - b.h);
      put(p, scrap("grid"), X(30, 64), y1 + 8, 64, 62, R(6), "truot", .05);
      put(p, leaf(k), X(62, 42), y1 - 6, 42, 42, R(28), "truot", .12);
      put(p, a.e, X(6, a.w), y1, a.w, a.h, R(-5), "roi", .3); put(p, tape(k), X(6 + a.w / 2 - 12, 24), y1 - 3.4, 24, 7.6, R(-9), "dan", .68);
      put(p, b.e, X(94 - b.w, b.w), y2, b.w, b.h, R(4), "roi", .55); put(p, tape(k + 3), X(94 - b.w * .42, 24), y2 - 3.2, 24, 7.6, R(12), "dan", .93);
      if (dan[0]) put(p, deco(dan[0], m, pg.ngay), X(a.w > 50 ? 69 : dung ? 60 : 64, 28), y1 + 3, 28, dan[0] === "tem" ? 34 : 28, R(9), "dap", 1.1);
      if (dan[1] && y2 + b.h - (y1 + a.h) > 16) put(p, deco(dan[1], m, pg.ngay), X(6, 26), y1 + a.h + 3, 26, dan[1] === "tem" ? 31 : 26, R(-8), "dap", 1.25);
      let y = y2 + b.h + (pg.noi ? 11.5 : 5.5);
      if (pg.noi) put(p, ticket(pg.noi), X(56, 40), y2 + b.h - 6, 40, 16, R(-4), "tha", .85);
      if (day) { put(p, day.e, 11, y, 60, null, 0); y += 7.5; } if (t) put(p, t.e, 11, y, 76, null, 0);
      return p;
    }

    // một ảnh: ba kiểu dán khác nhau
    const v = k % 3, wide = ims[0].ratio > 1.15, t = pg.loi ? writeFit(pg.loi, 78, 37, 6.6, 4.5, { t: .95 }) : null;
    const th = (t ? t.h : 0) + (day ? 8 : 0), gap = th ? (pg.noi ? 11 : 7) : 0, style = v === 0 ? "lay" : v === 2 ? "goc" : "";
    const big = print(ims[0], fit(ims[0], v === 1 ? 76 : 74, Math.min(94, H - 24 - gap - th - (style === "lay" ? 11 : 5))), cap, style);
    const y = Math.max(10, (H - big.h - gap - th) / 2 - 1), x = 50 - big.w / 2 + (right ? 1.5 : -1.5), tilt = R([-2.6, 2.2, -1.6][v]);
    const sw = Math.min(84, big.w * .92), sh = Math.min(66, big.h * .84), ra = right ? 1 : -1;
    const C = (cx, w, lo = -6, hi = 106 - w) => clamp(50 + ra * cx - w / 2, lo, hi);       // cx: lệch bao nhiêu so với giữa ảnh, dương là về phía mép ngoài
    put(p, scrap(["kraft", "grid", "truc"][v]), C(v === 1 ? -7 : 8, sw), y + (v === 1 ? -5 : big.h - sh + 6), sw, sh, R([5, -5, 6][v]), "truot", .05);
    put(p, leaf(k), C((v === 1 ? 1 : -1) * (big.w / 2 - 1), 38), y - 11, 38, 38, R(v === 1 ? 32 : -30), "truot", .14);
    if (!wide || v === 2) put(p, el("manh giaymau"), C((v === 1 ? 1 : -1) * (big.w / 2 - 3), 34), y + big.h - 28, 34, 30, R(v === 1 ? 9 : -10), "truot", .1);
    put(p, big.e, x, y, big.w, big.h, tilt, "roi", .3);
    if (v === 0) put(p, tape(k), 50 - 14, y - 4, 28, 8.4, R(-3), "dan", .7);
    if (v === 1) { put(p, tape(k), x - 9, y + 1, 24, 7.6, -40, "dan", .68); put(p, tape(k), x + big.w - 15, y + 1, 24, 7.6, 40, "dan", .78); }
    if (pg.noi) put(p, ticket(pg.noi), C((v === 1 ? 1 : -1) * (big.w / 2 - 17), 43, 3, 54), y + big.h - 9.5, 43, 17, R(v === 1 ? 4 : -5), "tha", .85);
    if (dan[0]) put(p, deco(dan[0], m, pg.ngay), C((v === 1 && pg.noi ? -1 : 1) * (big.w / 2 - 1), 27, 1, 72), y + (pg.noi && big.w < 54 ? big.h * .34 : big.h - 19), 27, dan[0] === "tem" ? 33 : 27, R(9), "dap", 1.05);
    const trong = H - (y + big.h + gap + th);
    if (dan[1] && (trong > 26 || (t && t.cuoi < .62 && trong > 4))) put(p, deco(dan[1], m, pg.ngay), 71, Math.min(H - 29, y + big.h + gap + th - (trong > 26 ? -2 : 11)), 24, dan[1] === "tem" ? 29 : 24, -8, "dap", 1.35);
    if (th) {
      let yy = y + big.h + gap; const lx = pg.noi && v !== 1 ? 11 : 11;
      if (day) { put(p, day.e, lx, yy, 60, null, 0); yy += 8; }
      if (t) { put(p, t.e, lx, yy, 80, null, 0); if (t.lines === 1 && t.h < 12) put(p, doodle("gach"), lx, yy + 6.6, 34, 9, 0, "ve", t.xong); }
    }
    return p;
  }

  // ---------------------------------------------------------------- mở đầu mỗi mục
  function scene(m, half) {                             // tranh giấy cắt trải hai trang, mỗi trang giữ một nửa
    const p = el("page tranh " + half);
    if (LOP[m.canh]) {
      const f = el("dep"); f.style.backgroundImage = canhUrl(m.canh); p.append(f);
      for (let i = 0; i < LOP[m.canh]; i++) { const l = el("lop"); l.style.backgroundImage = canhUrl(`${m.canh}-${i}`); l.style.setProperty("--i", i); p.append(l); }
    } else { p.classList.add("hoavan"); if (half === "phai") put(p, stamp(m), 27, 38, 46, 57, 6, "dap", .4); }
    if (half === "trai") {
      const t = el("tenmuc", m.ten); t.style.fontSize = u(Math.min(21, 176 / Math.max(6, m.ten.length))); put(p, t, 7, 10, 88, null, -3, "noi", .55);
      if (m.moTa) { const s = writeFit(m.moTa, 66, 18, 6, 4.2, { cls: "mota", t: 1 }); put(p, s.e, 9, 37, 72, null, -2); }
    }
    return p;
  }
  function profile(m, face) {
    const h = m.hoSo, p = el("page nho giay-0"), a = print(face, 41, h.ten, "lay"), rows = h.dong || [];
    put(p, scrap("kraft"), 6, 6, 58, 50, -5, "truot", .05); put(p, leaf(1), -4, 22, 40, 40, -18, "truot", .12);
    put(p, a.e, 11, 9, a.w, a.h, -4, "roi", .3); put(p, tape(1), 21, 5.4, 26, 8, 4, "dan", .7);
    put(p, stamp(m), 71, 9, 21, 26, 6, "dap", .95); put(p, postmark(m, "xin chào"), 57, 24, 36, 23.4, -12, "dap", 1.15);
    const n = el("tenminh", h.ten || m.ten); n.style.fontSize = u(Math.min(19, 100 / Math.max(5, (h.ten || m.ten).length))); put(p, n, 57, 44, 40, null, -5, "noi", .6);
    const bh = 19 + rows.length * 11, g = put(p, scrap("grid"), 7, 66, 86, bh, 1.4, "tha", .45);
    rows.forEach(([k, v], i) => { const r = el("dong"), a1 = el("k", k), b = el("v", v); r.append(a1, b); put(g, r, 9, 9 + i * 11, 68, 9.6, 0, "viet", 0); r.style.setProperty("--t", (.8 + i * .22) + "s"); r.classList.add("ln"); });
    put(p, tape(2), 38, 63.4, 25, 7.8, -3, "dan", .8);
    const y = 66 + bh + 5;
    if (h.loi) { const t = writeFit(h.loi, 70, H - y - 6, 6, 4.4, { t: 1.4 }); put(p, t.e, 9, y, 74, null, 0); }
    put(p, sticker("anhdao"), 70, H - 32, 26, 26, 6, "dap", 1.25); put(p, sticker("hac"), 73, 68, 22, 22, 4, "dap", 1.1);
    return p;
  }
  const filler = (m) => { const p = el("page hoavan dem"); put(p, stamp(m), 31, 44, 38, 47, -5); return p; };

  // ---------------------------------------------------------------- bìa và mục lục
  function cover() {
    const c = el("cover"), t = el("tenbia"), b = document.createElement("b"), s = document.createElement("span"), ten = SO.ten || "Sổ kỷ niệm";
    const tu = ten.split(" "); b.textContent = tu.length === 4 ? `${tu[0]}\u00a0${tu[1]} ${tu[2]}\u00a0${tu[3]}` : ten; b.style.fontSize = u(ten.length > 26 ? 9.4 : ten.length > 12 ? 12.2 : 15); t.append(b);
    if (SO.phuDe) { s.textContent = SO.phuDe; t.append(s); }
    c.append(el("vai"), el("lom"), el("nhu"), t, el("gay"), el("band"));
    return c;
  }

  // ---------------------------------------------------------------- ghép thành sổ. Mặt 0 là bìa, số lẻ bên trái, số chẵn bên phải
  await Promise.all(["Mynerve", "Pattaya"].map((f) => document.fonts.load(`20px ${f}`, "ăâđêôơưạếộữ abc").catch(() => {})));
  const muc = (SO.muc || []).map((m, no) => {
    const c = { mau: "#d9bd85", icon: "sao", ten: "Mục " + (no + 1), id: "muc-" + (no + 1), ...m, no, dem: 0, trang: m.trang || [] };
    if (!c.canh && !c.hoSo) c.canh = THEO_ICON[c.icon];
    c.canhMau = MAU[c.canh] ? c.canh : c.hoSo ? "phong" : ["vanhai", "sonmon", "kiemdao", "linhthu"][no % 4];
    return c;
  });
  const faces = [cover(), el("page lot rong")], add = (e, m) => { if (m) e.style.setProperty("--c", m.mau); faces.push(e); };
  for (const m of muc) {
    const loads = m.trang.map((pg) => [].concat(pg.anh || "")), ims = [], avatar = m.hoSo && await load(m.hoSo.anh, m, "tien/ban-than-0");
    for (const l of loads) ims.push(await Promise.all(l.map((s) => load(s, m))));
    const odd = faces.length % 2 === 1;
    if (m.hoSo ? odd : !odd) add(filler(muc[m.no - 1] || m), muc[m.no - 1] || m);
    m.start = faces.length;
    if (m.hoSo) { add(profile(m, avatar), m); m.leaf = m.start / 2; }
    else { add(scene(m, "trai"), m); add(scene(m, "phai"), m); m.leaf = (m.start + 1) / 2; m.doi = true; }
    m.trang.forEach((pg, i) => add(memory(pg, ims[i], m, i, faces.length % 2 === 0), m));
    m.end = faces.length - 1;
  }
  if (faces.length % 2 === 0) { const m = muc[muc.length - 1]; add(m ? filler(m) : el("page nho"), m); }
  { const p = el("page nho giay-0"); put(p, leaf(3), 24, 18, 52, 52, 4, "truot", .1); const t = write(SO.loiKet || "", 70, 7, { cls: "giua", t: .6 }); put(p, t.e, 15, 78, 70, null, 0); faces.push(p); }
  faces.push(el("page lot phuong"));
  faces.forEach((f, i) => { if (i) f.classList.add(i % 2 ? "l" : "r"); });
  return { faces, muc };
};
