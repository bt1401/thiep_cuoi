// Dán toàn bộ file này vào Google Sheet -> Extensions -> Apps Script.
// Cột: thời gian · danh xưng · họ tên · tham dự · số người · lời chúc · bên nhà · loại

function doPost(e) {
  var d = JSON.parse(e.postData.contents);
  SpreadsheetApp.getActiveSheet().appendRow([
    new Date(), d.title, d.name, d.attend, d.guests, d.message, d.side, d.type || "rsvp"
  ]);
  return ContentService.createTextOutput("ok");
}

// Trả danh sách lời chúc (mới nhất trước) cho sổ lưu bút: ai mở thiệp cũng thấy.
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
