/*
 * Toàn bộ nội dung thiệp nằm ở đây — sửa file này là đủ, không cần đụng vào HTML/CSS/JS.
 * Thông tin lấy theo thiệp in (thư mục image_thiep/).
 * Ảnh đặt trong assets/images/, nhạc đặt trong assets/music/.
 * Để trống ("") đường dẫn ảnh thì thiệp hiển thị khung giữ chỗ.
 */
window.WEDDING = {
  // Bộ màu: "emerald" (xanh lục bảo + vàng), "burgundy" (đỏ rượu vang + vàng), "noir" (đen than + vàng).
  // Xem thử nhanh không cần sửa file: thêm ?theme=burgundy vào link.
  theme: "emerald",

  // Màn "Mở thiệp" khi khách vừa vào. Đặt false để vào thẳng thiệp.
  gate: true,

  // Thứ tự trên thiệp: cô dâu trước, chú rể sau
  bride: { full: "Trần Thị Thuý Nga", name: "Thuý Nga", short: "Nga", role: "Cô dâu" },
  groom: { full: "Lê Ngọc Quân", name: "Ngọc Quân", short: "Quân", role: "Chú rể" },

  // Thứ tự hiển thị: trái → phải. `who` trỏ tới ảnh chân dung tương ứng (bride / groom).
  families: [
    { label: "Nhà gái", father: "Ông Trần Tuấn Anh", mother: "Bà Nguyễn Thị Kim Chi", who: "bride" },
    { label: "Nhà trai", father: "Ông Lê Ngọc Thanh", mother: "Bà Đào Thị Lan", who: "groom" },
  ],

  invitation: {
    heading: "Trân trọng kính mời",
    body: "Gia đình chúng tôi trân trọng kính mời Quý vị cùng gia đình tới dự buổi tiệc thân mật mừng lễ vu quy của hai con chúng tôi",
    closing: "Sự hiện diện của Quý vị là niềm vinh hạnh và niềm vui lớn của gia đình chúng tôi.",
    welcome: "Rất hân hạnh được đón tiếp!",
  },

  /*
   * Hai sự kiện trên thiệp. Giờ địa phương (GMT+7), định dạng ISO: YYYY-MM-DDTHH:mm
   * Ngày âm lịch nhập tay — đổi ngày thì nhớ đổi dòng `lunar`. Thứ trong tuần tự tính.
   * Đếm ngược, lịch và bản đồ lấy theo `party`.
   */
  party: {
    title: "Tiệc cưới",
    date: "2027-01-05T11:00",
    lunar: "Tức ngày 28 tháng 11 năm Bính Ngọ",
    kind: "Trung tâm Tiệc cưới – Hội nghị",
    place: "Mipec Palace",
    hall: "Sảnh tầng 2",
    address: "Số 229 Tây Sơn, Phường Kim Liên, Hà Nội",
    mapQuery: "Mipec Palace, 229 Tây Sơn, Hà Nội",
  },
  ceremony: {
    title: "Lễ thành hôn",
    date: "2026-12-24T08:00",
    lunar: "Tức ngày 16 tháng 11 năm Bính Ngọ",
    place: "Tư gia nhà gái",
    address: "Số 22a, Ngõ 538 Đường Láng, Phường Láng, TP. Hà Nội",
    mapQuery: "22a Ngõ 538 Đường Láng, Hà Nội",
  },

  photos: {
    hero: "",     // ảnh bìa tràn màn hình (dọc, nên 3:4 hoặc 9:16)
    heroWide: "", // ảnh bìa ngang cho màn hình máy tính (16:9). Để trống thì dùng `hero`.
    bride: "",    // chân dung cô dâu (dọc 3:4)
    groom: "",    // chân dung chú rể (dọc 3:4)
    story: "",    // ảnh đôi ở phần "Our Story" (dọc)
    // Album: ảnh 1 và 8 nằm ngang, còn lại dọc. Thêm bớt tuỳ ý.
    gallery: ["", "", "", "", "", "", "", ""],
  },

  // Phần "Our Story": đoạn dẫn + (không bắt buộc) các câu hỏi – trả lời của hai người.
  story: {
    teaser: "Trước ngày về chung một nhà, chúng mình muốn lưu lại đôi dòng về hành trình của hai đứa.",
    // VD: { q: "Lần đầu gặp nhau?", bride: "…", groom: "…" }
    items: [],
  },

  // Hộp mừng cưới (không bắt buộc) — điền số tài khoản hoặc ảnh QR thì phần này mới hiện.
  giftNote: "Sự hiện diện của bạn là món quà quý nhất. Nếu muốn gửi thêm lời chúc phúc, bạn có thể gửi tại đây.",
  gifts: [
    { label: "Cô dâu", bank: "", account: "", holder: "", qr: "" },
    { label: "Chú rể", bank: "", account: "", holder: "", qr: "" },
  ],

  // Đường dẫn file nhạc nền, VD "assets/music/song.mp3". Để trống thì ẩn nút nhạc.
  music: "assets/music/thiepcuoi.mp3",

  /*
   * RSVP: dán URL nhận dữ liệu (VD Google Apps Script Web App ghi vào Google Sheet — xem README).
   * Để trống thì xác nhận chỉ lưu trên trình duyệt của khách (localStorage) — KHÔNG gửi về cho bạn.
   */
  rsvpEndpoint: "",
};
