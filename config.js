/*
 * Toàn bộ nội dung thiệp nằm ở đây — sửa file này là đủ, không cần đụng vào HTML/CSS/JS.
 * Thông tin lấy theo thiệp in (thư mục image_thiep/).
 * Ảnh đặt trong assets/images/, nhạc đặt trong assets/music/.
 * Để trống ("") đường dẫn ảnh thì thiệp hiển thị khung giữ chỗ.
 * Phần nào để trống / để mảng rỗng thì phần đó tự ẩn khỏi thiệp.
 */
window.WEDDING = {
  // Bộ màu: "mocha" (nâu sữa + be), "emerald" (xanh lục bảo + vàng),
  // "burgundy" (đỏ rượu vang + vàng), "noir" (đen than + vàng).
  // Xem thử nhanh không cần sửa file: thêm ?theme=emerald vào link.
  theme: "mocha",

  // Màn "Mở thiệp" khi khách vừa vào. Đặt false để vào thẳng thiệp.
  gate: true,

  // Thứ tự trên thiệp: cô dâu trước, chú rể sau
  bride: { full: "Trần Thị Thuý Nga", name: "Thuý Nga", short: "Nga", role: "Cô dâu" },
  groom: { full: "Lê Ngọc Quân", name: "Ngọc Quân", short: "Quân", role: "Chú rể" },

  // Thứ tự hiển thị: trái → phải. `who` trỏ tới ảnh chân dung tương ứng (bride / groom).
  // Mở link kèm ?side=groom (hoặc ?side=bride) thì họ nhà đó được xếp trước.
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

  // Nhãn hiện trên màn mở thiệp khi link có ?side=…  Để trống thì không hiện gì.
  sideLabels: { bride: "Khách nhà gái", groom: "Khách nhà trai" },

  /*
   * Tiệc cưới — sự kiện duy nhất trên thiệp.
   * Giờ địa phương (GMT+7), định dạng ISO: YYYY-MM-DDTHH:mm
   * Ngày âm lịch và thứ trong tuần tự tính (xem lunar.js). Muốn ghi đè thì thêm `lunar: "…"`.
   * Đếm ngược, lịch tháng và bản đồ đều lấy theo mục này.
   */
  party: {
    title: "Tiệc cưới",
    date: "2027-01-05T11:00",
    kind: "Trung tâm Tiệc cưới – Hội nghị",
    place: "Mipec Palace",
    hall: "Sảnh tầng 1",
    address: "Số 229 Tây Sơn, Phường Kim Liên, Hà Nội",
    mapQuery: "Mipec Palace, 229 Tây Sơn, Hà Nội",
  },

  photos: {
    hero: "",     // ảnh bìa tràn màn hình (dọc, nên 3:4 hoặc 9:16)
    heroWide: "", // ảnh bìa ngang cho màn hình máy tính (16:9). Để trống thì dùng `hero`.
    bride: "",    // chân dung cô dâu (dọc 3:4)
    groom: "",    // chân dung chú rể (dọc 3:4)
    story: "",    // ảnh đôi ở phần "Our Story" (dọc)
    // Ảnh xem trước khi gửi link qua Zalo/Messenger KHÔNG khai ở đây — sửa thẻ og:image
    // trong index.html, vì các trình thu thập đó không chạy JavaScript.
    // Album: ảnh 1 và 8 nằm ngang, còn lại dọc. Thêm bớt tuỳ ý.
    gallery: ["", "", "", "", "", "", "", ""],
  },

  // Phần "Our Story": đoạn dẫn + dòng thời gian + (không bắt buộc) các câu hỏi – trả lời.
  story: {
    teaser: "Trước ngày về chung một nhà, chúng mình muốn lưu lại đôi dòng về hành trình của hai đứa.",
    // Dòng thời gian — để mảng rỗng thì không hiện.
    timeline: [
      // { date: "20.01.2021", title: "Lần đầu gặp nhau", text: "…" },
    ],
    // VD: { q: "Lần đầu gặp nhau?", bride: "…", groom: "…" }
    items: [],
  },

  // Trang phục gợi ý cho khách. Để `note` trống thì phần này tự ẩn.
  dresscode: {
    note: "",
    // VD: ["#173f35", "#a5824c", "#e8dcc0"]
    colors: [],
  },

  // Hướng dẫn đi lại / gửi xe tại địa điểm tiệc. Để trống thì tự ẩn.
  travel: "",

  // Số điện thoại liên hệ ngày cưới (kèm nút gọi + sao chép). Để mảng rỗng thì tự ẩn.
  contacts: [
    // { label: "Nhà gái", name: "Anh Tuấn Anh", phone: "0901234567" },
  ],

  // Hộp mừng cưới (không bắt buộc) — điền số tài khoản hoặc ảnh QR thì phần này mới hiện.
  giftNote: "Sự hiện diện của bạn là món quà quý nhất. Nếu muốn gửi thêm lời chúc phúc, bạn có thể gửi tại đây.",
  gifts: [
    { label: "Cô dâu", bank: "", account: "", holder: "", qr: "" },
    { label: "Chú rể", bank: "", account: "", holder: "", qr: "" },
  ],

  // Danh xưng gợi ý trong form xác nhận tham dự.
  titles: ["Anh", "Chị", "Em", "Cô", "Chú", "Bác", "Bạn"],

  // Lời chúc mẫu — khách bấm một phát là điền sẵn vào ô lời chúc.
  wishSamples: [
    "Chúc hai bạn trăm năm hạnh phúc, sớm sinh quý tử!",
    "Chúc cô dâu chú rể bách niên giai lão, luôn yêu thương nhau như ngày đầu.",
    "Mừng hạnh phúc hai bạn! Chúc gia đình nhỏ luôn đầy ắp tiếng cười.",
    "Chúc hai bạn một đám cưới thật đẹp và một cuộc hôn nhân còn đẹp hơn thế.",
    "Chúc vợ chồng son luôn thuận hoà, công việc hanh thông, con cái đủ đầy.",
    "Chúc mừng ngày trọng đại! Mong hai bạn mãi nắm tay nhau đi hết chặng đường dài.",
  ],

  // Lời chúc hiện sẵn trong sổ lưu bút (ngoài những lời chúc khách gửi).
  // VD: { name: "Gia đình bác Hùng", message: "Chúc hai cháu trăm năm hạnh phúc!" }
  wishes: [],

  // Dòng chữ thay chỗ đếm ngược khi đã tới ngày / đã qua tiệc.
  countdownToday: "Hôm nay là ngày chung đôi của chúng mình!",
  countdownDone: "Cảm ơn bạn đã đến chung vui cùng chúng mình!",

  // Đường dẫn file nhạc nền, VD "assets/music/song.mp3". Để trống thì ẩn nút nhạc.
  music: "assets/music/doanket.mp3",

  /*
   * RSVP + sổ lưu bút: dán URL Google Apps Script Web App (xem README).
   * Để trống thì xác nhận chỉ lưu trên trình duyệt của khách — KHÔNG gửi về cho bạn,
   * và sổ lưu bút chỉ hiện những lời chúc khai báo sẵn ở `wishes`.
   */
  rsvpEndpoint: "",
};
