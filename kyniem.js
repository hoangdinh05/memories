// CHỈ CẦN SỬA FILE NÀY. Ảnh bỏ vào thư mục "anh/<tên mục>", rồi ghi đúng tên file ở dưới.
// Trang nào chưa có ảnh thì sổ tự dùng tranh mẫu.
window.SO = {
  tenThe: "Memories",              // tên trên thẻ trình duyệt
  ten: "Những ngày đã qua",        // tên ép nhũ trên bìa
  phuDe: "sổ tay của Miah",        // dòng nhỏ dưới tên
  loiKet: "Còn nhiều trang trống phía sau.",

  mauBia: "#0f6354",               // màu vải bìa, xanh ngọc (thử: #0b3d42 ngọc đêm, #1c8f79 ngọc sáng, #3b2f78 tím độ kiếp)
  mauRuyBang: "#e8b64c",           // ruy băng và dây chun

  hieuUng: true,                   // ảnh rơi xuống trang, băng keo dán, chữ viết dần
  bongLa: true,                    // bóng cành đào đung đưa
  tieng: true,                     // tiếng lật giấy, dán ảnh

  // MỖI MỤC LÀ MỘT DẤU TRANG. Thêm, bớt, đổi thứ tự thoải mái (đẹp nhất là 3 đến 6 mục).
  // icon: nguoi (ngồi thiền), giadinh, nha (mái đình), denlong, doihac, banbe, duoitrang (đôi bạn dưới trăng), holy (hồ ly), chan (dấu chân),
  //       nui, tim, sao, maybay, doan, sach, nhac, mayanh
  // lua: màu dải lụa làm dấu trang, nên chọn màu trầm. mau: màu nền giấy của mục
  // canh: tranh giấy cắt mở đầu mục. Có sẵn "sonmon" (sơn môn), "kiemdao" (đôi bạn dưới trăng), "linhthu" (linh thú), "vanhai" (biển mây).
  //       Tranh cũ vẫn còn: "pho", "trai", "meo", "nui". Bỏ trống thì dùng tranh hợp với icon, hoặc giấy hoa văn theo màu mục
  //
  // MỖI DÒNG TRONG "trang" LÀ MỘT TRANG GIẤY:
  //   anh : "anh/ban-be/1.jpg"             một ảnh
  //         ["anh/...", "anh/..."]         hai ảnh chồng góc, ba ảnh trở lên thành cuộn phim
  //   ngay, noi, loi : ngày, địa điểm (in lên tấm vé), lời viết. Bỏ trống mục nào cũng được. Xuống dòng bằng \n
  //   kieu: "tran"  ảnh tràn cả trang      kieu: "chu"  ảnh nhỏ kẹp trên giấy vở, nhiều chữ
  //   diu : true thì ảnh bớt rực một chút, dành cho ảnh nhiều màu neon, hồng, vàng chói. Bấm phóng to vẫn thấy màu thật
  //   dan : sticker muốn dán, ví dụ "meo" hoặc ["cafe", "tem"]. Không ghi thì tự chọn, "khong" là không dán.
  //         but (Thiên Nguyên Bút), thuong (thương rồng), rong (rồng), phuong (phượng hoàng), tra (ấm trà), anhdao, hac, thap, denlong, may (mây),
  //         cafe, mayanh, tainghe, cassette, nha, pho, non, banhchung, trasua, leu, guitar, maybay,
  //         meo, cho, chan, ca, nui, hoasu, thuyen, bando, tem (tem thư), dau (dấu bưu điện)
  muc: [
    {
      id: "ban-than", ten: "Bản thân", icon: "nguoi", mau: "#8fe0c4", lua: "#1c7464",
      // mục có "hoSo" thì trang đầu là trang giới thiệu
      hoSo: {
        anh: "anh/ban-than/dai-dien.jpg",
        ten: "Miah",
        dong: [["đang ở", "ghi vào đây"], ["đang thích", "ghi vào đây"], ["muốn thử", "ghi vào đây"]],
        loi: "Vài tấm ảnh, vài dòng ngắn,\nđể sau này còn nhớ.",
      },
      trang: [
        { anh: "anh/ban-than/1.jpg", ngay: "tháng 10, 2025", noi: "tên nơi đó", loi: "Viết vài dòng về mình hôm đó." },
        { anh: "anh/ban-than/2.jpg", kieu: "chu", ngay: "ghi ngày ở đây", loi: "Trang này dành cho chuyện dài hơn một chút. Ảnh nhỏ lại, chữ nhiều lên, kể được cả buổi tối hôm đó đang nghĩ gì, nghe bài nào, vì sao vẫn chưa chịu đi ngủ." },
        { anh: ["anh/ban-than/3.jpg", "anh/ban-than/4.jpg"], diu: true, ngay: "ghi ngày ở đây", loi: "Hai tấm này chụp hôm nào nhỉ?" },
        { anh: "anh/ban-than/5.jpg", ngay: "ghi ngày ở đây", loi: "Viết vài dòng về tối hôm đó." },
      ],
    },
    {
      id: "gia-dinh", ten: "Gia đình", icon: "giadinh", mau: "#f0cc78", lua: "#96733a", canh: "sonmon", moTa: "Nơi lúc nào cũng có cơm.",
      trang: [
        { anh: ["anh/gia-dinh/1.jpg", "anh/gia-dinh/2.jpg"], ngay: "tháng 2, 2026", noi: "ở nhà", loi: "Cùng một con phố,\nlúc chiều và lúc tối." },
        { anh: "anh/gia-dinh/3.jpg", ngay: "tháng 4, 2026", loi: "Chiếc xe đạp vẫn dựng ở chỗ cũ." },
      ],
    },
    {
      id: "ban-be", ten: "Bạn bè", icon: "doihac", mau: "#4fb99a", lua: "#3d6a4c", canh: "kiemdao", moTa: "Những người làm ngày thường bớt thường.",
      trang: [
        { anh: ["anh/ban-be/1.jpg", "anh/ban-be/2.jpg", "anh/ban-be/3.jpg"], ngay: "tháng 5, 2026", loi: "Ba khung hình,\nmột đêm không ngủ." },
        { anh: "anh/ban-be/4.jpg", ngay: "tháng 6, 2026", noi: "bên hồ", loi: "Hôm đó ai trả tiền?" },
        { anh: "anh/ban-be/5.jpg", kieu: "tran", ngay: "tháng 6, 2026", loi: "Trăng lên lúc nào không hay." },
        { anh: "anh/ban-be/6.jpg", ngay: "tháng 7, 2026", loi: "Dựng lều mất hai tiếng, ngủ được bốn mươi phút." },
      ],
    },
    {
      id: "thu-cung", ten: "Thú cưng", icon: "holy", mau: "#f5a9bd", lua: "#86434a", canh: "linhthu", moTa: "Chủ nhân thật sự của căn nhà.",
      trang: [
        { anh: "anh/thu-cung/1.jpg", ngay: "tháng 8, 2026", noi: "bờ tường sau nhà", loi: "Ngày nào cũng ngồi đây, đúng giờ này." },
        { anh: ["anh/thu-cung/2.jpg", "anh/thu-cung/4.jpg"], ngay: "tháng 9, 2026", loi: "Một đứa đi tuần, một đứa đợi cơm." },
      ],
    },
    {
      id: "phong-canh", ten: "Phong cảnh", icon: "nui", mau: "#7cc9d6", lua: "#2f5f7c", canh: "vanhai", moTa: "Những chỗ đã đứng lại lâu hơn dự định.",
      trang: [
        { anh: "anh/phong-canh/1.jpg", kieu: "tran", ngay: "tháng 5, 2025", noi: "tên nơi đó", loi: "Không cần nói gì thêm." },
        { anh: "anh/phong-canh/2.jpg", ngay: "tháng 11, 2026", noi: "tên nơi đó", loi: "Trời lạnh, đi sớm,\nđáng dậy." },
      ],
    },
  ],
};
