// GET để xem ảnh trong kho, POST để thêm một ảnh (kèm bản nhỏ dùng trên trang giấy).
import { randomBytes } from "node:crypto";
import { get, put } from "@vercel/blob";
import { cong, loi, tra } from "../maychu/khoa.js";

export const GET = cong(async (request) => {
  const p = new URL(request.url).searchParams.get("p") || "";
  if (!/^anh\/[a-z0-9-]{1,40}\/[a-f0-9]{20}(-nho)?\.jpg$/.test(p)) throw loi("Tên ảnh không hợp lệ.");
  const r = await get(p, { access: "private" });
  if (r?.statusCode !== 200) throw loi("Không thấy ảnh này.", 404);
  return new Response(r.stream, { headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=31536000, immutable", "CDN-Cache-Control": "max-age=3600", "X-Content-Type-Options": "nosniff" } });
});

async function jpeg(f, toiDa) {
  if (!f || typeof f.arrayBuffer !== "function" || !f.size || f.size > toiDa) throw loi("Ảnh trống hoặc quá lớn.");
  const b = Buffer.from(await f.arrayBuffer());
  if (b[0] !== 0xff || b[1] !== 0xd8 || b[2] !== 0xff) throw loi("Đây không phải ảnh JPG.");
  return b;
}
export const POST = cong(async (request) => {
  const form = await request.formData().catch(() => { throw loi("Không đọc được ảnh gửi lên."); }), muc = String(form.get("muc") || "");
  if (!/^[a-z0-9-]{1,40}$/.test(muc)) throw loi("Mục không hợp lệ.");
  const lon = await jpeg(form.get("lon"), 3.4e6), nho = await jpeg(form.get("nho"), 9e5), goc = `anh/${muc}/${randomBytes(10).toString("hex")}`;
  const o = { access: "private", contentType: "image/jpeg" };
  await Promise.all([put(goc + ".jpg", lon, o), put(goc + "-nho.jpg", nho, o)]);
  return tra(200, { p: goc + ".jpg" });
}, { ghi: true });
