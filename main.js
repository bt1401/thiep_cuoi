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

  /* ---------- Hiệu ứng xuất hiện khi cuộn ---------- */
  // watch(node): bật class `in` khi phần tử lọt vào màn hình, tắt khi ra ngoài (hiệu ứng lặp mỗi lần cuộn tới). Gọi được cho cả phần tử dựng sau.
  var io = "IntersectionObserver" in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      // Lọt vào màn hình thì chạy hiệu ứng; ra khỏi màn hình thì đặt lại để lần cuộn tới sau chạy lại.
      en.target.classList.toggle("in", en.isIntersecting);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }) : null;
  var watch = function (n) { if (io) io.observe(n); else n.classList.add("in"); };
  // fx(node, kiểu, thứ tự): chọn kiểu xuất hiện (left / right / zoom / wipe / bloom) + độ trễ so le.
  var fx = function (n, kind, order) {
    if (kind) n.dataset.fx = kind;
    if (order) n.style.setProperty("--d", (order * 110) + "ms");
    return n;
  };
  // Tách tiêu đề thành từng chữ cái để hiện lần lượt (chỉ dùng cho chữ in, không dùng cho chữ viết tay).
  var splitLetters = function (n) {
    var text = n.textContent.trim();
    if (reduced || !text) return;
    n.setAttribute("aria-label", text);
    n.textContent = "";
    n.classList.add("split");
    var i = 0;
    text.split(/\s+/).forEach(function (word, w) {
      if (w) n.appendChild(document.createTextNode(" "));
      var wrap = el("span", "word");
      wrap.setAttribute("aria-hidden", "true");
      Array.from(word.normalize("NFC")).forEach(function (ch) {
        var s = el("span", "ch", ch);
        s.style.setProperty("--i", i++);
        wrap.appendChild(s);
      });
      n.appendChild(wrap);
    });
  };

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
    fx(box, $("families").children.length ? "right" : "left");
    $("families").appendChild(box);
  });

  /* ---------- 3. Chuyện chúng mình ---------- */
  $("story-teaser").textContent = W.story.teaser;
  setPhoto($("photo-story"), W.photos.story);

  (W.story.timeline || []).forEach(function (t) {
    var li = fx(el("li", "tl-item reveal"), "left");
    if (t.date) li.appendChild(el("span", "tl-date", t.date));
    if (t.title) li.appendChild(el("h3", "", t.title));
    if (t.text) li.appendChild(el("p", "", t.text));
    // Ảnh kèm mốc thời gian (không bắt buộc): { …, photo: "assets/images/…" }
    if (t.photo) { var tp = el("div", "tl-photo ph"); setPhoto(tp, t.photo); li.appendChild(tp); }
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
    var b = fx(el("button", "ph reveal"), "zoom", i % 3);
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

  // Dải ảnh tự trôi ngang phía trên album (chỉ khi có từ 4 ảnh thật trở lên).
  if (shots.length >= 4 && !reduced) {
    var track = $("marquee-track");
    shots.concat(shots).forEach(function (src, i) {
      var cell = el("div", "marquee-item ph");
      setPhoto(cell, src);
      cell.addEventListener("click", function () { openLightbox(i % shots.length, null); });
      track.appendChild(cell);
    });
    track.style.animationDuration = (shots.length * 5) + "s";
    $("marquee").hidden = false;
  }

  var lightbox = $("lightbox");
  var lbImg = lightbox.querySelector("img");
  var lbCount = $("lightbox-count");
  var lbClose = lightbox.querySelector(".lightbox-close");
  var lbIndex = 0;
  var lastFocus = null;

  function showShot(i) {
    lbIndex = (i + shots.length) % shots.length;
    lbImg.classList.remove("swap");
    void lbImg.offsetWidth; // khởi động lại hiệu ứng mỗi lần đổi ảnh
    lbImg.classList.add("swap");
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
    setUnit("d", Math.floor(s / 86400));
    setUnit("h", Math.floor(s / 3600) % 24);
    setUnit("m", Math.floor(s / 60) % 60);
    setUnit("s", s % 60);
  }
  // Số nào đổi thì lật một nhịp (lần hiển thị đầu tiên không lật).
  function setUnit(u, v) {
    var n = units[u], text = String(v);
    if (n.textContent === text) return;
    var first = !n.dataset.set;
    n.dataset.set = "1";
    n.textContent = text;
    if (first || reduced) return;
    n.classList.remove("flip");
    void n.offsetWidth;
    n.classList.add("flip");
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
      var card = fx(el("div", "gift-card reveal"), "zoom", $("gift-list").children.length);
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
      var card = fx(el("div", "contact-card reveal"), "zoom", $("contact-list").children.length);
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

    // Chuyển sang tab/ứng dụng khác thì tạm dừng nhạc; quay lại thiệp thì phát tiếp.
    // Chỉ phát tiếp nếu nhạc đang phát lúc rời đi (khách đã tắt tay thì giữ nguyên tắt).
    var resumeOnReturn = false;
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        resumeOnReturn = !audio.paused;
        if (resumeOnReturn) audio.pause();
      } else if (resumeOnReturn) {
        resumeOnReturn = false;
        fadeIn();
      }
    });
  }

  /* ---------- Màn mở thiệp (tắt bằng gate: false trong config hoặc ?gate=0) ---------- */
  var gate = $("gate");
  if (W.gate !== false && qs.get("gate") !== "0") {
    var m = $("gate-mono");
    // Hai chữ cái đầu lồng vào nhau trong vòng tròn, dấu & nhỏ ở giữa.
    m.append(el("span", "mono-a", W.bride.short.charAt(0)), el("i", "", "&"), el("span", "mono-b", W.groom.short.charAt(0)));
    $("gate-names").textContent = W.bride.name + " – " + W.groom.name;
    $("gate-date").textContent = party.dots;
    $("gate-guest").textContent = guest || "Quý khách";
    var sideLabel = side && W.sideLabels && W.sideLabels[side];
    if (sideLabel) { $("gate-side").textContent = sideLabel; $("gate-side").hidden = false; }
    gate.hidden = false;
    document.documentElement.classList.add("gate-lock", "gate-wait");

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
      if (gate.classList.contains("opening")) return;
      if (audio) fadeIn(); // cú chạm này cho phép trình duyệt phát nhạc
      // Chữ mờ đi, hai tấm rèm kéo sang hai bên, diềm kéo lên, rồi cả màn tan.
      gate.classList.add("opening");
      // Cho cuộn ngay từ lúc rèm bắt đầu mở (thanh cuộn vốn đã có sẵn nên bố cục không xô).
      document.documentElement.classList.remove("gate-lock");
      // Chữ trên bìa thiệp bắt đầu hiện khi rèm vừa hé.
      setTimeout(function () { document.documentElement.classList.remove("gate-wait"); }, reduced ? 0 : 900);
      setTimeout(function () {
        gate.classList.add("open");
        setTimeout(function () { gate.hidden = true; }, 900);
      }, reduced ? 0 : 2300);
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

  // from/to: khoảng thẻ mới cần hiệu ứng trôi lên lần lượt; các thẻ cũ giữ nguyên, không nháy lại.
  function renderWishes(from, to) {
    wishesBox.textContent = "";
    if (!allWishes.length) {
      wishesBox.appendChild(el("p", "wishes-empty", "Hãy là người đầu tiên gửi lời chúc nhé!"));
      moreBtn.hidden = true;
      return;
    }
    if (from == null) { from = 0; to = shown; }
    allWishes.slice(0, shown).forEach(function (w, i) {
      var fresh = i >= from && i < to;
      var card = el("div", fresh ? "wish reveal" : "wish reveal in");
      card.append(el("p", "wish-msg", w.message), el("p", "wish-name", "— " + w.name));
      wishesBox.appendChild(card);
      if (fresh) { fx(card, null, i - from); watch(card); }
    });
    moreBtn.hidden = allWishes.length <= shown;
    syncWishHeight();
  }
  moreBtn.addEventListener("click", function () { shown += SHOWN; renderWishes(shown - SHOWN, shown); });

  // Khung lời chúc chỉ cao bằng khung "Gửi lời chúc" (trừ chỗ của nút "Xem thêm"); dài hơn thì cuộn.
  function syncWishHeight() {
    var f = $("wish-form");
    if (!f) return;
    var h = f.offsetHeight - (moreBtn.hidden ? 0 : moreBtn.offsetHeight + 24);
    if (h > 200) wishesBox.style.setProperty("--gb-h", h + "px");
  }
  window.addEventListener("resize", syncWishHeight);
  if (window.ResizeObserver) new ResizeObserver(syncWishHeight).observe($("wish-form"));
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

  /* ---------- Dropdown tự vẽ (thay cho <select> gốc để đồng bộ giao diện) ---------- */
  // Giữ <select> ẩn làm nguồn giá trị; sau khi gán `select.value` bằng code thì gọi select._sync().
  function enhanceSelect(select) {
    var wrap = el("div", "dd");
    var btn = el("button", "dd-btn");
    btn.type = "button";
    btn.setAttribute("aria-haspopup", "listbox");
    btn.setAttribute("aria-expanded", "false");
    var list = el("ul", "dd-list");
    list.setAttribute("role", "listbox");
    list.hidden = true;
    var items = [];
    var active = -1;

    Array.prototype.forEach.call(select.options, function (o, i) {
      var li = el("li", "dd-opt", o.text);
      li.setAttribute("role", "option");
      li.dataset.value = o.value;
      li.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); pick(i); });
      li.addEventListener("mousemove", function () { setActive(i); });
      list.appendChild(li);
      items.push(li);
    });

    function sync() {
      var i = Math.max(0, select.selectedIndex);
      btn.textContent = select.options[i].text;
      btn.classList.toggle("empty", !select.value);
      items.forEach(function (li, k) { li.setAttribute("aria-selected", k === i ? "true" : "false"); });
    }
    function setActive(i) {
      active = i;
      items.forEach(function (li, k) { li.classList.toggle("active", k === i); });
      if (items[i]) items[i].scrollIntoView({ block: "nearest" });
    }
    function open() {
      list.hidden = false;
      btn.setAttribute("aria-expanded", "true");
      setActive(Math.max(0, select.selectedIndex));
    }
    function close() {
      list.hidden = true;
      btn.setAttribute("aria-expanded", "false");
    }
    function pick(i) {
      var changed = select.selectedIndex !== i;
      select.selectedIndex = i;
      sync();
      close();
      btn.focus();
      if (changed) select.dispatchEvent(new Event("change", { bubbles: true }));
    }

    btn.addEventListener("click", function (e) {
      e.preventDefault();
      if (list.hidden) open(); else close();
    });
    btn.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { if (!list.hidden) { e.preventDefault(); close(); } return; }
      var k = e.key;
      if (k === "ArrowDown" || k === "ArrowUp") {
        e.preventDefault();
        if (list.hidden) { open(); return; }
        setActive(Math.min(items.length - 1, Math.max(0, active + (k === "ArrowDown" ? 1 : -1))));
      } else if (k === "Enter" || k === " ") {
        e.preventDefault();
        if (list.hidden) open(); else pick(active);
      } else if (k === "Tab") {
        close();
      }
    });
    document.addEventListener("pointerdown", function (e) {
      if (!wrap.contains(e.target)) close();
    });

    select.classList.add("dd-native");
    select.tabIndex = -1;
    select.setAttribute("aria-hidden", "true");
    select.parentNode.insertBefore(wrap, select.nextSibling);
    wrap.append(btn, list);
    select._sync = sync;
    sync();
  }

  /* ---------- 8. Xác nhận tham dự ---------- */
  var form = $("rsvp-form");
  var msg = $("rsvp-msg");
  var submit = form.querySelector("button[type=submit]");
  // Lấy ô theo tên thay vì form.<tên>: tránh lệ thuộc vào named access của trình duyệt.
  var fld = function (name) { return form.querySelector("[name=" + name + "]"); };
  var nameInput = fld("name");
  var attendRadios = form.querySelectorAll("[name=attend]");
  var attendValue = function () {
    var r = form.querySelector("[name=attend]:checked");
    return r ? r.value : "yes";
  };

  // Danh xưng
  var titleSel = $("rsvp-title");
  titleSel.appendChild(new Option("—", ""));
  (W.titles || []).forEach(function (t) { titleSel.appendChild(new Option(t, t)); });
  enhanceSelect(titleSel);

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

  if (guest) nameInput.value = guest;
  // Đã xác nhận ở lần vào trước thì điền lại cho khách khỏi gõ.
  try {
    var saved = JSON.parse(localStorage.getItem("wedding-rsvp") || "null");
    if (saved && saved.name) {
      nameInput.value = saved.name;
      if (saved.title) { titleSel.value = saved.title; titleSel._sync(); }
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
      message: "",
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

  /* ---------- 8b. Gửi lời chúc (tách riêng khỏi xác nhận tham dự) ---------- */
  var wishForm = $("wish-form");
  var wishMsg = $("wish-msg");
  var wishSubmit = wishForm.querySelector("button[type=submit]");
  var wishName = wishForm.querySelector("[name=name]");
  var wishText = wishForm.querySelector("[name=message]");
  var wishTitle = $("wish-title");
  wishTitle.appendChild(new Option("—", ""));
  (W.titles || []).forEach(function (t) { wishTitle.appendChild(new Option(t, t)); });
  enhanceSelect(wishTitle);

  // Gợi ý lời chúc theo danh xưng (Cô/Chú/Bác -> "cháu", Anh/Chị -> "em", Em -> "anh chị", Bạn -> "bạn").
  function renderSamples() {
    var ws = W.wishSamples || {};
    var list = Array.isArray(ws) ? ws : (ws[(ws.groups || {})[wishTitle.value]] || ws.default || []);
    var box = $("wish-samples");
    box.textContent = "";
    list.forEach(function (s) {
      var chip = el("button", "chip", s);
      chip.type = "button";
      chip.addEventListener("click", function () {
        wishText.value = s;
        wishText.focus();
        samplesBox.hidden = true;
        samplesBtn.setAttribute("aria-expanded", "false");
        samplesBtn.classList.remove("on");
      });
      box.appendChild(chip);
    });
  }
  wishTitle.addEventListener("change", renderSamples);

  // Hai nút công cụ: mở bảng gợi ý lời chúc / bảng biểu cảm (mở cái này thì đóng cái kia).
  var samplesBox = $("wish-samples"), emojiBox = $("wish-emoji");
  var samplesBtn = $("tool-samples"), emojiBtn = $("tool-emoji");
  function togglePanel(panel, btn, other, otherBtn) {
    var open = panel.hidden;
    panel.hidden = !open;
    btn.setAttribute("aria-expanded", String(open));
    btn.classList.toggle("on", open);
    other.hidden = true;
    otherBtn.setAttribute("aria-expanded", "false");
    otherBtn.classList.remove("on");
  }
  samplesBtn.addEventListener("click", function () { togglePanel(samplesBox, samplesBtn, emojiBox, emojiBtn); });
  function closePanels() {
    samplesBox.hidden = emojiBox.hidden = true;
    [samplesBtn, emojiBtn].forEach(function (b) { b.setAttribute("aria-expanded", "false"); b.classList.remove("on"); });
  }
  // Bấm ra ngoài hoặc nhấn Esc thì đóng pop-up.
  document.addEventListener("pointerdown", function (e) {
    if (!e.target.closest(".wish-box")) closePanels();
  });
  wishForm.addEventListener("keydown", function (e) { if (e.key === "Escape") closePanels(); });
  emojiBtn.addEventListener("click", function () { togglePanel(emojiBox, emojiBtn, samplesBox, samplesBtn); });

  // Chèn biểu cảm tại vị trí con trỏ trong ô lời chúc.
  var EMOJIS = ["❤️", "💕", "💖", "💍", "💐", "🌹", "🌸", "🥂", "🎉", "🎊", "🥰", "😍", "😊", "😘", "🙏", "👏", "✨", "🌟", "💑", "👰", "🤵", "🍾", "🎂", "💝"];
  EMOJIS.forEach(function (em) {
    var b = el("button", "emoji", em);
    b.type = "button";
    b.setAttribute("aria-label", "Chèn " + em);
    b.addEventListener("click", function () {
      var max = wishText.maxLength > 0 ? wishText.maxLength : 500;
      var s = wishText.selectionStart == null ? wishText.value.length : wishText.selectionStart;
      var e2 = wishText.selectionEnd == null ? s : wishText.selectionEnd;
      var next = wishText.value.slice(0, s) + em + wishText.value.slice(e2);
      if (next.length > max) return;
      wishText.value = next;
      wishText.focus();
      wishText.setSelectionRange(s + em.length, s + em.length);
      wishForm.dispatchEvent(new Event("input", { bubbles: true }));
    });
    emojiBox.appendChild(b);
  });

  if (guest) wishName.value = guest;
  try {
    var savedWish = JSON.parse(localStorage.getItem("wedding-rsvp") || "null");
    if (savedWish && savedWish.name) {
      wishName.value = savedWish.name;
      if (savedWish.title) { wishTitle.value = savedWish.title; wishTitle._sync(); }
    }
  } catch (err) { /* private mode */ }
  renderSamples();

  wishForm.addEventListener("input", function () {
    if (wishSubmit.disabled && wishSubmit.dataset.sent) {
      wishSubmit.disabled = false;
      wishSubmit.textContent = "Gửi lời chúc";
      delete wishSubmit.dataset.sent;
    }
  });

  wishForm.addEventListener("submit", function (e) {
    e.preventDefault();
    var data = {
      type: "wish",
      title: wishTitle.value,
      name: wishName.value.trim(),
      attend: "",
      guests: "",
      message: wishText.value.trim(),
      side: side,
      at: new Date().toISOString(),
    };
    wishMsg.className = "form-msg";
    if (!data.name || !data.message) {
      wishMsg.textContent = !data.name ? "Bạn vui lòng nhập họ và tên." : "Bạn vui lòng nhập lời chúc.";
      wishMsg.classList.add("error");
      (!data.name ? wishName : wishText).focus();
      return;
    }
    var done = function () {
      wishMsg.textContent = "Cảm ơn " + data.name + " đã gửi lời chúc!";
      wishSubmit.disabled = true;
      wishSubmit.dataset.sent = "1";
      wishSubmit.textContent = "Đã gửi ✓";
      allWishes.unshift({ name: (data.title ? data.title + " " : "") + data.name, message: data.message });
      renderWishes(0, 1);
      burstHearts(wishSubmit);
    };
    if (!W.rsvpEndpoint) { done(); return; }
    wishSubmit.disabled = true;
    wishMsg.textContent = "Đang gửi…";
    fetch(W.rsvpEndpoint, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(data),
    }).then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      done();
    }).catch(function () {
      wishSubmit.disabled = false;
      wishMsg.textContent = "Gửi chưa thành công, bạn thử lại giúp nhé.";
      wishMsg.classList.add("error");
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
  var menuPanel = $("menu-panel");
  menuPanel.hidden = false;
  var menuBtn = $("menu-btn");
  function closeMenu() {
    menuPanel.classList.remove("show");
    menuBtn.classList.remove("open");
    menuBtn.setAttribute("aria-expanded", "false");
    menuBtn.setAttribute("aria-label", "Mở mục lục");
  }
  function openMenu() {
    menuPanel.classList.add("show");
    menuBtn.classList.add("open");
    menuBtn.setAttribute("aria-expanded", "true");
    menuBtn.setAttribute("aria-label", "Đóng mục lục");
  }
  menuBtn.addEventListener("click", function () {
    if (menuPanel.classList.contains("show")) closeMenu(); else openMenu();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeMenu();
  });

  // Icon (SVG path) cho từng mục; nhãn chữ chỉ hiện khi rê chuột / focus.
  var ICONS = {
    invite: '<path d="M4 6h16v12H4z"/><path d="m4 7 8 6 8-6"/>',
    wish: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>',
    rsvp: '<path d="M5 12.5 10 17.5 19 7.5"/><circle cx="12" cy="12" r="9.5"/>',
    gift: '<path d="M4 11h16v9H4z"/><path d="M3 7h18v4H3z"/><path d="M12 7v13"/><path d="M12 7c-2-3-5-3-5-1s3 1 5 1zm0 0c2-3 5-3 5-1s-3 1-5 1z"/>'
  };

  var menuBuilt = false;
  function buildMenu() {
    if (menuBuilt) return;
    menuBuilt = true;
    // `focus`: ô được đưa con trỏ vào sau khi cuộn tới nơi.
    var items = [
      { id: "invite", icon: "invite", label: "Thiệp mời" },
      { id: "wishes-sec", icon: "wish", label: "Sổ lưu bút", focus: wishName },
      { id: "rsvp", icon: "rsvp", label: "Xác nhận tham dự", focus: nameInput },
      { id: "gift", icon: "gift", label: "Mừng cưới" },
    ].filter(function (it) { return !$(it.id).hidden; });

    items.forEach(function (it) {
      var a = el("a", "dock-item");
      a.href = "#" + it.id;
      a.setAttribute("aria-label", it.label);
      a.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONS[it.icon] + '</svg><span class="dock-tip">' + it.label + '</span>';
      a.addEventListener("click", function (e) {
        e.preventDefault();
        closeMenu();
        $(it.id).scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
        // Chờ cuộn xong rồi mới đặt con trỏ, kẻo trình duyệt nhảy ngược lên.
        if (it.focus) setTimeout(function () { it.focus.focus({ preventScroll: true }); }, reduced ? 0 : 600);
      });
      menuPanel.appendChild(a);
    });

    // Thanh icon chỉ hiện khi khách đã rời khỏi bìa thiệp.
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

  /* ---------- Hoạt ảnh: kiểu xuất hiện theo từng phần ---------- */
  document.querySelectorAll(".label").forEach(splitLetters);
  document.querySelectorAll(".script-title, .save-title, .venue-name").forEach(function (n) { fx(n, "wipe"); });
  document.querySelectorAll(".sprig.reveal").forEach(function (n) { fx(n, "bloom"); });
  fx($("photo-story"), "zoom");
  fx($("calendar"), "zoom");
  fx($("map"), "zoom");
  document.querySelectorAll("#countdown > div").forEach(function (n, i) { n.style.setProperty("--d", (i * 120) + "ms"); });
  document.querySelectorAll(".rsvp-form").forEach(function (n) { fx(n, "zoom"); });
  document.querySelectorAll(".reveal:not(.in)").forEach(watch);

  // Bắn tim từ nút gửi khi lời chúc gửi thành công.
  function burstHearts(from) {
    if (reduced || !from.animate) return;
    var r = from.getBoundingClientRect();
    for (var i = 0; i < 22; i++) {
      var h = el("span", "burst-heart", i % 4 === 0 ? "✦" : "♥");
      var size = 12 + Math.random() * 16;
      h.style.cssText = "left:" + (r.left + r.width * Math.random()) + "px;top:" + (r.top + r.height / 2) + "px;font-size:" + size + "px";
      document.body.appendChild(h);
      var dx = (Math.random() - 0.5) * 260, dy = -(120 + Math.random() * 240);
      h.animate([
        { transform: "translate(0,0) scale(.4) rotate(0deg)", opacity: 0 },
        { transform: "translate(" + dx * 0.5 + "px," + dy * 0.7 + "px) scale(1) rotate(" + (Math.random() * 60 - 30) + "deg)", opacity: 1, offset: 0.35 },
        { transform: "translate(" + dx + "px," + dy + "px) scale(.8) rotate(" + (Math.random() * 120 - 60) + "deg)", opacity: 0 },
      ], { duration: 1400 + Math.random() * 900, delay: Math.random() * 250, easing: "cubic-bezier(.2,.7,.3,1)", fill: "both" })
        .onfinish = (function (node) { return function () { node.remove(); }; })(h);
    }
  }

  // Cuộn: ảnh bìa trôi chậm hơn nội dung (parallax) + đường dòng thời gian vẽ dần.
  if (!reduced) {
    var heroSec = $("hero"), heroPhoto = $("photo-hero"), heroWords = heroSec.querySelector(".hero-words");
    var tl = $("timeline");
    var queued = false;
    var onScroll = function () {
      queued = false;
      var y = window.scrollY, hh = heroSec.offsetHeight;
      if (y < hh) {
        heroPhoto.style.transform = "translate3d(0," + (y * 0.32) + "px,0) scale(" + (1 + y / hh * 0.08) + ")";
        heroWords.style.transform = "translate3d(0," + (y * 0.14) + "px,0)";
        heroWords.style.opacity = Math.max(0, 1 - y / (hh * 0.7));
      }
      if (tl.children.length) {
        var r = tl.getBoundingClientRect();
        var p = (window.innerHeight * 0.8 - r.top) / r.height;
        tl.style.setProperty("--p", Math.min(1, Math.max(0, p)));
      }
    };
    window.addEventListener("scroll", function () {
      if (!queued) { queued = true; requestAnimationFrame(onScroll); }
    }, { passive: true });
    onScroll();
  }
})();
