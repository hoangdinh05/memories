// Danh sách trang của sổ, nằm trong file so.json của kho. Dạng: { muc: { "ban-than": [trang, ...] }, daiDien: { p, r } | null }
import { randomBytes } from "node:crypto";
import { del, get, put } from "@vercel/blob";
import { coKho, coMatKhau, cong, daVao, loi, tra } from "../maychu/khoa.js";

const FILE = "so.json";
async function doc() {
  const r = await get(FILE, { access: "private", useCache: false });
  if (r?.statusCode !== 200) return { so: { muc: {}, daiDien: null }, dau: null };
  return { so: await new Response(r.stream).json(), dau: r.blob.etag };
}
// Đọc, sửa, ghi. Nếu máy khác vừa ghi trước thì đọc lại rồi sửa trên bản mới, không ghi đè lên nhau
async function sua(lam) {
  for (let lan = 0; ; lan++) {
    const { so, dau } = await doc(), kq = await lam(so);
    try {
      await put(FILE, JSON.stringify(so), { access: "private", contentType: "application/json", ...(dau ? { allowOverwrite: true, ifMatch: dau } : {}) });
      return kq;
    } catch (e) { if (lan >= 4) throw e; await new Promise((r) => setTimeout(r, 80 + Math.random() * 250)); }
  }
}
const chu = (v, dai) => String(v ?? "").replace(/\r/g, "").trim().slice(0, dai);
const tenMuc = (v) => { if (typeof v !== "string" || !/^[a-z0-9-]{1,40}$/.test(v)) throw loi("Mục không hợp lệ."); return v; };
function anh(a) {
  if (!a || !/^anh\/[a-z0-9-]{1,40}\/[a-f0-9]{20}\.jpg$/.test(a.p)) throw loi("Ảnh không hợp lệ.");
  return { p: a.p, r: Math.min(5, Math.max(.2, +a.r || 1)) };
}
const loiViet = (t) => ({ ngay: chu(t.ngay, 40), noi: chu(t.noi, 40), loi: chu(t.loi, 600), kieu: ["tran", "chu"].includes(t.kieu) ? t.kieu : "", diu: !!t.diu });
const xoaAnh = (ds) => ds.length && del(ds.flatMap((a) => [a.p, a.p.replace(".jpg", "-nho.jpg")])).catch((e) => console.error("Chưa xóa được ảnh cũ", e));
const cuaMuc = (so, m) => (Object.hasOwn(so.muc, m) ? so.muc[m] : []);
const tim = (so, id) => { for (const [m, ds] of Object.entries(so.muc)) { const i = ds.findIndex((t) => t.id === id); if (i >= 0) return { m, ds, i }; } throw loi("Trang này không còn trong sổ.", 404); };

const VIEC = {
  them: (b) => {
    const m = tenMuc(b.muc), ds = Array.isArray(b.trang) ? b.trang : [];
    if (!ds.length || ds.length > 60) throw loi("Chưa có ảnh nào.");
    const moi = ds.map((t) => { if (!Array.isArray(t.anh) || !t.anh.length || t.anh.length > 4) throw loi("Mỗi trang cần từ 1 đến 4 ảnh."); return { id: randomBytes(6).toString("hex"), anh: t.anh.map(anh), ...loiViet(t) }; });
    return sua((so) => { so.muc[m] = [...cuaMuc(so, m), ...moi]; return { id: moi[0].id }; });
  },
  sua: (b) => {
    const m = tenMuc(b.muc), moi = loiViet(b.trang || {});
    return sua((so) => { const k = tim(so, b.id), t = { ...k.ds[k.i], ...moi }; if (k.m === m) k.ds[k.i] = t; else { k.ds.splice(k.i, 1); so.muc[m] = [...cuaMuc(so, m), t]; } return { id: t.id }; });
  },
  xoa: async (b) => {
    const bo = await sua((so) => { const k = tim(so, b.id); return k.ds.splice(k.i, 1)[0]; });
    await xoaAnh(bo.anh); return { ok: true };
  },
  daidien: async (b) => {
    const a = anh(b.anh), cu = await sua((so) => { const c = so.daiDien; so.daiDien = a; return c; });
    if (cu) await xoaAnh([cu]); return { ok: true };
  },
};
const xem = (request, so) => tra(200, { ...so, vao: daVao(request), khoa: coMatKhau(), kho: coKho() });
const coSo = cong(async (request) => xem(request, (await doc()).so));
export const GET = (request) => (coKho() ? coSo(request) : xem(request, { muc: {}, daiDien: null }));      // chưa nối kho thì sổ vẫn mở với trang mẫu
export const POST = cong(async (request) => {
  const b = await request.json().catch(() => ({})) || {};
  if (!Object.hasOwn(VIEC, b.viec)) throw loi("Không hiểu yêu cầu.");
  return tra(200, await VIEC[b.viec](b));
}, { ghi: true });
