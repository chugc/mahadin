/* Chapter tracker — remembers ticks in localStorage, shows progress per subject. */
(function () {
  "use strict";

  var STORAGE_KEY = "mahadin-tracker";
  var boxes = Array.prototype.slice.call(document.querySelectorAll("[data-track]"));
  if (!boxes.length) return;

  var totalEl = document.getElementById("tracker-total");
  var pctEl = document.getElementById("tracker-pct");
  var fillEl = document.getElementById("tracker-fill");
  var doneEl = document.getElementById("tracker-done");
  var resetBtn = document.getElementById("tracker-reset");
  var filters = Array.prototype.slice.call(document.querySelectorAll("[data-tracker-filter]"));
  var groups = Array.prototype.slice.call(document.querySelectorAll(".track-subject"));

  var state = read();

  function read() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      var parsed = raw ? JSON.parse(raw) : null;
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch (error) {
      return {};
    }
  }

  function save() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      /* private mode: keep the in-memory state only */
    }
  }

  function bn(value) {
    var digits = "০১২৩৪৫৬৭৮৯";
    return String(value).replace(/[0-9]/g, function (d) {
      return digits.charAt(Number(d));
    });
  }

  function apply() {
    boxes.forEach(function (box) {
      box.checked = state[box.getAttribute("data-track")] === true;
    });
  }

  function update() {
    var done = 0;
    var perSubject = {};

    boxes.forEach(function (box) {
      var key = box.getAttribute("data-track") || "";
      var subject = key.split(":")[0];
      if (!perSubject[subject]) perSubject[subject] = { done: 0, total: 0 };
      perSubject[subject].total += 1;
      if (box.checked) {
        perSubject[subject].done += 1;
        done += 1;
      }
    });

    Object.keys(perSubject).forEach(function (subject) {
      var info = perSubject[subject];
      var percent = info.total ? Math.round((info.done / info.total) * 100) : 0;
      var doneNode = document.querySelector('[data-done="' + subject + '"]');
      var pctNode = document.querySelector('[data-pct="' + subject + '"]');
      var fillNode = document.querySelector('[data-fill="' + subject + '"]');
      if (doneNode) doneNode.textContent = bn(info.done);
      if (pctNode) pctNode.textContent = bn(percent) + "%";
      if (fillNode) fillNode.style.width = percent + "%";
      var card = document.querySelector('.track-subject[data-subject="' + subject + '"]');
      if (card) card.classList.toggle("is-complete", info.total > 0 && info.done === info.total);
    });

    var percent = boxes.length ? Math.round((done / boxes.length) * 100) : 0;
    if (totalEl) totalEl.textContent = bn(boxes.length);
    if (doneEl) doneEl.textContent = bn(done);
    if (pctEl) pctEl.textContent = bn(percent) + "%";
    if (fillEl) fillEl.style.width = percent + "%";
    var labelEl = document.getElementById("tracker-pct-label");
    if (labelEl) labelEl.textContent = bn(percent) + "%";
  }

  /* The subject title inside <summary> is a link — don't toggle the panel. */
  Array.prototype.forEach.call(document.querySelectorAll(".track-title a"), function (link) {
    link.addEventListener("click", function (event) {
      event.stopPropagation();
    });
  });

  boxes.forEach(function (box) {
    box.addEventListener("change", function () {
      var key = box.getAttribute("data-track");
      if (box.checked) {
        state[key] = true;
      } else {
        delete state[key];
      }
      save();
      update();
    });
  });

  if (resetBtn) {
    resetBtn.addEventListener("click", function () {
      if (!window.confirm("সব টিক মুছে ফেলবেন? এটা ফেরানো যাবে না।")) return;
      state = {};
      save();
      apply();
      update();
    });
  }

  filters.forEach(function (button) {
    button.addEventListener("click", function () {
      var mode = button.getAttribute("data-tracker-filter");
      groups.forEach(function (group) {
        var kind = group.getAttribute("data-group");
        group.hidden = mode !== "all" && kind !== mode;
      });
      filters.forEach(function (item) {
        item.setAttribute("aria-pressed", String(item === button));
      });
    });
  });

  apply();
  update();
})();
