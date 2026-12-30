import { coMatKhau, dungMatKhau, theMoi, tra } from "../maychu/khoa.js";

export async function POST(request) {
  if (!coMatKhau()) return tra(503, { loi: "Sổ chưa được đặt mật khẩu." });
  const { matKhau } = await request.json().catch(() => ({}));
  if (!dungMatKhau(matKhau)) { await new Promise((r) => setTimeout(r, 900)); return tra(401, { loi: "Mật khẩu chưa đúng." }); }
  const r = tra(200, { ok: true }); r.headers.append("Set-Cookie", theMoi()); return r;
}
