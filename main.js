(function () {
  "use strict";

  var W = window.WEDDING;
  var $ = function (id) { return document.getElementById(id); };
  var el = function (tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };
  var pad = function (n) { return String(n).padStart(2, "0"); };
  var WEEKDAYS = ["Chủ Nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];
  var DOW = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"]; // lịch tháng bắt đầu từ thứ Hai
  var qs = { get: function () { return null; } };
  try { qs = new URLSearchParams(location.search); } catch (err) { /* trình duyệt quá cũ */ }
  // Bộ màu: theo config, có thể xem thử nhanh bằng ?theme=mocha|emerald|burgundy|noir
  document.documentElement.dataset.theme = qs.get("theme") || W.theme || "mocha";

  var reduced = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ?side=bride|groom — khách bên nào. Dùng để xếp họ nhà đó lên trước.
  var side = (qs.get("side") || "").toLowerCase();
  if (side !== "bride" && side !== "groom") side = "";
  if (side) document.documentElement.dataset.side = side;

  // "2027-01-05T11:00" → các thành phần ngày giờ (giờ Việt Nam, không phụ thuộc múi giờ máy khách).
  function parse(iso) {
    var p = iso.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/).map(Number);
    return {
      y: p[1], m: p[2], d: p[3],
      time: pad(p[4]) + ":" + pad(p[5]),
      weekday: WEEKDAYS[new Date(p[1], p[2] - 1, p[3]).getDay()],
      dots: pad(p[3]) + "." + pad(p[2]) + "." + p[1],
      at: new Date(iso + ":00+07:00"),
    };
  }
  var party = parse(W.party.date);
  var couple = W.bride.name + " & " + W.groom.name;
  var mono = W.bride.short.charAt(0) + " & " + W.groom.short.charAt(0);
  var mapsLink = function (q) { return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(q); };
  // Ngày âm lịch: lấy `lunar` trong config nếu có, không thì tự tính (lunar.js).
  var partyLunar = W.party.lunar || (window.LUNAR ? window.LUNAR.text(party.d, party.m, party.y) : "");

  function setPhoto(node, src) {
    node.dataset.mono = mono;
    if (!src) { node.classList.add("empty"); return null; }
    var img = new Image();
    img.alt = "";
    img.decoding = "async";
    if (node.id === "photo-hero") { img.loading = "eager"; img.fetchPriority = "high"; }
    else { img.loading = "lazy"; }
    img.addEventListener("load", function () { img.classList.add("loaded"); });
    img.src = src;
    if (img.complete) img.classList.add("loaded");
    node.appendChild(img);
    return img;
  }

  document.title = "Thiệp cưới " + couple;

  /* ---------- 1. Bìa thiệp ---------- */
  var wideMQ = window.matchMedia ? matchMedia("(min-width: 860px)") : { matches: false };
  var heroSrc = function () { return (wideMQ.matches && W.photos.heroWide) || W.photos.hero; };
  var heroImg = setPhoto($("photo-hero"), heroSrc());
  // Xoay ngang máy / đổi kích thước cửa sổ: đổi sang ảnh bìa phù hợp.
  if (heroImg && W.photos.heroWide && wideMQ.addEventListener) {
    wideMQ.addEventListener("change", function () {
      var next = heroSrc();
      if (next && heroImg.getAttribute("src") !== next) heroImg.src = next;
    });
  }
  // Tên đôi uyên ương là chữ lớn duy nhất trên bìa.
  $("hero-names").append(W.bride.name + " ", el("span", "amp", "&"), " " + W.groom.name);
  $("hero-date").textContent = pad(party.d) + " · " + pad(party.m) + " · " + party.y;

  // Cánh hoa rơi
  if (!reduced) {
    for (var i = 0, petals = wideMQ.matches ? 34 : 16; i < petals; i++) {
      var p = el("span", "petal");
      var size = 8 + Math.random() * 10;
      p.style.cssText =
        "left:" + (Math.random() * 100) + "%;" +
        "width:" + size + "px;height:" + (size * 1.25) + "px;" +
        "animation-duration:" + (9 + Math.random() * 9) + "s;" +
        "animation-delay:" + (-Math.random() * 18) + "s;" +
        "--drift:" + (Math.random() * 120 - 60) + "px;" +
        "opacity:" + (0.45 + Math.random() * 0.45);
      $("petals").appendChild(p);
    }
  }

  // Gợi ý cuộn xuống — ẩn ngay khi khách bắt đầu cuộn.
  var hint = $("scroll-hint");
  var hideHint = function () {
    if (window.scrollY > 40) {
      hint.classList.add("gone");
      window.removeEventListener("scroll", hideHint);
    }
  };
  window.addEventListener("scroll", hideHint, { passive: true });

  /* ---------- 2. Lời mời + hai họ ---------- */
  var guest = (qs.get("to") || qs.get("khach") || "").trim().slice(0, 60);
  if (guest) { $("guest").textContent = guest; $("guest").hidden = false; }

  $("inv-heading").textContent = W.invitation.heading;
  $("inv-body").textContent = W.invitation.body;
  $("inv-closing").textContent = W.invitation.closing;
  $("inv-welcome").textContent = W.invitation.welcome;
  $("foot-names").textContent = W.bride.name + " – " + W.groom.name;

  // Khách bên nào thì họ nhà bên đó xếp trước.
  var families = (W.families || []).slice();
  if (side) families.sort(function (a, b) { return (b.who === side) - (a.who === side); });
  families.forEach(function (f) {
    var person = W[f.who];
    var box = el("div", "family reveal");
    var photo = el("div", "portrait ph");
    setPhoto(photo, W.photos[f.who]);
    box.append(
      el("h3", "", f.label), el("p", "parent", f.father), el("p", "parent", f.mother),
      photo, el("p", "role", person.role), el("p", "person", person.full)
    );
    $("families").appendChild(box);
  });

  /* ---------- 3. Chuyện chúng mình ---------- */
  $("story-teaser").textContent = W.story.teaser;
  setPhoto($("photo-story"), W.photos.story);

  (W.story.timeline || []).forEach(function (t) {
    var li = el("li", "tl-item reveal");
    if (t.date) li.appendChild(el("span", "tl-date", t.date));
    if (t.title) li.appendChild(el("h3", "", t.title));
    if (t.text) li.appendChild(el("p", "", t.text));
    $("timeline").appendChild(li);
  });

  (W.story.items || []).forEach(function (item) {
    var block = el("div", "reveal");
    var a = el("p", "bubble");
    a.append(el("b", "", W.bride.short), item.bride);
    var b = el("p", "bubble right");
    b.append(el("b", "", W.groom.short), item.groom);
    block.append(el("h3", "", item.q), a, b);
    $("story-items").appendChild(block);
  });

  /* ---------- 4. Album ảnh + lightbox ---------- */
  var gallery = W.photos.gallery || [];
  var shots = gallery.filter(Boolean); // chỉ những ô đã có ảnh mới mở được lightbox
  if (!gallery.length) $("gallery-sec").hidden = true;
  gallery.forEach(function (src, i) {
    var b = el("button", "ph reveal");
    b.type = "button";
    setPhoto(b, src);
    if (src) {
      b.setAttribute("aria-label", "Xem ảnh " + (i + 1));
      b.addEventListener("click", function () { openLightbox(shots.indexOf(src), b); });
    } else {
      b.disabled = true;
    }
    $("gallery").appendChild(b);
  });

  var lightbox = $("lightbox");
  var lbImg = lightbox.querySelector("img");
  var lbCount = $("lightbox-count");
  var lbClose = lightbox.querySelector(".lightbox-close");
  var lbIndex = 0;
  var lastFocus = null;

  function showShot(i) {
    lbIndex = (i + shots.length) % shots.length;
    lbImg.src = shots[lbIndex];
    lbImg.alt = "Ảnh cưới " + (lbIndex + 1) + " trên " + shots.length;
    lbCount.textContent = (lbIndex + 1) + " / " + shots.length;
    lightbox.querySelectorAll(".lightbox-nav").forEach(function (n) { n.hidden = shots.length < 2; });
  }
  function openLightbox(i, from) {
    if (i < 0) return;
    lastFocus = from;
    showShot(i);
    lightbox.hidden = false;
    document.documentElement.classList.add("locked");
    lbClose.focus();
  }
  function closeLightbox() {
    lightbox.hidden = true;
    document.documentElement.classList.remove("locked");
    lbImg.removeAttribute("src");
    if (lastFocus) lastFocus.focus();
  }
  lbClose.addEventListener("click", closeLightbox);
  lightbox.querySelector(".prev").addEventListener("click", function () { showShot(lbIndex - 1); });
  lightbox.querySelector(".next").addEventListener("click", function () { showShot(lbIndex + 1); });
  // Bấm ra vùng nền thì đóng; bấm vào chính tấm ảnh thì không.
  lightbox.addEventListener("click", function (e) { if (e.target === lightbox) closeLightbox(); });

  // Vuốt trái / phải trên điện thoại
  var touchX = null;
  lightbox.addEventListener("touchstart", function (e) { touchX = e.changedTouches[0].clientX; }, { passive: true });
  lightbox.addEventListener("touchend", function (e) {
    if (touchX === null) return;
    var dx = e.changedTouches[0].clientX - touchX;
    touchX = null;
    if (Math.abs(dx) > 50) showShot(lbIndex + (dx < 0 ? 1 : -1));
  }, { passive: true });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !$("menu-panel").hidden) { closeMenu(); return; }
    if (lightbox.hidden) return;
    if (e.key === "Escape") closeLightbox();
    else if (e.key === "ArrowRight") showShot(lbIndex + 1);
    else if (e.key === "ArrowLeft") showShot(lbIndex - 1);
    else if (e.key === "Tab") {
      // Giữ tiêu điểm bàn phím bên trong lightbox
      var focusable = [].slice.call(lightbox.querySelectorAll("button:not([hidden])"));
      var idx = focusable.indexOf(document.activeElement);
      e.preventDefault();
      focusable[(idx + (e.shiftKey ? -1 : 1) + focusable.length) % focusable.length].focus();
    }
  });

  /* ---------- 5. Ngày chung đôi: lịch tháng + đếm ngược ---------- */
  $("when-time").textContent = party.time + " · " + party.weekday;
  $("when-date").textContent = party.dots;
  $("when-lunar").textContent = partyLunar ? "(" + partyLunar + ")" : "";

  (function buildCalendar() {
    var cal = $("calendar");
    DOW.forEach(function (d) { cal.appendChild(el("div", "dow", d)); });
    var offset = (new Date(party.y, party.m - 1, 1).getDay() + 6) % 7; // tuần bắt đầu từ thứ Hai
    var days = new Date(party.y, party.m, 0).getDate();
    for (var i = 0; i < offset; i++) cal.appendChild(el("div", "day"));
    for (var d = 1; d <= days; d++) {
      var cell = el("div", "day");
      if (d === party.d) {
        cell.classList.add("event");
        cell.setAttribute("aria-label", "Ngày cưới: " + party.dots);
        cell.innerHTML = '<svg aria-hidden="true"><use href="#heart"/></svg>';
        cell.appendChild(el("span", "", d));
      } else {
        cell.textContent = d;
      }
      cal.appendChild(cell);
    }
  })();

  var units = {};
  document.querySelectorAll("#countdown [data-u]").forEach(function (n) { units[n.dataset.u] = n; });
  var timer = null;
  function endCountdown(text) {
    if (timer) clearInterval(timer);
    $("countdown").replaceWith(el("p", "count-done reveal in", text));
    $("count-note").hidden = true;
  }
  function tick() {
    var left = party.at - Date.now();
    if (left <= 0) {
      // Tiệc kéo dài cỡ 4 tiếng — trong khoảng đó vẫn là "hôm nay".
      endCountdown(left > -4 * 3600 * 1000
        ? (W.countdownToday || "Hôm nay là ngày chung đôi!")
        : (W.countdownDone || "Cảm ơn bạn đã đến chung vui!"));
      return;
    }
    var s = Math.floor(left / 1000);
    units.d.textContent = Math.floor(s / 86400);
    units.h.textContent = Math.floor(s / 3600) % 24;
    units.m.textContent = Math.floor(s / 60) % 60;
    units.s.textContent = s % 60;
  }
  tick();
  if (party.at - Date.now() > 0) timer = setInterval(tick, 1000);

  /* ---------- 6. Địa điểm + bản đồ nhúng ---------- */
  var place = W.party.hall ? W.party.place + " · " + W.party.hall : W.party.place;
  $("venue-kind").textContent = W.party.kind;
  $("venue-name").textContent = W.party.place;
  $("venue-hall").textContent = W.party.hall;
  $("venue-address").textContent = W.party.address;
  $("venue-map").href = mapsLink(W.party.mapQuery);
  if (W.travel) { $("travel").textContent = W.travel; $("travel").hidden = false; }

  var frame = el("iframe");
  frame.title = "Bản đồ " + W.party.place;
  frame.loading = "lazy";
  frame.referrerPolicy = "no-referrer-when-downgrade";
  frame.src = "https://maps.google.com/maps?q=" + encodeURIComponent(W.party.mapQuery) + "&z=15&ie=UTF8&output=embed";
  $("map").appendChild(frame);

  // Lưu vào lịch: Google (mọi nền tảng) + .ics (Lịch của iPhone, Outlook)
  (function addToCalendar() {
    var box = $("add-cal");
    var endAt = new Date(party.at.getTime() + 4 * 3600 * 1000);
    var stamp = function (d) { return d.toISOString().replace(/[-:]|\.\d{3}/g, ""); };

    var g = el("a", "", "Google Lịch");
    g.href = "https://calendar.google.com/calendar/render?action=TEMPLATE" +
      "&text=" + encodeURIComponent(W.party.title + " " + couple) +
      "&dates=" + stamp(party.at) + "/" + stamp(endAt) +
      "&location=" + encodeURIComponent(place + ", " + W.party.address);
    g.target = "_blank";
    g.rel = "noopener";

    // Chuỗi .ics chỉ dựng lúc bấm nên không tốn gì khi khách không dùng.
    var ics = el("a", "", "iPhone / Outlook");
    ics.download = "tiec-cuoi.ics";
    ics.href = "#";
    ics.addEventListener("click", function (e) {
      if (ics.dataset.ready) return;        // lần bấm thứ hai: để trình duyệt tải thật
      e.preventDefault();
      var esc = function (s) { return String(s).replace(/([,;\\])/g, "\\$1").replace(/\n/g, "\\n"); };
      var lines = [
        "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//thiep-cuoi//VI", "CALSCALE:GREGORIAN",
        "BEGIN:VEVENT",
        "UID:" + party.y + pad(party.m) + pad(party.d) + "-tiec-cuoi@thiep-cuoi",
        "DTSTAMP:" + stamp(new Date()),
        "DTSTART:" + stamp(party.at),
        "DTEND:" + stamp(endAt),
        "SUMMARY:" + esc(W.party.title + " " + couple),
        "LOCATION:" + esc(place + ", " + W.party.address),
        "DESCRIPTION:" + esc("Thiệp cưới: " + location.origin + location.pathname),
        "END:VEVENT", "END:VCALENDAR",
      ];
      ics.href = URL.createObjectURL(new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" }));
      ics.dataset.ready = "1";
      ics.click();
    });

    box.append(el("span", "", "Lưu vào lịch: "), g, el("span", "", " · "), ics);
  })();

  /* ---------- 7. Trang phục ---------- */
  var dress = W.dresscode || {};
  if (dress.note) {
    $("dress").hidden = false;
    $("dress-note").textContent = dress.note;
    (dress.colors || []).forEach(function (c) {
      var s = el("span", "swatch");
      s.style.background = c;
      s.title = c;
      $("dress-colors").appendChild(s);
    });
  }

  /* ---------- 10. Mừng cưới ---------- */
  // Nút sao chép dùng chung (số tài khoản, số điện thoại)
  function copyBtn(value, label) {
    var b = el("button", "btn btn-outline btn-sm", label);
    b.type = "button";
    b.addEventListener("click", function () {
      var ok = function () {
        b.textContent = "Đã sao chép ✓";
        setTimeout(function () { b.textContent = label; }, 2000);
      };
      if (navigator.clipboard) navigator.clipboard.writeText(value).then(ok, function () { prompt(label, value); });
      else prompt(label, value);
    });
    return b;
  }

  var gifts = (W.gifts || []).filter(function (g) { return g.account || g.qr; });
  if (gifts.length) {
    $("gift").hidden = false;
    $("gift-note").textContent = W.giftNote || "";
    gifts.forEach(function (g) {
      var card = el("div", "gift-card reveal");
      card.appendChild(el("h3", "", g.label));
      if (g.qr) { var q = new Image(); q.alt = "Mã QR chuyển khoản " + g.label; q.loading = "lazy"; q.src = g.qr; card.appendChild(q); }
      if (g.bank) card.appendChild(el("p", "", g.bank));
      if (g.account) card.appendChild(el("p", "acct", g.account));
      if (g.holder) card.appendChild(el("p", "", g.holder));
      if (g.account) card.appendChild(copyBtn(g.account, "Sao chép số tài khoản"));
      $("gift-list").appendChild(card);
    });
  }

  /* ---------- 11. Liên hệ ---------- */
  var contacts = (W.contacts || []).filter(function (c) { return c.phone; });
  if (contacts.length) {
    $("contact-sec").hidden = false;
    contacts.forEach(function (c) {
      var card = el("div", "contact-card reveal");
      if (c.label) card.appendChild(el("p", "contact-label", c.label));
      if (c.name) card.appendChild(el("p", "contact-name", c.name));
      var tel = el("a", "contact-phone", c.phone);
      tel.href = "tel:" + c.phone.replace(/[^\d+]/g, "");
      card.append(tel, copyBtn(c.phone, "Sao chép số"));
      $("contact-list").appendChild(card);
    });
  }

  /* ---------- Nhạc nền ---------- */
  var audio = null;
  var fadeIn = function () {};
  if (W.music) {
    audio = new Audio(W.music);
    audio.loop = true;
    audio.preload = "none";
    var btn = $("music-btn");
    btn.hidden = false;
    var sync = function () {
      var on = !audio.paused;
      btn.classList.toggle("playing", on);
      btn.setAttribute("aria-pressed", String(on));
      btn.setAttribute("aria-label", on ? "Tắt nhạc nền" : "Bật nhạc nền");
    };
    audio.addEventListener("play", sync);
    audio.addEventListener("pause", sync);
    // Vào nhạc êm thay vì bật phát to đột ngột.
    fadeIn = function () {
      audio.volume = 0;
      var play = audio.play();
      if (play && play.catch) play.catch(function () {});
      var step = setInterval(function () {
        audio.volume = Math.min(1, audio.volume + 0.05);
        if (audio.volume >= 1 || audio.paused) clearInterval(step);
      }, 120);
    };
    btn.addEventListener("click", function () {
      if (audio.paused) fadeIn(); else audio.pause();
    });
  }

  /* ---------- Màn mở thiệp (tắt bằng gate: false trong config hoặc ?gate=0) ---------- */
  var gate = $("gate");
  if (W.gate !== false && qs.get("gate") !== "0") {
    var m = $("gate-mono");
    m.append(W.bride.short.charAt(0), el("i", "", "&"), W.groom.short.charAt(0));
    $("gate-names").textContent = W.bride.name + " – " + W.groom.name;
    $("gate-date").textContent = party.dots;
    $("gate-guest").textContent = guest || "Quý khách";
    var sideLabel = side && W.sideLabels && W.sideLabels[side];
    if (sideLabel) { $("gate-side").textContent = sideLabel; $("gate-side").hidden = false; }
    gate.hidden = false;
    document.documentElement.classList.add("locked");

    // Chờ ảnh bìa tải xong rồi mới cho mở, để thiệp không hiện ra lúc còn trống.
    var gateBtn = $("gate-btn");
    var ready = function () {
      gateBtn.disabled = false;
      gateBtn.textContent = "Mở thiệp";
      gateBtn.focus();
    };
    if (heroImg && !heroImg.complete) {
      gateBtn.disabled = true;
      gateBtn.textContent = "Đang tải…";
      heroImg.addEventListener("load", ready);
      heroImg.addEventListener("error", ready);
      setTimeout(ready, 3000); // mạng chậm thì cũng không bắt khách chờ mãi
    } else {
      gateBtn.focus();
    }

    gateBtn.addEventListener("click", function () {
      gate.classList.add("open");
      document.documentElement.classList.remove("locked");
      if (audio) fadeIn(); // cú chạm này cho phép trình duyệt phát nhạc
      setTimeout(function () { gate.hidden = true; }, 1300);
    });
  } else if (audio) {
    // Không có màn mở thiệp: bật nhạc ở lần chạm đầu tiên của khách.
    var first = function (e) {
      document.removeEventListener("pointerdown", first);
      if (!$("music-btn").contains(e.target)) fadeIn();
    };
    document.addEventListener("pointerdown", first);
  }

  /* ---------- 9. Sổ lưu bút ---------- */
  var wishesBox = $("wishes");
  var moreBtn = $("wishes-more");
  var allWishes = (W.wishes || []).slice();
  var SHOWN = 6;
  var shown = SHOWN;

  function renderWishes() {
    if (!allWishes.length) { $("wishes-sec").hidden = true; return; }
    $("wishes-sec").hidden = false;
    wishesBox.textContent = "";
    allWishes.slice(0, shown).forEach(function (w) {
      var card = el("div", "wish reveal in");
      card.append(el("p", "wish-msg", w.message), el("p", "wish-name", "— " + w.name));
      wishesBox.appendChild(card);
    });
    moreBtn.hidden = allWishes.length <= shown;
  }
  moreBtn.addEventListener("click", function () { shown += SHOWN; renderWishes(); });
  renderWishes();

  // Lấy thêm lời chúc khách đã gửi (Apps Script trả JSON qua doGet).
  if (W.rsvpEndpoint) {
    var settle = function () { buildMenu(); };
    setTimeout(settle, 2500); // mạng chậm thì cũng dựng mục lục, khỏi chờ
    fetch(W.rsvpEndpoint + (W.rsvpEndpoint.indexOf("?") >= 0 ? "&" : "?") + "action=wishes")
      .then(function (r) { return r.json(); })
      .then(function (list) {
        if (!Array.isArray(list)) return;
        var clean = list
          .filter(function (w) { return w && w.message && w.name; })
          .map(function (w) { return { name: String(w.name).slice(0, 80), message: String(w.message).slice(0, 500) }; });
        if (!clean.length) return;
        allWishes = clean.concat(allWishes);
        renderWishes();
      })
      .catch(function () { /* chưa cấu hình doGet hoặc mạng lỗi — giữ nguyên danh sách sẵn có */ })
      .then(settle);
  }

  /* ---------- 8. Xác nhận tham dự ---------- */
  var form = $("rsvp-form");
  var msg = $("rsvp-msg");
  var submit = form.querySelector("button[type=submit]");
  // Lấy ô theo tên thay vì form.<tên>: tránh lệ thuộc vào named access của trình duyệt.
  var fld = function (name) { return form.querySelector("[name=" + name + "]"); };
  var nameInput = fld("name");
  var msgInput = fld("message");
  var attendRadios = form.querySelectorAll("[name=attend]");
  var attendValue = function () {
    var r = form.querySelector("[name=attend]:checked");
    return r ? r.value : "yes";
  };

  // Danh xưng
  var titleSel = $("rsvp-title");
  titleSel.appendChild(new Option("—", ""));
  (W.titles || []).forEach(function (t) { titleSel.appendChild(new Option(t, t)); });

  // Số người đi cùng — chỉ hỏi khi khách chọn "có tham dự"
  var guestsField = $("guests-field");
  var guestsInput = $("guests");
  form.querySelectorAll(".step").forEach(function (b) {
    b.addEventListener("click", function () {
      var v = parseInt(guestsInput.value, 10) || 1;
      guestsInput.value = Math.min(20, Math.max(1, v + Number(b.dataset.step)));
    });
  });
  var syncAttend = function () {
    guestsField.hidden = attendValue() !== "yes";
  };
  attendRadios.forEach(function (r) { r.addEventListener("change", syncAttend); });
  syncAttend();

  // Lời chúc gợi ý
  (W.wishSamples || []).forEach(function (s) {
    var chip = el("button", "chip", s);
    chip.type = "button";
    chip.addEventListener("click", function () {
      msgInput.value = s;
      msgInput.focus();
    });
    $("wish-samples").appendChild(chip);
  });

  if (guest) nameInput.value = guest;
  // Đã xác nhận ở lần vào trước thì điền lại cho khách khỏi gõ.
  try {
    var saved = JSON.parse(localStorage.getItem("wedding-rsvp") || "null");
    if (saved && saved.name) {
      nameInput.value = saved.name;
      if (saved.title) titleSel.value = saved.title;
      if (saved.message) msgInput.value = saved.message;
      if (saved.guests) guestsInput.value = saved.guests;
      attendRadios.forEach(function (r) { r.checked = r.value === saved.attend; });
      syncAttend();
      msg.textContent = "Bạn đã xác nhận trước đó. Gửi lại nếu muốn đổi thông tin.";
    }
  } catch (err) { /* private mode */ }

  // Sửa bất cứ ô nào sau khi gửi thì cho gửi lại.
  form.addEventListener("input", function () {
    if (submit.disabled && submit.dataset.sent) {
      submit.disabled = false;
      submit.textContent = "Gửi xác nhận";
      delete submit.dataset.sent;
    }
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var attend = attendValue();
    var data = {
      title: titleSel.value,
      name: nameInput.value.trim(),
      attend: attend,
      guests: attend === "yes" ? (parseInt(guestsInput.value, 10) || 1) : 0,
      message: msgInput.value.trim(),
      side: side,
      at: new Date().toISOString(),
    };
    msg.className = "form-msg";
    if (!data.name) {
      msg.textContent = "Bạn vui lòng nhập họ và tên.";
      msg.classList.add("error");
      nameInput.focus();
      return;
    }

    var done = function () {
      try { localStorage.setItem("wedding-rsvp", JSON.stringify(data)); } catch (err) { /* private mode */ }
      msg.textContent = data.attend === "yes"
        ? "Cảm ơn " + data.name + "! Hẹn gặp bạn tại tiệc cưới."
        : "Cảm ơn " + data.name + " đã phản hồi. Rất tiếc vì bạn không thể đến!";
      submit.disabled = true;
      submit.dataset.sent = "1";
      submit.textContent = "Đã gửi ✓";
      if (data.message) {
        allWishes.unshift({ name: (data.title ? data.title + " " : "") + data.name, message: data.message });
        renderWishes();
      }
    };

    if (!W.rsvpEndpoint) { done(); return; }
    submit.disabled = true;
    msg.textContent = "Đang gửi…";
    // text/plain: là "simple request" nên không có preflight; Apps Script trả kèm CORS
    // nên đọc được kết quả thật, không phải đoán như chế độ no-cors.
    fetch(W.rsvpEndpoint, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(data),
    }).then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      done();
    }).catch(function () {
      submit.disabled = false;
      msg.textContent = "Gửi chưa thành công, bạn thử lại giúp nhé.";
      msg.classList.add("error");
    });
  });

  /* ---------- Chia sẻ ---------- */
  $("share-btn").addEventListener("click", function () {
    var b = this, label = b.textContent;
    var url = location.origin + location.pathname; // bỏ tên khách riêng khỏi link chia sẻ
    var ok = function () { b.textContent = "Đã sao chép ✓"; setTimeout(function () { b.textContent = label; }, 2000); };
    // Trên điện thoại: mở thẳng bảng chia sẻ của máy (Zalo, Messenger…).
    if (navigator.share) {
      navigator.share({ title: "Thiệp cưới " + couple, text: "Trân trọng kính mời bạn đến chung vui!", url: url })
        .catch(function () { /* khách bấm huỷ */ });
      return;
    }
    if (navigator.clipboard) navigator.clipboard.writeText(url).then(ok, function () { prompt("Link thiệp:", url); });
    else prompt("Link thiệp:", url);
  });

  /* ---------- Mục lục (nút ba gạch góc phải dưới) ---------- */
  var menuBtn = $("menu-btn");
  var menuPanel = $("menu-panel");
  var menuScrim = $("menu-scrim");

  function closeMenu() {
    menuPanel.hidden = true;
    menuScrim.hidden = true;
    menuBtn.classList.remove("open");
    menuBtn.setAttribute("aria-expanded", "false");
    menuBtn.setAttribute("aria-label", "Mở mục lục");
  }
  function openMenu() {
    menuPanel.hidden = false;
    menuScrim.hidden = false;
    menuBtn.classList.add("open");
    menuBtn.setAttribute("aria-expanded", "true");
    menuBtn.setAttribute("aria-label", "Đóng mục lục");
    var first = menuPanel.querySelector("a");
    if (first) first.focus();
  }
  menuBtn.addEventListener("click", function () {
    if (menuPanel.hidden) openMenu(); else closeMenu();
  });
  menuScrim.addEventListener("click", closeMenu);

  // Dựng sau khi biết chắc phần nào hiện phần nào ẩn (sổ lưu bút tải về không đồng bộ).
  var menuBuilt = false;
  function buildMenu() {
    if (menuBuilt) return;
    menuBuilt = true;
    // `focus`: ô được đưa con trỏ vào sau khi cuộn tới nơi.
    var items = [
      { id: "invite", label: "Thiệp mời" },
      { id: "rsvp", label: "Gửi lời chúc", focus: msgInput },
      { id: "rsvp", label: "Xác nhận tham dự", focus: nameInput },
      { id: "gift", label: "Mừng cưới" },
    ].filter(function (it) { return !$(it.id).hidden; });

    items.forEach(function (it) {
      var a = el("a", "", it.label);
      a.href = "#" + it.id;
      a.addEventListener("click", function (e) {
        e.preventDefault();
        closeMenu();
        $(it.id).scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
        // Chờ cuộn xong rồi mới đặt con trỏ, kẻo trình duyệt nhảy ngược lên.
        if (it.focus) setTimeout(function () { it.focus.focus({ preventScroll: true }); }, reduced ? 0 : 600);
      });
      menuPanel.appendChild(a);
    });

    // Nút ba gạch chỉ hiện khi khách đã rời khỏi bìa thiệp.
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        menuBtn.hidden = entries[0].isIntersecting;
        if (entries[0].isIntersecting) closeMenu();
      }, { threshold: 0.35 }).observe($("hero"));
    } else {
      menuBtn.hidden = false;
    }
  }
  if (!W.rsvpEndpoint) buildMenu();

  /* ---------- Hiệu ứng cuộn ---------- */
  var reveals = document.querySelectorAll(".reveal:not(.in)");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    reveals.forEach(function (n) { io.observe(n); });
  } else {
    reveals.forEach(function (n) { n.classList.add("in"); });
  }
})();
