// Chưa nhập mật khẩu thì mọi trang đều dẫn về vao.html. Cổng trong /api tự kiểm tra lấy.
import { coMatKhau, daVao } from "./maychu/khoa.js";

export const config = { runtime: "nodejs", matcher: "/((?!api/|hinh/|font/|css/).*)" };

export default function middleware(request) {
  const url = new URL(request.url);
  if (url.pathname === "/vao.html" || daVao(request)) return new Response(null, { headers: { "x-middleware-next": "1" } });
  return new Response(null, { status: 302, headers: { Location: coMatKhau() ? "/vao.html" : "/vao.html?thieu", "Cache-Control": "no-store" } });
}
