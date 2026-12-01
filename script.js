(function () {
  "use strict";

  document.getElementById("year").textContent = new Date().getFullYear();

  /* ---------- Swift app screenshots ----------
     Drop PNG/JPG files into assets/screenshots/ named todo-1.png, todo-2.png, quiz-1.png ...
     Up to 4 per app. Anything missing is skipped; if none exist, a placeholder shows. */
  document.querySelectorAll(".shots").forEach(function (box) {
    var key = box.getAttribute("data-shots");
    var loaded = 0, pending = 4;
    function done() {
      pending--;
      if (pending === 0 && loaded === 0) {
        var p = document.createElement("div");
        p.className = "placeholder";
        p.textContent = "Screenshots coming soon";
        box.appendChild(p);
      }
    }
    for (var i = 1; i <= 4; i++) {
      (function (n) {
        var img = new Image();
        img.alt = box.getAttribute("aria-label").replace("screenshots", "screen " + n);
        img.onload = function () { loaded++; box.appendChild(img); var note = document.querySelector('[data-note="' + key + '"]'); if (note) note.hidden = false; done(); };
        img.onerror = function () { done(); };
        img.src = "assets/screenshots/" + key + "-" + n + ".png";
      })(i);
    }
  });

  /* ---------- Live world clock ---------- */
  var CITIES = [
    { name: "Bahrain", tz: "Asia/Bahrain" },
    { name: "Riyadh", tz: "Asia/Riyadh" },
    { name: "Dubai", tz: "Asia/Dubai" },
    { name: "London", tz: "Europe/London" },
    { name: "New York", tz: "America/New_York" }
  ];
  var EXTRA = [
    { name: "Doha", tz: "Asia/Qatar" },
    { name: "Kuwait City", tz: "Asia/Kuwait" },
    { name: "Cairo", tz: "Africa/Cairo" },
    { name: "Istanbul", tz: "Europe/Istanbul" },
    { name: "Paris", tz: "Europe/Paris" },
    { name: "Karachi", tz: "Asia/Karachi" },
    { name: "Mumbai", tz: "Asia/Kolkata" },
    { name: "Singapore", tz: "Asia/Singapore" },
    { name: "Tokyo", tz: "Asia/Tokyo" },
    { name: "Sydney", tz: "Australia/Sydney" },
    { name: "Los Angeles", tz: "America/Los_Angeles" },
    { name: "Toronto", tz: "America/Toronto" }
  ];

  var wrap = document.getElementById("clocks");
  var select = document.getElementById("zone-select");
  var shown = [];

  var localTz = (Intl.DateTimeFormat().resolvedOptions().timeZone) || "UTC";

  function fmt(tz, opts) {
    return new Intl.DateTimeFormat("en-GB", Object.assign({ timeZone: tz }, opts));
  }

  function makeCard(city, isLocal, removable) {
    var el = document.createElement("div");
    el.className = "clock" + (isLocal ? " local" : "");
    el.setAttribute("data-tz", city.tz);
    el.innerHTML =
      '<div class="city"></div><div class="time" role="timer"></div><div class="date"></div>' +
      '<div class="meta"><span class="offset"></span><span class="daynight"><i class="dot"></i><span class="dn"></span></span></div>';
    el.querySelector(".city").textContent = city.name;
    if (removable) {
      var b = document.createElement("button");
      b.className = "remove"; b.type = "button";
      b.setAttribute("aria-label", "Remove " + city.name);
      b.textContent = "×";
      b.onclick = function () {
        wrap.removeChild(el);
        shown = shown.filter(function (t) { return t !== city.tz; });
        refreshSelect();
      };
      el.appendChild(b);
    }
    wrap.appendChild(el);
    shown.push(city.tz);
  }

  function tick() {
    var now = new Date();
    wrap.querySelectorAll(".clock").forEach(function (el) {
      var tz = el.getAttribute("data-tz");
      el.querySelector(".time").textContent =
        fmt(tz, { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }).format(now);
      el.querySelector(".date").textContent =
        fmt(tz, { weekday: "long", day: "numeric", month: "short" }).format(now);
      var parts = fmt(tz, { timeZoneName: "shortOffset" }).formatToParts(now);
      var off = parts.filter(function (p) { return p.type === "timeZoneName"; })[0];
      el.querySelector(".offset").textContent = off ? off.value : "";
      var hour = parseInt(fmt(tz, { hour: "2-digit", hour12: false }).format(now), 10) % 24;
      var day = hour >= 6 && hour < 18;
      el.classList.toggle("night", !day);
      el.querySelector(".dn").textContent = day ? "Daytime" : "Night";
    });
  }

  function refreshSelect() {
    select.innerHTML = "";
    EXTRA.concat(CITIES).filter(function (c) { return shown.indexOf(c.tz) === -1; })
      .forEach(function (c) {
        var o = document.createElement("option");
        o.value = c.tz; o.textContent = c.name;
        o.setAttribute("data-name", c.name);
        select.appendChild(o);
      });
    select.disabled = select.options.length === 0;
  }

  // "Your time" card first, unless your zone is already in the list
  var inList = CITIES.some(function (c) { return c.tz === localTz; });
  if (!inList) makeCard({ name: "Your time", tz: localTz }, true, false);
  CITIES.forEach(function (c) { makeCard(c, c.tz === localTz, false); });

  document.getElementById("add-clock").addEventListener("submit", function (e) {
    e.preventDefault();
    var opt = select.options[select.selectedIndex];
    if (!opt) return;
    makeCard({ name: opt.getAttribute("data-name"), tz: opt.value }, false, true);
    refreshSelect();
    tick();
  });

  refreshSelect();
  tick();
  setInterval(tick, 1000);
})();
