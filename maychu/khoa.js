// Ai cũng xem được sổ, chỉ thêm, sửa, xóa ảnh mới cần mật khẩu. Đặt biến MAT_KHAU trong phần Environment Variables trên Vercel, ít nhất 8 ký tự.
import { createHash, createHmac, timingSafeEqual } from "node:crypto";

const TEN = "so_vao", HAN = 180 * 24 * 3600;                    // nhớ đăng nhập 180 ngày
const matKhau = () => process.env.MAT_KHAU || "";
const bam = (s) => createHash("sha256").update(s).digest();
const ky = (han) => createHmac("sha256", bam("so-ky-niem|" + matKhau())).update(String(han)).digest("base64url");
const bang = (a, b) => timingSafeEqual(bam(a), bam(b));

export const coMatKhau = () => matKhau().length >= 8;
export const dungMatKhau = (s) => coMatKhau() && typeof s === "string" && bang(s, matKhau());
export function theMoi() {
  const han = Math.floor(Date.now() / 1000) + HAN;
  return `${TEN}=${han}.${ky(han)}; Path=/; Max-Age=${HAN}; HttpOnly; Secure; SameSite=Lax`;
}
export function daVao(request) {                                // đổi mật khẩu thì mọi máy phải nhập lại
  if (!coMatKhau()) return false;
  const the = (request.headers.get("cookie") || "").split(/;\s*/).find((c) => c.startsWith(TEN + "="));
  const [han, chuKy] = (the || "").slice(TEN.length + 1).split(".");
  return /^\d+$/.test(han) && +han > Date.now() / 1000 && !!chuKy && bang(chuKy, ky(han));
}

export const tra = (status, data) => Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
export const coKho = () => !!(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);
// Bọc mỗi cổng: ghi dữ liệu thì phải có mật khẩu và phải từ chính trang này
export const cong = (lam, { ghi = false } = {}) => async (request) => {
  if (ghi) {
    if (!daVao(request)) return tra(401, { loi: "Bạn chưa nhập mật khẩu." });
    let goc = ""; try { goc = new URL(request.headers.get("origin")).host; } catch { /* không có origin */ }
    if (goc !== (request.headers.get("host") || new URL(request.url).host)) return tra(403, { loi: "Yêu cầu không đến từ trang sổ." });
  }
  if (!coKho()) return tra(503, { loi: "Chưa nối kho ảnh Vercel Blob với dự án này." });
  try { return await lam(request); }
  catch (e) { if (e.cho) return tra(e.ma, { loi: e.message }); console.error(e); return tra(500, { loi: "Kho ảnh đang gặp trục trặc, bạn thử lại nhé." }); }
};
export const loi = (message, ma = 400) => Object.assign(new Error(message), { cho: true, ma });
