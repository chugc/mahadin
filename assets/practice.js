/* MCQ practice — runs straight from window.MCQ_SETS (assets/mcq-data.js). */
(function () {
  "use strict";

  var board = document.getElementById("quiz-board");
  if (!board || !window.MCQ_SETS || !window.MCQ_SETS.length) return;

  var sets = window.MCQ_SETS;
  var setButtons = Array.prototype.slice.call(document.querySelectorAll("[data-quiz-set]"));
  var chapterSelect = document.getElementById("quiz-chapter");
  var startBtn = document.getElementById("quiz-start");
  var statusEl = document.getElementById("quiz-status");
  var progressEl = document.getElementById("quiz-progress");
  var scoreEl = document.getElementById("quiz-score");
  var barEl = document.getElementById("quiz-fill");

  var KEYS = ["ক", "খ", "গ", "ঘ"];
  var activeSet = sets[0];
  var queue = [];
  var index = 0;
  var score = 0;
  var answered = false;

  function bn(value) {
    var digits = "০১২৩৪৫৬৭৮৯";
    return String(value).replace(/[0-9]/g, function (d) {
      return digits.charAt(Number(d));
    });
  }

  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function chapterTitle(set, id) {
    for (var i = 0; i < set.chapters.length; i += 1) {
      if (set.chapters[i].id === id) return set.chapters[i].t;
    }
    return "সাধারণ";
  }

  function fillChapters() {
    if (!chapterSelect) return;
    var html = '<option value="all">সব অধ্যায় · ' + bn(activeSet.questions.length) + "টি প্রশ্ন</option>";
    activeSet.chapters.forEach(function (chapter) {
      var count = activeSet.questions.filter(function (q) {
        return q.c === chapter.id;
      }).length;
      if (!count) return;
      html +=
        '<option value="' + escapeHtml(chapter.id) + '">' +
        escapeHtml(chapter.t) + " · " + bn(count) + "টি</option>";
    });
    chapterSelect.innerHTML = html;
  }

  function selectSet(id) {
    var next = sets.filter(function (set) {
      return set.id === id;
    })[0];
    if (!next) return;
    activeSet = next;
    setButtons.forEach(function (button) {
      button.setAttribute("aria-pressed", String(button.getAttribute("data-quiz-set") === id));
    });
    fillChapters();
  }

  function buildQueue() {
    var chapter = chapterSelect ? chapterSelect.value : "all";
    queue = activeSet.questions.filter(function (q) {
      return chapter === "all" || q.c === chapter;
    });
    index = 0;
    score = 0;
    answered = false;
  }

  function updateMeters() {
    var position = queue.length ? Math.min(index + 1, queue.length) : 0;
    if (progressEl) progressEl.textContent = bn(position) + " / " + bn(queue.length);
    if (scoreEl) scoreEl.textContent = bn(score);
    if (barEl) barEl.style.width = (queue.length ? (position / queue.length) * 100 : 0) + "%";
  }

  function renderQuestion() {
    if (index >= queue.length) {
      renderFinish();
      return;
    }
    answered = false;
    var q = queue[index];
    var options = q.o
      .map(function (text, i) {
        return (
          '<button class="quiz-option" type="button" data-option="' + i + '">' +
          '<span class="quiz-key">' + KEYS[i] + "</span>" +
          "<span>" + escapeHtml(text) + "</span></button>"
        );
      })
      .join("");

    board.innerHTML =
      '<article class="quiz-card">' +
        '<div class="quiz-meta"><span>প্রশ্ন ' + bn(index + 1) + " / " + bn(queue.length) + "</span>" +
        '<span class="quiz-chapter">' + escapeHtml(chapterTitle(activeSet, q.c)) + "</span></div>" +
        '<h2 class="quiz-prompt">' + escapeHtml(q.q) + "</h2>" +
        '<div class="quiz-options" role="group" aria-label="উত্তরের অপশন">' + options + "</div>" +
        '<div class="quiz-feedback" id="quiz-feedback" hidden aria-live="polite"></div>' +
        '<div class="quiz-actions"><button class="btn btn--primary btn--sm" type="button" id="quiz-next" disabled>পরবর্তী প্রশ্ন</button></div>' +
      "</article>";

    Array.prototype.forEach.call(board.querySelectorAll(".quiz-option"), function (button) {
      button.addEventListener("click", function () {
        answer(Number(button.getAttribute("data-option")));
      });
    });

    var next = document.getElementById("quiz-next");
    if (next) next.addEventListener("click", function () {
      index += 1;
      renderQuestion();
    });

    if (statusEl) statusEl.textContent = "চলছে — উত্তর বেছে নিন।";
    updateMeters();
  }

  function answer(choice) {
    if (answered) return;
    answered = true;
    var q = queue[index];
    var correct = q.a;
    var options = Array.prototype.slice.call(board.querySelectorAll(".quiz-option"));

    options.forEach(function (button, i) {
      button.disabled = true;
      if (i === correct) button.classList.add("is-correct");
      else if (i === choice) button.classList.add("is-wrong");
      else button.classList.add("is-dim");
    });

    if (choice === correct) score += 1;

    var feedback = document.getElementById("quiz-feedback");
    if (feedback) {
      feedback.hidden = false;
      feedback.className = "quiz-feedback " + (choice === correct ? "is-correct" : "is-wrong");
      feedback.innerHTML =
        "<strong>" + (choice === correct ? "সঠিক উত্তর।" : "ঠিক হয়নি — সঠিক উত্তর: " + KEYS[correct] + "।") + "</strong>" +
        (q.e ? "<span>" + escapeHtml(q.e) + "</span>" : "");
    }

    var next = document.getElementById("quiz-next");
    if (next) {
      next.disabled = false;
      next.textContent = index + 1 >= queue.length ? "ফলাফল দেখুন" : "পরবর্তী প্রশ্ন";
      next.focus();
    }
    if (statusEl) statusEl.textContent = choice === correct ? "সঠিক হয়েছে।" : "ভুল হয়েছে — ব্যাখ্যা দেখুন।";
    updateMeters();
  }

  function renderFinish() {
    var percent = queue.length ? Math.round((score / queue.length) * 100) : 0;
    board.innerHTML =
      '<article class="quiz-card quiz-result">' +
        '<p class="eyebrow">ফলাফল</p>' +
        '<h2 class="quiz-prompt">' + bn(score) + " / " + bn(queue.length) + " সঠিক</h2>" +
        '<p class="section-lead">সঠিকতার হার ' + bn(percent) + "%. " +
        (percent >= 80 ? "দারুণ — এই অধ্যায়গুলো রিভিশন শেষ ধরে নিতে পারেন।" :
         percent >= 50 ? "ভালো ভিত্তি — ভুল প্রশ্নগুলোর ব্যাখ্যা আরেকবার দেখুন।" :
         "চিন্তা নেই — ব্যাখ্যাগুলো পড়ে আবার চেষ্টা করুন।") + "</p>" +
        '<div class="quiz-actions">' +
          '<button class="btn btn--primary btn--sm" type="button" id="quiz-again">আবার শুরু করুন</button>' +
        "</div>" +
      "</article>";
    if (progressEl) progressEl.textContent = bn(queue.length) + " / " + bn(queue.length);
    if (barEl) barEl.style.width = "100%";
    if (statusEl) statusEl.textContent = "সেট শেষ।";
    var again = document.getElementById("quiz-again");
    if (again) again.addEventListener("click", function () {
      buildQueue();
      renderQuestion();
    });
  }

  setButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      selectSet(button.getAttribute("data-quiz-set"));
      board.innerHTML = '<p class="quiz-placeholder">সেট বদলানো হয়েছে — “শুরু করুন” চাপুন।</p>';
      if (statusEl) statusEl.textContent = "প্রস্তুত।";
    });
  });

  if (startBtn) {
    startBtn.addEventListener("click", function () {
      buildQueue();
      if (!queue.length) {
        board.innerHTML = '<p class="quiz-placeholder">এই অধ্যায়ে এখনো প্রশ্ন যোগ করা হয়নি।</p>';
        return;
      }
      renderQuestion();
    });
  }

  selectSet(activeSet.id);
  board.innerHTML = '<p class="quiz-placeholder">সেট ও অধ্যায় বেছে নিয়ে “শুরু করুন” চাপুন। মোট ' +
    bn(activeSet.questions.length) + "টি প্রশ্ন প্রস্তুত আছে।</p>";
  updateMeters();
})();
