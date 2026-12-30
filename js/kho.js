// Khi sổ chạy trên mạng: ai cũng xem được sổ. Nút mũi tên lên để tải ảnh, lúc đó mới hỏi mật khẩu.
// Nhập đúng rồi thì dưới ảnh phóng to có thêm nút sửa và xóa trang.
// Mở bằng index.html trên máy thì file này đứng yên, sổ vẫn đọc kyniem.js như cũ.
window.KHO = (() => {
  "use strict";
  const $ = (id) => document.getElementById(id), LON = 1800, NHO = 1000;
  const xem = (p, nho) => "/api/anh?p=" + encodeURIComponent(nho ? p.replace(".jpg", "-nho.jpg") : p);
  let so = null, SO = null;

  async function goi(url, o, lai) {
    let r; try { r = await fetch(url, o); } catch { throw new Error("Không có mạng, bạn thử lại nhé."); }
    if (r.status === 401 && !lai) { so.vao = false; if (await hoi()) return goi(url, o, true); throw new Error("Cần mật khẩu mới lưu được."); }
    const d = await r.json().catch(() => ({})); if (!r.ok) throw new Error(d.loi || "Chưa lưu được, bạn thử lại nhé."); return d;
  }
  const viec = (b) => goi("/api/so", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(b) });

  // Mục đã có trang trong kho thì dùng trang đó thay cho trang mẫu
  async function nap(S) {
    SO = S; if (!/^https?:$/.test(location.protocol)) return;
    try {
      const r = await fetch("/api/so", { cache: "no-store" });
      if (!(r.headers.get("content-type") || "").includes("json")) return;      // chạy ở chỗ không có kho
      const d = await r.json(); if (!r.ok) { bao(d.loi); return; }
      so = d;
    } catch { bao("Chưa lấy được ảnh từ kho, đang hiện trang mẫu. Tải lại trang để thử lại."); return; }
    const mot = (a) => ({ src: xem(a.p, true), to: xem(a.p), ratio: a.r });
    for (const m of SO.muc || []) {
      const ds = Object.hasOwn(so.muc, m.id) ? so.muc[m.id] : [];
      if (ds.length) m.trang = ds.map((t) => ({ ...t, anh: t.anh.map(mot) }));
      if (m.hoSo && so.daiDien) m.hoSo.anh = mot(so.daiDien);
    }
    const b = document.createElement("button"); b.id = "them"; b.type = "button"; b.title = "Tải ảnh lên"; b.setAttribute("aria-label", "Tải ảnh lên"); b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 16V4M6.5 9.5 12 4l5.5 5.5M5 20h14"/></svg>'; b.onclick = async () => { if (await hoi()) mo(); }; document.body.append(b);
  }
  function bao(s) { const e = document.createElement("p"); e.setAttribute("role", "alert"); e.textContent = s; e.style.cssText = "position:fixed;z-index:40;left:50%;top:12px;transform:translateX(-50%);box-sizing:border-box;width:max-content;max-width:calc(100vw - 24px);padding:10px 18px;border-radius:12px;background:#f8f7ec;color:#17343a;font-size:18px;box-shadow:0 4px 18px rgb(0 0 0/.4)"; document.body.append(e); setTimeout(() => e.remove(), 9000); }

  // ---------------------------------------------------------------- chuẩn bị ảnh ngay trên máy: xoay đúng chiều, cắt viền đen, thu nhỏ. Vẽ lại nên vị trí chụp cũng mất theo
  async function docAnh(f) {
    try { return await createImageBitmap(f, { imageOrientation: "from-image" }); } catch { /* thử cách khác */ }
    const u = URL.createObjectURL(f), i = new Image(); i.src = u;
    try { await i.decode(); return i; }
    catch { throw new Error(/\.hei[cf]$/i.test(f.name) ? `Trình duyệt này không mở được ${f.name}. Bạn up từ iPhone, hoặc đổi sang JPG trước.` : `Không mở được ${f.name}.`); }
    finally { setTimeout(() => URL.revokeObjectURL(u), 1000); }
  }
  const ve = (im, k, w, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); const x = c.getContext("2d", { willReadFrequently: w < 400 }); x.imageSmoothingQuality = "high"; x.drawImage(im, k.x, k.y, k.w, k.h, 0, 0, c.width, c.height); return c; };
  const rong = (im) => im.naturalWidth || im.width, cao = (im) => im.naturalHeight || im.height;
  function vienDen(im) {                               // chỉ cắt khi hai mép đối diện đều đen kịt
    const W = rong(im), H = cao(im), s = Math.min(1, 300 / Math.max(W, H)), c = ve(im, { x: 0, y: 0, w: W, h: H }, W * s, H * s), w = c.width, h = c.height, d = c.getContext("2d").getImageData(0, 0, w, h).data;
    const den = (i) => d[i * 4] < 14 && d[i * 4 + 1] < 14 && d[i * 4 + 2] < 14;
    const cot = (x) => { let n = 0; for (let y = 0; y < h; y++) n += den(y * w + x); return n >= h * .995; }, hang = (y) => { let n = 0; for (let x = 0; x < w; x++) n += den(y * w + x); return n >= w * .995; };
    const dem = (f, n) => { let a = 0, b = 0; while (a < n * .4 && f(a)) a++; while (b < n * .4 && f(n - 1 - b)) b++; return a > n * .02 && b > n * .02 ? [a + 1, b + 1] : [0, 0]; };
    const [l, r] = dem(cot, w), [t, b] = dem(hang, h);
    return { x: l / s, y: t / s, w: W - (l + r) / s, h: H - (t + b) / s };
  }
  function rucMau(c) {                                 // nhiều hồng, tím, xanh dương chói thì nên dịu bớt
    const n = ve(c, { x: 0, y: 0, w: c.width, h: c.height }, 60, 60), d = n.getContext("2d").getImageData(0, 0, 60, 60).data; let k = 0;
    for (let i = 0; i < d.length; i += 4) {
      const [r, g, b] = [d[i], d[i + 1], d[i + 2]], M = Math.max(r, g, b), m = Math.min(r, g, b), D = M - m; if (M < 110 || D / M < .3) continue;
      const hue = (M === r ? (g - b) / D + 6 : M === g ? (b - r) / D + 2 : (r - g) / D + 4) * 60 % 360;
      if (hue > 225 || hue < 15 || D / M > .62 && hue > 205 && hue <= 225) k++;
    }
    return k > 3600 * .13;
  }
  const jpg = (c, q) => new Promise((ok, hong) => c.toBlob((b) => (b ? ok(b) : hong(new Error("Máy hết bộ nhớ, bạn chọn ít ảnh hơn nhé."))), "image/jpeg", q));
  async function thang(f) {                            // tháng chụp, đọc từ thông tin nằm trong ảnh
    const s = new TextDecoder("latin1").decode(await f.slice(0, 400000).arrayBuffer());
    const d = [...s.matchAll(/((?:19|20)\d\d):(0[1-9]|1[0-2]):[0-3]\d [0-2]\d:[0-5]\d:[0-5]\d/g)].map((m) => m[0]).sort()[0];
    return d ? `tháng ${+d.slice(5, 7)}, ${d.slice(0, 4)}` : "";
  }
  async function chuanBi(f) {
    const im = await docAnh(f), k = vienDen(im), s = (n) => Math.min(1, n / Math.max(k.w, k.h));
    const a = ve(im, k, k.w * s(LON), k.h * s(LON)), b = ve(a, { x: 0, y: 0, w: a.width, h: a.height }, k.w * s(NHO), k.h * s(NHO));
    let q = .86, lon = await jpg(a, q); while (lon.size > 3.2e6 && q > .5) lon = await jpg(a, q -= .12);
    const nho = await jpg(b, .8), ruc = rucMau(b); im.close?.();
    return { lon, nho, ruc, r: +(a.width / a.height).toFixed(4), ngay: await thang(f), hinh: URL.createObjectURL(nho) };
  }

  // ---------------------------------------------------------------- hỏi mật khẩu, mỗi máy chỉ một lần
  const khoa = document.createElement("dialog"); khoa.id = "khoa"; khoa.setAttribute("aria-labelledby", "kTen");
  khoa.innerHTML = `<form class="the"><h2 id="kTen">Tải ảnh lên</h2><p id="kMoi"></p><input id="kMat" type="password" autocomplete="current-password" aria-label="Mật khẩu" required><p id="kBao" role="alert"></p><div><button type="button" id="kThoi">Thôi</button><button class="chinh" id="kVao">Tiếp tục</button></div></form>`;
  document.body.append(khoa);
  function hoi() {
    if (so.vao && so.kho) return Promise.resolve(true);
    const thieu = !so.khoa ? "Sổ chưa có mật khẩu. Vào Vercel, mục Environment Variables, thêm MAT_KHAU (ít nhất 8 ký tự) rồi Redeploy." : !so.kho ? "Chưa có kho ảnh. Vào Vercel, tab Storage, tạo kho Blob loại Private, nối với dự án rồi Redeploy." : "";
    $("kMoi").textContent = thieu || "Nhập mật khẩu để thêm ảnh vào sổ"; $("kMat").hidden = $("kVao").hidden = !!thieu; $("kThoi").textContent = thieu ? "Đóng" : "Thôi"; $("kMat").value = $("kBao").textContent = "";
    khoa.showModal(); if (!thieu) $("kMat").focus();
    return new Promise((ok) => khoa.addEventListener("close", () => ok(!!so.vao && so.kho), { once: true }));
  }
  $("kThoi").addEventListener("click", () => khoa.close());
  khoa.querySelector("form").addEventListener("submit", async (e) => {
    e.preventDefault(); if ($("kVao").hidden || $("kVao").disabled) return; $("kVao").disabled = true; $("kBao").textContent = "";
    try {
      const r = await fetch("/api/vao", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ matKhau: $("kMat").value }) });
      if (r.ok) { so.vao = true; khoa.close(); } else { $("kBao").textContent = (await r.json().catch(() => ({}))).loi || "Chưa mở được, bạn thử lại nhé."; $("kMat").select(); }
    } catch { $("kBao").textContent = "Không có mạng, bạn thử lại nhé."; }
    $("kVao").disabled = false;
  });

  // ---------------------------------------------------------------- bảng thêm và sửa
  const bang = document.createElement("dialog"); bang.id = "bang"; bang.setAttribute("aria-labelledby", "bTen");
  bang.innerHTML = `<form class="the" novalidate>
    <header><h2 id="bTen"></h2><button type="button" class="dong" aria-label="Đóng">×</button></header>
    <div class="giua">
      <label class="chon" id="bChon"><input type="file" id="bFile" multiple accept="image/jpeg,image/png,image/webp">Bấm để chọn ảnh, hoặc kéo ảnh vào đây</label>
      <div class="xem" id="bXem"></div>
      <label class="tich" id="bRieng" hidden><input type="checkbox"><span>Mỗi ảnh một trang</span></label>
      <fieldset><legend>Dán vào mục</legend><div class="muc" id="bMuc"></div></fieldset>
      <label class="tich" id="bDai" hidden><input type="checkbox"><span>Dùng làm ảnh đại diện ở trang giới thiệu</span></label>
      <div id="bChu" style="display:grid;gap:14px">
        <div class="doi"><label><span>Ngày</span><input id="bNgay" maxlength="40" autocomplete="off" placeholder="tháng 5, 2025"></label><label><span>Ở đâu</span><input id="bNoi" maxlength="40" autocomplete="off" placeholder="nếu muốn"></label></div>
        <label><span>Lời viết</span><textarea id="bLoi" maxlength="600" placeholder="nếu muốn"></textarea></label>
        <details><summary>Thêm lựa chọn</summary>
          <label><span>Kiểu trang</span><select id="bKieu"><option value="">Tự chọn cho hợp</option><option value="tran">Ảnh tràn trang</option><option value="chu">Ảnh nhỏ, nhiều chữ</option></select></label>
          <label class="tich"><input type="checkbox" id="bDiu"><span>Dịu bớt màu cho ảnh rực</span></label>
        </details>
      </div>
    </div>
    <footer><p class="tin" id="bTin" role="status"></p><button class="chinh" id="bLuu"></button></footer>
  </form>`;
  document.body.append(bang);
  const o = (id) => bang.querySelector("#" + id), tich = (id) => bang.querySelector(`#${id} input`);
  let anh = [], dangSua = null, ban = false, tuNgay = "", tuDiu = false;
  const tin = (s, hong) => { o("bTin").textContent = s; o("bTin").classList.toggle("loi", !!hong); };
  const mucChon = () => bang.querySelector("[name=bm]:checked")?.value;
  function capNhat() {
    const m = SO.muc.find((x) => x.id === mucChon()), dai = !!(!dangSua && m?.hoSo && anh.length === 1);
    o("bRieng").hidden = !!dangSua || anh.length < 2; o("bDai").hidden = !dai; if (!dai) tich("bDai").checked = false;
    o("bChu").hidden = tich("bDai").checked; o("bLuu").disabled = ban || (!dangSua && !anh.length);
    bang.querySelectorAll(".dong, .xem button, #bFile").forEach((e) => { e.disabled = ban; });
  }
  function veXem() {
    o("bXem").replaceChildren(...anh.map((a, i) => { const d = document.createElement("div"), im = new Image(), b = document.createElement("button"); im.src = a.hinh; im.alt = "Ảnh " + (i + 1); b.type = "button"; b.textContent = "×"; b.setAttribute("aria-label", "Bỏ ảnh " + (i + 1)); b.onclick = () => { URL.revokeObjectURL(a.hinh); anh.splice(i, 1); veXem(); }; d.append(im, b); return d; }));
    capNhat();
  }
  function mo(trang, muc) {
    dangSua = trang || null; anh.forEach((a) => URL.revokeObjectURL(a.hinh)); anh = []; ban = false; tuNgay = ""; tuDiu = false; bang.querySelector("form").reset(); tin("");
    const now = muc || window.SO_MUC?.() || SO.muc[0].id;
    o("bMuc").replaceChildren(...SO.muc.map((m) => { const l = document.createElement("label"), i = document.createElement("input"), s = document.createElement("span"); i.type = "radio"; i.name = "bm"; i.value = m.id; i.checked = m.id === now; s.textContent = m.ten; l.append(i, s); return l; }));
    o("bTen").textContent = trang ? "Sửa trang này" : "Dán ảnh mới"; o("bLuu").textContent = trang ? "Lưu" : "Dán vào sổ"; o("bChon").hidden = !!trang;
    if (trang) { o("bNgay").value = trang.ngay; o("bNoi").value = trang.noi; o("bLoi").value = trang.loi; o("bKieu").value = trang.kieu; o("bDiu").checked = trang.diu; }
    veXem(); bang.showModal();
  }
  async function nhan(files) {
    const ds = [...files].filter((f) => /^image\//.test(f.type) || /\.(jpe?g|png|webp|hei[cf])$/i.test(f.name)); if (!ds.length || ban || dangSua) return;
    ban = true; capNhat(); let hong = ds.length > 60 - anh.length ? "Mỗi lần dán tối đa 60 ảnh, phần dư đã bỏ qua." : "";
    for (const [i, f] of ds.slice(0, 60 - anh.length).entries()) { tin(`Đang xem ảnh ${i + 1}/${ds.length}…`); try { anh.push(await chuanBi(f)); } catch (e) { hong = e.message; } }
    ban = false; tin(hong, !!hong);
    const ng = anh.find((a) => a.ngay)?.ngay || ""; if (ng && (!o("bNgay").value || o("bNgay").value === tuNgay)) o("bNgay").value = tuNgay = ng;
    if (!tuDiu) o("bDiu").checked = anh.some((a) => a.ruc);
    if (anh.length > 4) tich("bRieng").checked = true;
    veXem();
  }
  function xep() {                                     // chia ảnh thành trang
    const chung = { ngay: o("bNgay").value, noi: o("bNoi").value, loi: o("bLoi").value, kieu: o("bKieu").value };
    const rieng = anh.length > 1 && tich("bRieng").checked, nhom = [];
    if (rieng) anh.forEach((a) => nhom.push([a])); else for (let i = 0, k = anh.length > 4 ? 2 : 4; i < anh.length; i += k) nhom.push(anh.slice(i, i + k));
    return nhom.map((g, i) => ({ ...chung, ngay: rieng && chung.ngay === tuNgay ? g[0].ngay : chung.ngay, noi: i ? "" : chung.noi, loi: i ? "" : chung.loi, kieu: g.length > 1 ? "" : chung.kieu || (!i && chung.loi.trim().length > 120 ? "chu" : ""), diu: tuDiu || !rieng ? o("bDiu").checked : g.some((a) => a.ruc), g }));
  }
  async function luu() {
    const muc = mucChon(); if (ban || !muc) return; ban = true; capNhat();
    try {
      let den = muc;
      if (dangSua) { tin("Đang lưu…"); const kq = await viec({ viec: "sua", id: dangSua.id, muc, trang: { ngay: o("bNgay").value, noi: o("bNoi").value, loi: o("bLoi").value, kieu: dangSua.anh.length > 1 ? "" : o("bKieu").value, diu: o("bDiu").checked } }); den += "/" + kq.id; }
      else {
        for (const [i, a] of anh.entries()) {          // ảnh nào gửi xong rồi thì lần thử lại không gửi nữa
          if (a.p) continue; tin(`Đang gửi ảnh ${i + 1}/${anh.length}…`);
          const fd = new FormData(); fd.append("muc", muc); fd.append("lon", a.lon, "lon.jpg"); fd.append("nho", a.nho, "nho.jpg");
          a.p = (await goi("/api/anh", { method: "POST", body: fd })).p;
        }
        tin("Đang dán vào sổ…"); const gon = (a) => ({ p: a.p, r: a.r });
        if (tich("bDai").checked) await viec({ viec: "daidien", anh: gon(anh[0]) });
        else den += "/" + (await viec({ viec: "them", muc, trang: xep().map(({ g, ...t }) => ({ ...t, anh: g.map(gon) })) })).id;
      }
      veLai(den);
    } catch (e) { ban = false; capNhat(); tin(e.message, true); }
  }
  function veLai(den) { try { sessionStorage.setItem("so_toi", den); } catch { /* bỏ qua */ } location.reload(); }

  bang.querySelector("form").addEventListener("submit", (e) => { e.preventDefault(); luu(); });
  bang.querySelector(".dong").addEventListener("click", () => !ban && bang.close());
  bang.addEventListener("cancel", (e) => { if (ban) e.preventDefault(); });
  bang.addEventListener("change", (e) => { if (e.target.id === "bFile") { nhan(e.target.files); e.target.value = ""; } if (e.target.id === "bDiu") tuDiu = true; capNhat(); });
  bang.addEventListener("dragover", (e) => { e.preventDefault(); o("bChon").classList.add("keo"); });
  bang.addEventListener("dragleave", () => o("bChon").classList.remove("keo"));
  bang.addEventListener("drop", (e) => { e.preventDefault(); o("bChon").classList.remove("keo"); nhan(e.dataTransfer.files); });

  // ---------------------------------------------------------------- nút sửa, xóa dưới ảnh phóng to
  function phong(ph) {
    const nut = $("zNut"), id = so?.vao && ph.closest("[data-trang]")?.dataset.trang; nut.hidden = true; nut.replaceChildren(); if (!id) return;
    let muc, t; for (const [m, ds] of Object.entries(so.muc)) for (const x of ds) if (x.id === id) { muc = m; t = x; } if (!t) return;
    const nutMoi = (ten, cls, lam) => { const b = document.createElement("button"); b.type = "button"; b.textContent = ten; b.className = cls; b.onclick = (e) => { e.stopPropagation(); lam(b); }; nut.append(b); };
    nutMoi("Sửa trang này", "", () => { $("zoom").close(); mo(t, muc); });
    nutMoi("Xóa trang này", "xoa", async (b) => {
      if (!b.classList.contains("chac")) { b.classList.add("chac"); b.textContent = t.anh.length > 1 ? `Xóa hẳn ${t.anh.length} ảnh? Bấm lần nữa` : "Xóa hẳn? Bấm lần nữa"; return; }
      b.disabled = true; b.textContent = "Đang xóa…"; try { await viec({ viec: "xoa", id }); veLai(muc); } catch (e) { b.disabled = false; b.textContent = e.message; }
    });
    nut.hidden = false;
  }
  const toi = (() => { try { const v = sessionStorage.getItem("so_toi"); sessionStorage.removeItem("so_toi"); return v ? v.split("/") : null; } catch { return null; } })();
  return { nap, phong, toi, get co() { return !!so; } };
})();
