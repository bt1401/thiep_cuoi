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
  var qs = { get: function () { return null; } };
  try { qs = new URLSearchParams(location.search); } catch (err) { /* trình duyệt quá cũ */ }
  // Bộ màu: theo config, có thể xem thử nhanh bằng ?theme=emerald|burgundy|noir
  document.documentElement.dataset.theme = qs.get("theme") || W.theme || "emerald";

  var reduced = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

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
  var ceremony = parse(W.ceremony.date);
  var couple = W.bride.name + " & " + W.groom.name;
  var mono = W.bride.short.charAt(0) + " & " + W.groom.short.charAt(0);
  var mapsLink = function (q) { return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(q); };

  function setPhoto(node, src) {
    node.dataset.mono = mono;
    if (!src) { node.classList.add("empty"); return; }
    var img = new Image();
    img.alt = "";
    img.loading = node.id === "photo-hero" ? "eager" : "lazy";
    img.src = src;
    node.appendChild(img);
  }

  document.title = "Thiệp cưới " + couple;

  /* ---------- Ảnh bìa ---------- */
  var wide = window.matchMedia && matchMedia("(min-width: 860px)").matches;
  // Màn hình rộng ưu tiên ảnh bìa ngang (photos.heroWide) nếu có.
  setPhoto($("photo-hero"), (wide && W.photos.heroWide) || W.photos.hero);
  $("hero-names").textContent = couple;
  $("hero-date").textContent = party.dots;

  // Cánh hoa rơi
  if (!reduced) {
    for (var i = 0, petals = wide ? 34 : 16; i < petals; i++) {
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

  /* ---------- Lời mời ---------- */
  var guest = (qs.get("to") || qs.get("khach") || "").trim().slice(0, 60);
  if (guest) { $("guest").textContent = guest; $("guest").hidden = false; }

  $("inv-heading").textContent = W.invitation.heading;
  $("inv-body").textContent = W.invitation.body;
  $("inv-names").textContent = W.bride.name + " – " + W.groom.name;
  $("inv-closing").textContent = W.invitation.closing;
  $("inv-welcome").textContent = W.invitation.welcome;
  $("signature").textContent = W.bride.name + " – " + W.groom.name;
  $("foot-names").textContent = W.bride.name + " – " + W.groom.name;

  W.families.forEach(function (f) {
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

  /* ---------- Câu chuyện ---------- */
  $("story-teaser").textContent = W.story.teaser;
  setPhoto($("photo-story"), W.photos.story);
  (W.story.items || []).forEach(function (item) {
    var block = el("div", "reveal");
    var a = el("p", "bubble");
    a.append(el("b", "", W.bride.short), item.bride);
    var b = el("p", "bubble right");
    b.append(el("b", "", W.groom.short), item.groom);
    block.append(el("h3", "", item.q), a, b);
    $("story-items").appendChild(block);
  });

  /* ---------- Album + lightbox ---------- */
  var lightbox = $("lightbox");
  var lastFocus = null;
  function closeLightbox() {
    lightbox.hidden = true;
    if (lastFocus) lastFocus.focus();
  }
  var gallery = W.photos.gallery || [];
  if (!gallery.length) $("gallery-sec").hidden = true;
  gallery.forEach(function (src, i) {
    var b = el("button", "ph reveal");
    b.type = "button";
    setPhoto(b, src);
    if (src) {
      b.setAttribute("aria-label", "Xem ảnh " + (i + 1));
      b.addEventListener("click", function () {
        lastFocus = b;
        lightbox.querySelector("img").src = src;
        lightbox.hidden = false;
        lightbox.querySelector("button").focus();
      });
    } else {
      b.disabled = true;
    }
    $("gallery").appendChild(b);
  });
  lightbox.addEventListener("click", closeLightbox);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !lightbox.hidden) closeLightbox();
  });

  /* ---------- Save the date + lịch ---------- */
  $("when-time").textContent = party.time + ", " + party.weekday;
  $("when-date").textContent = party.dots;
  $("when-lunar").textContent = "(" + W.party.lunar + ")";

  (function buildCalendar() {
    var cal = $("calendar");
    ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].forEach(function (d) {
      cal.appendChild(el("div", "dow", d));
    });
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

  /* ---------- Lịch trình ---------- */
  [[W.ceremony, ceremony], [W.party, party]].forEach(function (pair) {
    var e = pair[0], t = pair[1];
    var box = el("article", "ev-card reveal");
    var place = e.hall ? e.place + " · " + e.hall : e.place;
    var link = el("a", "btn btn-outline btn-sm", "Chỉ đường");
    link.href = mapsLink(e.mapQuery);
    link.target = "_blank";
    link.rel = "noopener";
    var end = new Date(t.at.getTime() + 2 * 3600 * 1000);
    var stamp = function (d) { return d.toISOString().replace(/[-:]|\.\d{3}/g, ""); };
    var cal = el("a", "add-cal", "Thêm vào lịch");
    cal.href = "https://calendar.google.com/calendar/render?action=TEMPLATE" +
      "&text=" + encodeURIComponent(e.title + " " + couple) +
      "&dates=" + stamp(t.at) + "/" + stamp(end) +
      "&location=" + encodeURIComponent(place + ", " + e.address);
    cal.target = "_blank";
    cal.rel = "noopener";
    box.append(
      el("h3", "", e.title),
      el("p", "event-time", t.time),
      el("p", "event-day", t.weekday + ", " + t.dots),
      el("p", "lunar", "(" + e.lunar + ")"),
      el("p", "event-place", place),
      el("p", "event-addr", e.address),
      link,
      cal
    );
    $("event-list").appendChild(box);
  });

  /* ---------- Địa điểm + bản đồ nhúng ---------- */
  $("venue-kind").textContent = W.party.kind;
  $("venue-name").textContent = W.party.place;
  $("venue-hall").textContent = W.party.hall;
  $("venue-address").textContent = W.party.address;
  $("venue-map").href = mapsLink(W.party.mapQuery);
  var frame = el("iframe");
  frame.title = "Bản đồ " + W.party.place;
  frame.loading = "lazy";
  frame.referrerPolicy = "no-referrer-when-downgrade";
  frame.src = "https://maps.google.com/maps?q=" + encodeURIComponent(W.party.mapQuery) + "&z=15&ie=UTF8&output=embed";
  $("map").appendChild(frame);

  /* ---------- Đếm ngược tới tiệc cưới ---------- */
  var units = {};
  document.querySelectorAll("#countdown [data-u]").forEach(function (n) { units[n.dataset.u] = n; });
  function tick() {
    var s = Math.max(0, Math.floor((party.at - Date.now()) / 1000));
    units.d.textContent = Math.floor(s / 86400);
    units.h.textContent = Math.floor(s / 3600) % 24;
    units.m.textContent = Math.floor(s / 60) % 60;
    units.s.textContent = s % 60;
  }
  tick();
  setInterval(tick, 1000);

  /* ---------- Mừng cưới ---------- */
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
      if (g.account && navigator.clipboard) {
        var copy = el("button", "btn btn-outline btn-sm", "Sao chép số tài khoản");
        copy.type = "button";
        copy.addEventListener("click", function () {
          navigator.clipboard.writeText(g.account).then(function () {
            copy.textContent = "Đã sao chép ✓";
            setTimeout(function () { copy.textContent = "Sao chép số tài khoản"; }, 2000);
          });
        });
        card.appendChild(copy);
      }
      $("gift-list").appendChild(card);
    });
  }

  /* ---------- Thả tim ---------- */
  $("heart-btn").addEventListener("click", function () {
    if (reduced) return;
    var r = this.getBoundingClientRect();
    for (var i = 0; i < 7; i++) {
      var h = el("span", "fly-heart", "♥");
      h.style.cssText =
        "left:" + (r.left + r.width / 2) + "px;top:" + (r.top + r.height / 2) + "px;" +
        "--dx:" + (Math.random() * 160 - 30) + "px;--dy:" + (140 + Math.random() * 220) + "px;" +
        "font-size:" + (14 + Math.random() * 16) + "px;animation-delay:" + (i * 70) + "ms";
      document.body.appendChild(h);
      h.addEventListener("animationend", function () { this.remove(); });
    }
  });

  /* ---------- Nhạc nền ---------- */
  var audio = null;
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
    btn.addEventListener("click", function () {
      if (audio.paused) audio.play().catch(function () {}); else audio.pause();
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
    gate.hidden = false;
    document.documentElement.classList.add("locked");
    $("gate-btn").addEventListener("click", function () {
      gate.classList.add("open");
      document.documentElement.classList.remove("locked");
      // Cú chạm này cho phép trình duyệt phát nhạc.
      if (audio) audio.play().catch(function () {});
      setTimeout(function () { gate.hidden = true; }, 1300);
    });
    $("gate-btn").focus();
  } else if (audio) {
    // Không có màn mở thiệp: bật nhạc ở lần chạm đầu tiên của khách.
    var first = function (e) {
      document.removeEventListener("pointerdown", first);
      if (!$("music-btn").contains(e.target)) audio.play().catch(function () {});
    };
    document.addEventListener("pointerdown", first);
  }

  /* ---------- RSVP ---------- */
  var form = $("rsvp-form");
  var msg = $("rsvp-msg");
  if (guest) form.name.value = guest;
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var data = {
      name: form.name.value.trim(),
      attend: form.attend.value,
      message: form.message.value.trim(),
      at: new Date().toISOString(),
    };
    msg.className = "form-msg";
    if (!data.name) {
      msg.textContent = "Bạn vui lòng nhập họ và tên.";
      msg.classList.add("error");
      form.name.focus();
      return;
    }
    var submit = form.querySelector("button[type=submit]");
    var thanks = data.attend === "yes"
      ? "Cảm ơn " + data.name + "! Hẹn gặp bạn tại tiệc cưới."
      : "Cảm ơn " + data.name + " đã phản hồi. Rất tiếc vì bạn không thể đến!";
    var done = function () {
      try { localStorage.setItem("wedding-rsvp", JSON.stringify(data)); } catch (err) { /* private mode */ }
      msg.textContent = thanks;
      submit.disabled = false;
    };

    if (!W.rsvpEndpoint) { done(); return; }
    submit.disabled = true;
    msg.textContent = "Đang gửi…";
    // text/plain + no-cors: tránh preflight, dùng được với Google Apps Script.
    fetch(W.rsvpEndpoint, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(data),
    }).then(done).catch(function () {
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
    if (navigator.clipboard) navigator.clipboard.writeText(url).then(ok, function () { prompt("Link thiệp:", url); });
    else prompt("Link thiệp:", url);
  });

  /* ---------- Hiệu ứng cuộn ---------- */
  var reveals = document.querySelectorAll(".reveal");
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
