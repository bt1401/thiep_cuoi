# Thiệp cưới online

Thiệp cưới một trang, tối ưu cho điện thoại. HTML/CSS/JS thuần — không cần build, không có dependency.

## Xem thử

```bash
python3 -m http.server 8080
# mở http://localhost:8080
```

(Mở thẳng `index.html` bằng trình duyệt cũng được.)

## Sửa nội dung

Mọi thứ nằm trong **`config.js`**: tên cô dâu chú rể, cha mẹ hai bên, lời mời, tiệc cưới
(`party`), ảnh, câu chuyện, nhạc, trang phục, liên hệ.
Phần nào để trống / để mảng rỗng thì phần đó **tự ẩn** khỏi thiệp.

Tiêu đề các mục ("Thiệp mời cưới", "Chuyện chúng mình", "Album ảnh", "Ngày chung đôi",
"Địa điểm", "Trang phục", "Sổ lưu bút", "Mừng cưới", "Liên hệ") nằm thẳng trong `index.html` —
sửa ở đó nếu muốn đổi chữ.

- **Ảnh**: bỏ vào `assets/images/` rồi điền đường dẫn vào `photos` — `hero` (ảnh bìa dọc),
  `heroWide` (ảnh bìa ngang cho máy tính), `bride`, `groom` (chân dung 3:4), `story` (ảnh đôi dọc),
  `gallery` (ảnh 1 và 8 nằm ngang, còn lại dọc). Để trống thì hiện khung giữ chỗ "N & Q".
  Nên dùng **WebP**, nén còn ~300KB mỗi ảnh.
- **Ngày âm lịch tự tính** (`lunar.js`) — đổi ngày dương là dòng âm lịch tự đổi theo.
  Muốn ghi đè thì thêm `lunar: "Tức ngày …"` vào `party`.
- Đếm ngược, lịch tháng và bản đồ nhúng đều lấy theo `party`; bản đồ tìm theo `mapQuery`.
  Qua ngày cưới, đếm ngược tự đổi thành `countdownToday` rồi `countdownDone`.
  Nút "Lưu vào lịch" sinh sẵn link Google Lịch và file `.ics` cho iPhone / Outlook.
- `story.timeline`: dòng thời gian chuyện tình yêu (`{ date, title, text }`).
  `story.items`: các câu hỏi – trả lời kiểu phỏng vấn. Để trống cái nào thì cái đó ẩn.
- `dresscode`: `note` + `colors` (mã màu) → hiện phần Trang phục với các chấm màu.
- `travel`: hướng dẫn gửi xe / đi lại, hiện dưới địa chỉ ở phần Địa điểm.
- `contacts`: số điện thoại ngày cưới, kèm nút gọi và nút sao chép.
- **Mừng cưới**: điền `gifts` (ngân hàng, số tài khoản, chủ tài khoản, ảnh QR) thì phần này mới hiện.
- **Lời chúc mẫu** (`wishSamples`): khách bấm một phát là điền sẵn vào ô lời chúc.
- Nhạc: bỏ vào `assets/music/`, điền vào `music`. Nhạc vào êm dần, và chỉ phát sau khi khách
  bấm "Mở thiệp" hoặc chạm lần đầu (trình duyệt chặn autoplay).
- **Bộ màu**: `theme` = `"mocha"` (nâu sữa + be — đang dùng), `"emerald"` (xanh lục bảo + vàng),
  `"burgundy"` (đỏ rượu vang + vàng) hoặc `"noir"` (đen than + vàng).
  Xem thử nhanh: thêm `?theme=emerald` vào link.

  Toàn bộ màu đi qua biến CSS ở đầu `styles.css`. Muốn tự pha bộ màu mới thì copy khối
  `html[data-theme="mocha"]` rồi đổi tên và đổi giá trị — không phải sửa chỗ nào khác.
  Nhớ đổi cả `theme-color` và màu favicon trong `index.html` cho khớp.

  | Biến | Mocha | Vai trò |
  |---|---|---|
  | `--paper` | `#efe4d8` | nền chính |
  | `--paper-deep` | `#e5d6c7` | nền phụ (mảng xen kẽ) |
  | `--olive` / `--ph-end` | `#ac8c75` | hoạ tiết, lá, khung giữ chỗ ảnh |
  | `--primary` | `#624b3d` | chữ tiêu đề + mảng nền tối |
- **Màn "Mở thiệp"**: `gate: false` để tắt (hoặc `?gate=0` trên link).
- **Hai nút nổi ở đáy màn hình**: góc trái là bật/tắt nhạc, góc phải là nút ba gạch mở mục lục
  (Thiệp mời · Gửi lời chúc · Xác nhận tham dự · Mừng cưới). Mục nào trỏ tới phần đang ẩn
  thì tự biến mất khỏi mục lục. Cả hai nút chỉ hiện sau khi khách cuộn qua bìa thiệp.

## Ảnh xem trước khi gửi qua Zalo / Messenger

Zalo, Messenger, Facebook **không chạy JavaScript**, nên phải sửa thẳng trong `index.html`
(không phải `config.js`): các thẻ `og:url` và `og:image` ở đầu file. Sau khi deploy, đổi thành
**đường dẫn đầy đủ**:

```html
<meta property="og:url"   content="https://ten-mien-cua-ban/">
<meta property="og:image" content="https://ten-mien-cua-ban/assets/images/og.jpg">
```

Ảnh `og.jpg` nên là ảnh ngang **1200×630**. Sửa xong nhớ xoá cache link bằng
[Facebook Sharing Debugger](https://developers.facebook.com/tools/debug/).

## Ghi tên khách mời

Thêm `?to=` vào link để tên khách hiện trên màn mở thiệp, trong lời mời, và điền sẵn vào form xác nhận:

```
https://ten-mien-cua-ban/?to=Anh+Tuấn+và+gia+đình
```

### Khách nhà trai / nhà gái

Thêm `?side=groom` hoặc `?side=bride`:

- họ nhà tương ứng được xếp lên trước ở phần lời mời;
- màn mở thiệp hiện nhãn trong `sideLabels`;
- thông tin `side` được gửi kèm khi khách xác nhận tham dự.

```
https://ten-mien-cua-ban/?to=Anh+Tuấn&side=groom
```

## Xác nhận tham dự (RSVP) + sổ lưu bút

Mặc định `rsvpEndpoint` để trống: form chỉ lưu trên máy của khách, **bạn không nhận được gì**,
và sổ lưu bút chỉ hiện những lời chúc khai báo sẵn trong `wishes`.

Muốn gom về Google Sheet **và** hiện lời chúc của khách lên thiệp:

1. Tạo Google Sheet → Extensions → Apps Script, dán:

   ```js
   // Ghi xác nhận tham dự xuống Sheet
   function doPost(e) {
     var d = JSON.parse(e.postData.contents);
     SpreadsheetApp.getActiveSheet().appendRow([
       new Date(), d.title, d.name, d.attend, d.guests, d.message, d.side, d.type || "rsvp"
     ]);
     return ContentService.createTextOutput("ok");
   }

   // Trả lời chúc về cho sổ lưu bút trên thiệp
   function doGet(e) {
     var rows = SpreadsheetApp.getActiveSheet().getDataRange().getValues();
     var out = [];
     for (var i = rows.length - 1; i >= 0 && out.length < 60; i--) {
       var title = rows[i][1], name = rows[i][2], message = rows[i][5];
       if (!name || !message) continue;
       out.push({ name: (title ? title + " " : "") + name, message: String(message) });
     }
     return ContentService
       .createTextOutput(JSON.stringify(out))
       .setMimeType(ContentService.MimeType.JSON);
   }
   ```
2. Deploy → New deployment → Web app → *Execute as: Me*, *Who has access: Anyone*.
3. Dán URL `/exec` vào `rsvpEndpoint` trong `config.js`.

Cột trong Sheet theo thứ tự: thời gian · danh xưng · họ tên · tham dự · số người · lời chúc · bên nhà · loại (`rsvp` hoặc `wish`). Xác nhận tham dự và gửi lời chúc là hai form riêng nên thành hai dòng riêng; dòng `wish` để trống cột tham dự/số người.

> Mỗi lần sửa code Apps Script phải **Deploy → Manage deployments → Edit → New version**,
> nếu không URL `/exec` vẫn chạy bản cũ.

## Đưa lên mạng

Thư mục này là site tĩnh — kéo thả lên Netlify / Cloudflare Pages / Vercel, hoặc bật GitHub Pages.

## Cấu trúc

```
index.html   bìa thiệp → lời mời + hai họ → chuyện chúng mình → album ảnh → ngày chung đôi
             → địa điểm → trang phục → xác nhận tham dự → sổ lưu bút → mừng cưới → liên hệ
styles.css   giao diện (toàn bộ màu nằm ở các biến đầu file)
main.js      đổ dữ liệu từ config, cánh hoa rơi, đếm ngược, lịch tháng, bản đồ, album,
             nhạc, RSVP, sổ lưu bút, mục lục nút ba gạch
lunar.js     đổi dương lịch → âm lịch (thuật toán Hồ Ngọc Đức)
config.js    nội dung thiệp
assets/      ảnh và nhạc
```
