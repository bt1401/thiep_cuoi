# Thiệp cưới online

Thiệp cưới một trang, tối ưu cho điện thoại. HTML/CSS/JS thuần — không cần build, không có dependency.

## Xem thử

```bash
python3 -m http.server 8080
# mở http://localhost:8080
```

(Mở thẳng `index.html` bằng trình duyệt cũng được.)

## Sửa nội dung

Mọi thứ nằm trong **`config.js`** (thông tin đã điền theo thiệp in trong `image_thiep/`): tên cô dâu
chú rể, cha mẹ hai bên, lời mời, hai sự kiện `ceremony` (lễ thành hôn) và `party` (tiệc cưới),
ảnh, câu chuyện, nhạc.

- **Ảnh**: bỏ vào `assets/images/` rồi điền đường dẫn vào `photos` — `hero` (ảnh bìa dọc),
  `bride`, `groom` (chân dung 3:4), `story` (ảnh đôi dọc), `gallery` (ảnh 1 và 8 nằm ngang, còn lại dọc).
  Để trống thì hiện khung giữ chỗ "N & Q". Nên nén còn ~300KB mỗi ảnh.
- Ngày âm lịch (`lunar`) nhập tay — đổi ngày thì nhớ đổi dòng này. Thứ trong tuần tự tính.
- Đếm ngược, lịch và bản đồ nhúng lấy theo `party`; bản đồ tìm theo `mapQuery`.
- `story.items`: thêm các câu hỏi – trả lời nếu muốn có phần phỏng vấn; để trống thì chỉ hiện đoạn dẫn + ảnh.
- Nhạc: bỏ vào `assets/music/`, điền vào `music`. Nhạc chỉ phát sau lần chạm đầu tiên của khách
  (trình duyệt chặn autoplay).
- **Bộ màu**: `theme` = `"emerald"` (xanh lục bảo + vàng), `"burgundy"` (đỏ rượu vang + vàng) hoặc `"noir"` (đen than + vàng).
  Xem thử nhanh: thêm `?theme=burgundy` vào link. Muốn tự pha màu thì sửa các biến ở đầu `styles.css`.
- **Màn "Mở thiệp"**: `gate: false` để tắt.
- **Mừng cưới**: điền `gifts` (ngân hàng, số tài khoản, chủ tài khoản, ảnh QR) thì phần này mới hiện.

## Ghi tên khách mời

Thêm `?to=` vào link để tên khách hiện trên dòng chấm ở bìa (và điền sẵn vào form xác nhận):

```
https://ten-mien-cua-ban/?to=Anh+Tuấn+và+gia+đình
```

## Nhận xác nhận tham dự (RSVP)

Mặc định `rsvpEndpoint` để trống: form chỉ lưu trên máy của khách, **bạn không nhận được gì**.
Muốn gom về Google Sheet:

1. Tạo Google Sheet → Extensions → Apps Script, dán:

   ```js
   function doPost(e) {
     var d = JSON.parse(e.postData.contents);
     SpreadsheetApp.getActiveSheet().appendRow([new Date(), d.name, d.attend, d.message]);
     return ContentService.createTextOutput("ok");
   }
   ```
2. Deploy → New deployment → Web app → *Execute as: Me*, *Who has access: Anyone*.
3. Dán URL `/exec` vào `rsvpEndpoint` trong `config.js`.

## Đưa lên mạng

Thư mục này là site tĩnh — kéo thả lên Netlify / Cloudflare Pages / Vercel, hoặc bật GitHub Pages.

## Cấu trúc

```
index.html   ảnh bìa → lời mời + hai họ → câu chuyện → album → save the date → lịch trình → địa điểm → đếm ngược + RSVP
styles.css   giao diện
main.js      đổ dữ liệu từ config, cánh hoa rơi, thả tim, đếm ngược, lịch, bản đồ, album, nhạc, RSVP
config.js    nội dung thiệp
assets/      ảnh và nhạc
image_thiep/ ảnh chụp thiệp in (tham khảo, không dùng trên web — không cần đưa lên mạng)
```
