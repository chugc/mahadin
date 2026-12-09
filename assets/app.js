/* ==========================================================================
   মাহাদীন · HSC ২০২৭ মানবিক — shared behaviour
   No dependencies, no build step. Progressive enhancement only.
   ========================================================================== */
(function () {
  "use strict";

  document.documentElement.classList.add("js");

  /* If a runtime error ever interrupts enhancement, restore the no-JS layout
     instead of leaving content hidden behind the .js reveal rules. */
  window.addEventListener("error", function () {
    document.documentElement.classList.remove("js");
  });

  /* ---------------------------------------------------------------------
     Small helpers
     --------------------------------------------------------------------- */
  var BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

  function bn(value) {
    return String(value).replace(/\d/g, function (digit) {
      return BN_DIGITS[Number(digit)];
    });
  }

  function padBn(value) {
    var text = bn(value);
    return text.length < 2 ? "০" + text : text;
  }

  var DAY_KEYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  var DAY_NAMES = ["রবিবার", "সোমবার", "মঙ্গলবার", "বুধবার", "বৃহস্পতিবার", "শুক্রবার", "শনিবার"];
  var PERIOD_LABELS = ["১ম", "২য়", "৩য়", "৪র্থ", "৫ম", "৬ষ্ঠ", "৭ম", "৮ম"];

  function dhakaDayIndex() {
    try {
      var key = new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Dhaka",
        weekday: "short"
      }).format(new Date());
      return DAY_KEYS.indexOf(key);
    } catch (error) {
      return new Date().getDay();
    }
  }

  function dhakaFormat(options) {
    try {
      return new Intl.DateTimeFormat("bn-BD", Object.assign({ timeZone: "Asia/Dhaka" }, options)).format(new Date());
    } catch (error) {
      try {
        return new Intl.DateTimeFormat("bn", options).format(new Date());
      } catch (secondError) {
        return "";
      }
    }
  }

  function dhakaDateLabel() {
    var date = dhakaFormat({ day: "numeric", month: "long", year: "numeric" });
    var weekday = dhakaFormat({ weekday: "long" });
    return date && weekday ? date + " · " + weekday : date || weekday;
  }

  /* ---------------------------------------------------------------------
     Data
     --------------------------------------------------------------------- */
  var SUBJECTS = {
    sociology: { name: "সমাজবিজ্ঞান", cls: "subject--sociology" },
    civics: { name: "পৌরনীতি ও সুশাসন", cls: "subject--civics" },
    economics: { name: "অর্থনীতি", cls: "subject--economics" },
    history: { name: "ইতিহাস", cls: "subject--history" },
    bangla: { name: "বাংলা ১ম পত্র", cls: "subject--bangla" },
    bangla2: { name: "বাংলা ২য় পত্র", cls: "subject--bangla2" },
    english: { name: "ইংরেজি ১ম পত্র", cls: "subject--english" },
    english2: { name: "ইংরেজি ২য় পত্র", cls: "subject--english2" },
    ict: { name: "তথ্য ও যোগাযোগ প্রযুক্তি", cls: "subject--ict" }
  };

  /* Subject pages live in ./subjects/<slug>.html; routine keys are shorter. */
  var SUBJECT_SLUGS = { bangla2: "bangla-2", english2: "english-2" };

  function subjectUrl(subjectId) {
    var slug = SUBJECT_SLUGS[subjectId] || subjectId;
    var base = document.currentScript && document.currentScript.src
      ? document.currentScript.src.replace(/assets\/app\.js.*$/, "")
      : "";
    return base + "subjects/" + slug + ".html";
  }

  var ROUTINE = {
    periods: [
      { time: "৯:০০ – ৯:৪৫" },
      { time: "৯:৪৫ – ১০:৩০" },
      { time: "১০:৩০ – ১১:১৫" },
      { time: "১১:১৫ – ১২:০০" },
      { time: "১২:০০ – ১২:৪৫" },
      { time: "১:৩০ – ২:১৫" },
      { time: "২:১৫ – ৩:০০" },
      { time: "৩:০০ – ৩:৪৫" }
    ],
    break: { time: "১২:৪৫ – ১:৩০", duration: "৪৫ মিনিট" },
    days: [
      { name: "রবিবার", classes: ["english", "ict", "bangla", "history", "sociology", "economics", "civics", "english2"] },
      { name: "সোমবার", classes: ["civics", "sociology", "bangla2", "economics", "history", "bangla", "english", "english2"] },
      { name: "মঙ্গলবার", classes: ["history", "bangla", "english", "civics", "economics", "english2", "sociology", "bangla2"] },
      { name: "বুধবার", classes: ["sociology", "economics", "history", "english", "civics", "ict", "bangla", "bangla2"] },
      { name: "বৃহস্পতিবার", classes: ["economics", "civics", "english", "ict", "bangla", "sociology", "history", "english2"] }
    ]
  };

  var EXAM_START = new Date("2027-06-06T10:00:00+06:00");
  var EXAM_END = new Date("2027-07-07T23:59:59+06:00");

  /* ---------------------------------------------------------------------
     Theme
     --------------------------------------------------------------------- */
  var root = document.documentElement;
  var themeToggle = document.querySelector(".theme-toggle");
  var THEME_KEY = "mahadin-theme";

  function currentTheme() {
    return root.getAttribute("data-theme") === "dark" ? "dark" : "light";
  }

  function syncThemeToggle() {
    if (!themeToggle) return;
    var dark = currentTheme() === "dark";
    themeToggle.setAttribute("aria-pressed", String(dark));
    themeToggle.setAttribute("aria-label", dark ? "লাইট মোডে যান" : "ডার্ক মোডে যান");
    themeToggle.setAttribute("title", dark ? "লাইট মোডে যান" : "ডার্ক মোডে যান");
  }

  function setTheme(theme, persist) {
    root.setAttribute("data-theme", theme === "dark" ? "dark" : "light");
    syncThemeToggle();
    if (persist) {
      try {
        localStorage.setItem(THEME_KEY, theme);
      } catch (error) {
        /* storage may be unavailable; the choice still works for this page */
      }
    }
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      setTheme(currentTheme() === "dark" ? "light" : "dark", true);
    });
  }

  window.addEventListener("storage", function (event) {
    if (event.key === THEME_KEY && event.newValue) {
      setTheme(event.newValue, false);
    }
  });

  if (window.matchMedia) {
    var darkQuery = window.matchMedia("(prefers-color-scheme: dark)");
    var onSystemChange = function (event) {
      var stored = null;
      try {
        stored = localStorage.getItem(THEME_KEY);
      } catch (error) {
        stored = null;
      }
      if (!stored) {
        setTheme(event.matches ? "dark" : "light", false);
      }
    };
    if (darkQuery.addEventListener) {
      darkQuery.addEventListener("change", onSystemChange);
    } else if (darkQuery.addListener) {
      darkQuery.addListener(onSystemChange);
    }
  }

  syncThemeToggle();

  /* ---------------------------------------------------------------------
     Header and mobile navigation
     --------------------------------------------------------------------- */
  var header = document.querySelector(".site-header");
  var nav = document.getElementById("site-nav");
  var menuToggle = document.querySelector(".menu-toggle");

  function onHeaderScroll() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  }

  window.addEventListener("scroll", onHeaderScroll, { passive: true });
  onHeaderScroll();

  function closeMenu() {
    if (!nav || !menuToggle) return;
    nav.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
    document.body.classList.remove("nav-open");
  }

  function openMenu() {
    if (!nav || !menuToggle) return;
    nav.classList.add("is-open");
    menuToggle.setAttribute("aria-expanded", "true");
    document.body.classList.add("nav-open");
  }

  if (menuToggle && nav) {
    menuToggle.addEventListener("click", function () {
      var open = nav.classList.contains("is-open");
      if (open) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) closeMenu();
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeMenu();
    });

    document.addEventListener("click", function (event) {
      if (!nav.classList.contains("is-open")) return;
      if (nav.contains(event.target) || menuToggle.contains(event.target)) return;
      closeMenu();
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 920) closeMenu();
    });
  }

  /* ---------------------------------------------------------------------
     Today's classes (index page)
     --------------------------------------------------------------------- */
  var heroDate = document.getElementById("hero-date");
  var heroDay = document.getElementById("hero-day");
  var heroMeta = document.getElementById("hero-meta");
  var heroClasses = document.getElementById("hero-classes");
  var todayDate = document.getElementById("today-date");
  var todayTitle = document.getElementById("today-title");
  var todayHint = document.getElementById("today-hint");
  var todayNote = document.getElementById("today-note");
  var todaySchedule = document.getElementById("today-schedule");
  var todayTop = document.getElementById("today-top");
  var todayBottom = document.getElementById("today-bottom");
  var weekendCard = document.getElementById("weekend-card");
  var weekendNext = document.getElementById("weekend-next");

  function periodCard(index, subjectId) {
    var subject = SUBJECTS[subjectId];
    var period = ROUTINE.periods[index];
    if (!subject || !period) return "";
    return (
      '<article class="period-card ' + subject.cls + '">' +
        '<div class="period-top">' +
          '<span class="period-num">' + padBn(index + 1) + "</span>" +
          '<span class="period-time">' + period.time + "</span>" +
        "</div>" +
        '<h3><a href="' + subjectUrl(subjectId) + '">' + subject.name + "</a></h3>" +
        '<span class="period-tag">' + PERIOD_LABELS[index] + " ঘণ্টা</span>" +
      "</article>"
    );
  }

  function heroClass(index, subjectId) {
    var subject = SUBJECTS[subjectId];
    var period = ROUTINE.periods[index];
    if (!subject || !period) return "";
    return (
      '<div class="hero-class">' +
        "<time>" + period.time + "</time>" +
        '<strong><a href="' + subjectUrl(subjectId) + '">' + subject.name + "</a></strong>" +
      "</div>"
    );
  }

  function renderToday() {
    var dayIndex = dhakaDayIndex();
    var isWeekday = dayIndex >= 0 && dayIndex <= 4;
    var dateLabel = dhakaDateLabel();

    if (heroDate) heroDate.textContent = dateLabel;
    if (todayDate) todayDate.textContent = dateLabel;

    if (isWeekday) {
      var day = ROUTINE.days[dayIndex];

      if (heroDay) heroDay.textContent = day.name;
      if (heroMeta) heroMeta.textContent = "মোট ৮টি ঘণ্টা · ১টি বিরতি";
      if (heroClasses) {
        heroClasses.innerHTML = day.classes
          .slice(0, 3)
          .map(function (subjectId, index) {
            return heroClass(index, subjectId);
          })
          .join("");
      }

      if (todayTitle) todayTitle.textContent = "আজকের ক্লাস";
      if (todayHint) todayHint.textContent = "৮টি ঘণ্টা · ৫ম ঘণ্টার পরে ৪৫ মিনিট বিরতি";
      if (todayNote) {
        todayNote.textContent = "কলেজের নোটিশ অনুযায়ী ক্লাসের সময় বদলাতে পারে।";
      }

      if (todayTop && todayBottom) {
        todayTop.innerHTML = day.classes
          .slice(0, 5)
          .map(function (subjectId, index) {
            return periodCard(index, subjectId);
          })
          .join("");

        todayBottom.innerHTML = day.classes
          .slice(5)
          .map(function (subjectId, offset) {
            return periodCard(offset + 5, subjectId);
          })
          .join("");
      }

      if (todaySchedule) todaySchedule.hidden = false;
      if (weekendCard) weekendCard.hidden = true;
    } else {
      var nextDay = ROUTINE.days[0];
      var nextSubject = SUBJECTS[nextDay.classes[0]];
      var nextPeriod = ROUTINE.periods[0];

      if (heroDay) heroDay.textContent = "সাপ্তাহিক ছুটি";
      if (heroMeta) heroMeta.textContent = "আজ ক্লাস নেই · আগামী রবিবার থেকে আবার";
      if (heroClasses) {
        heroClasses.innerHTML = nextDay.classes
          .slice(0, 3)
          .map(function (subjectId, index) {
            return heroClass(index, subjectId);
          })
          .join("");
      }

      if (todayTitle) todayTitle.textContent = "আজ সাপ্তাহিক ছুটি";
      if (todayHint) todayHint.textContent = "শুক্রবার ও শনিবার ক্লাস নেই";
      if (todayNote) {
        todayNote.textContent = "আগামী রবিবার থেকে নিয়মিত ক্লাস শুরু হবে।";
      }

      if (weekendNext) {
        weekendNext.textContent =
          "আগামী রবিবার " +
          nextPeriod.time +
          " · " +
          nextSubject.name;
      }

      if (todaySchedule) todaySchedule.hidden = true;
      if (weekendCard) weekendCard.hidden = false;
    }
  }

  /* ---------------------------------------------------------------------
     Routine page
     --------------------------------------------------------------------- */
  var routineMobile = document.getElementById("routine-mobile");
  var routineTable = document.querySelector(".routine-table");
  var dayTabs = Array.prototype.slice.call(document.querySelectorAll(".day-tab"));
  var selectedDay = null;

  function markActualToday() {
    var dayIndex = dhakaDayIndex();
    if (dayIndex < 0 || dayIndex > 4 || !routineTable) return;
    var targets = routineTable.querySelectorAll('[data-day="' + dayIndex + '"]');
    Array.prototype.forEach.call(targets, function (element) {
      element.classList.add("is-today");
    });
  }

  function clearSelection() {
    if (!routineTable) return;
    var targets = routineTable.querySelectorAll("[data-day]");
    Array.prototype.forEach.call(targets, function (element) {
      element.classList.remove("is-selected");
    });
  }

  function selectDay(dayIndex) {
    selectedDay = dayIndex;
    if (!routineTable) return;
    clearSelection();
    var targets = routineTable.querySelectorAll('[data-day="' + dayIndex + '"]');
    Array.prototype.forEach.call(targets, function (element) {
      element.classList.add("is-selected");
    });
    dayTabs.forEach(function (tab) {
      var value = tab.getAttribute("data-day");
      tab.setAttribute("aria-pressed", String(value === String(dayIndex)));
    });
  }

  function mobilePeriod(index, subjectId) {
    var subject = SUBJECTS[subjectId];
    var period = ROUTINE.periods[index];
    if (!subject || !period) return "";
    return (
      '<a class="mobile-period ' + subject.cls + '" href="' + subjectUrl(subjectId) + '">' +
        '<span class="mtime">' + period.time + "<br>" + PERIOD_LABELS[index] + " ঘণ্টা</span>" +
        '<span class="msub">' + subject.name + "</span>" +
      "</a>"
    );
  }

  function mobileBreak() {
    return (
      '<div class="mobile-break">' +
        '<svg class="icon" aria-hidden="true"><use href="#i-coffee"></use></svg>' +
        "<span><strong>বিরতি</strong> · " + ROUTINE.break.time + " · " + ROUTINE.break.duration + "</span>" +
      "</div>"
    );
  }

  function renderMobileDay(dayIndex) {
    if (!routineMobile) return;
    var day = ROUTINE.days[dayIndex];
    var html = '<div class="mobile-day">';
    html += '<div class="mobile-day-head"><h3>' + day.name + '</h3><span>' + day.classes.length + "টি ঘণ্টা</span></div>";

    day.classes.forEach(function (subjectId, index) {
      if (index === 5) html += mobileBreak();
      html += mobilePeriod(index, subjectId);
    });

    html += "</div>";
    routineMobile.innerHTML = html;
  }

  function renderMobileAll() {
    if (!routineMobile) return;
    var html = "";
    ROUTINE.days.forEach(function (day) {
      html += '<div class="mobile-day">';
      html += '<div class="mobile-day-head"><h3>' + day.name + '</h3><span>' + day.classes.length + "টি ঘণ্টা</span></div>";
      day.classes.forEach(function (subjectId, index) {
        if (index === 5) html += mobileBreak();
        html += mobilePeriod(index, subjectId);
      });
      html += "</div>";
    });
    routineMobile.innerHTML = html;
  }

  if (routineMobile) {
    var initialDay = dhakaDayIndex();
    if (initialDay < 0 || initialDay > 4) initialDay = 0;
    markActualToday();
    selectDay(initialDay);
    renderMobileDay(initialDay);
  }

  function renderRoutineToday() {
    var dayIndex = dhakaDayIndex();
    var isWeekday = dayIndex >= 0 && dayIndex <= 4;
    var label = document.getElementById("routine-today-label");
    var summary = document.getElementById("routine-today-summary");

    if (isWeekday) {
      var day = ROUTINE.days[dayIndex];
      var firstSubject = SUBJECTS[day.classes[0]];
      if (label) label.textContent = "আজ: " + day.name;
      if (summary) {
        summary.textContent =
          day.name +
          " · ৮টি ঘণ্টা · প্রথম ঘণ্টা " +
          ROUTINE.periods[0].time +
          " · " +
          firstSubject.name;
      }
    } else {
      if (label) label.textContent = "আজ: সাপ্তাহিক ছুটি";
      if (summary) {
        summary.textContent =
          "আজ ক্লাস নেই · আগামী রবিবার " +
          ROUTINE.periods[0].time +
          " থেকে ক্লাস শুরু";
      }
    }
  }

  if (document.getElementById("routine-today-summary")) {
    renderRoutineToday();
  }

  if (document.getElementById("today")) {
    renderToday();
  }

  dayTabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      var value = tab.getAttribute("data-day");
      if (value === "all") {
        selectedDay = null;
        clearSelection();
        dayTabs.forEach(function (item) {
          item.setAttribute("aria-pressed", String(item === tab));
        });
        renderMobileAll();
      } else {
        selectDay(Number(value));
        renderMobileDay(Number(value));
      }
    });
  });

  /* ---------------------------------------------------------------------
     Subject filter
     --------------------------------------------------------------------- */
  var subjectFilterButtons = Array.prototype.slice.call(document.querySelectorAll("[data-subject-filter]"));
  var subjectCards = Array.prototype.slice.call(document.querySelectorAll(".subject-card"));

  subjectFilterButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      var filter = button.getAttribute("data-subject-filter");
      subjectFilterButtons.forEach(function (item) {
        item.setAttribute("aria-pressed", String(item === button));
      });
      subjectCards.forEach(function (card) {
        var group = card.getAttribute("data-group");
        card.classList.toggle("is-hidden", filter !== "all" && group !== filter);
      });
    });
  });

  /* ---------------------------------------------------------------------
     Exam filter
     --------------------------------------------------------------------- */
  var examFilterButtons = Array.prototype.slice.call(document.querySelectorAll("[data-exam-filter]"));
  var examPapers = Array.prototype.slice.call(document.querySelectorAll(".exam-paper"));
  var examItems = Array.prototype.slice.call(document.querySelectorAll(".exam-item"));
  var examEmpty = document.getElementById("exam-empty");

  function applyExamFilter(mode) {
    examPapers.forEach(function (paper) {
      var group = paper.getAttribute("data-group");
      paper.classList.toggle("is-hidden", mode === "arts" && group === "other");
    });

    var visibleItems = 0;
    examItems.forEach(function (item) {
      var visiblePapers = item.querySelectorAll(".exam-paper:not(.is-hidden)").length;
      var hidden = visiblePapers === 0;
      item.classList.toggle("is-hidden", hidden);
      if (!hidden) visibleItems += 1;
    });

    if (examEmpty) examEmpty.classList.toggle("is-visible", visibleItems === 0);

    examFilterButtons.forEach(function (button) {
      button.setAttribute("aria-pressed", String(button.getAttribute("data-exam-filter") === mode));
    });
  }

  examFilterButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      applyExamFilter(button.getAttribute("data-exam-filter"));
    });
  });

  /* ---------------------------------------------------------------------
     Exam countdown
     --------------------------------------------------------------------- */
  var countdownNum = document.getElementById("countdown-num");
  var countdownLabel = document.getElementById("countdown-label");
  var countdownSub = document.getElementById("countdown-sub");

  function updateCountdown() {
    if (!countdownNum) return;
    var now = new Date();
    var diff = EXAM_START.getTime() - now.getTime();

    if (diff > 0) {
      var days = Math.ceil(diff / 86400000);
      countdownNum.innerHTML = bn(days) + " <small>দিন</small>";
      countdownLabel.textContent = "পরীক্ষা শুরু পর্যন্ত";
      countdownSub.textContent = "৬ জুন ২০২৭ · রবিবার · সকাল ১০টা";
    } else if (now.getTime() <= EXAM_END.getTime()) {
      countdownNum.innerHTML = "HSC";
      countdownLabel.textContent = "পরীক্ষা চলছে";
      countdownSub.textContent = "৬ জুন – ৭ জুলাই ২০২৭ · শুভকামনা";
    } else {
      countdownNum.innerHTML = "২০২৭";
      countdownLabel.textContent = "HSC ২০২৭ পরীক্ষা শেষ";
      countdownSub.textContent = "ফলাফল ও পরবর্তী তারিখের জন্য বোর্ডের নোটিশ দেখুন।";
    }
  }

  updateCountdown();
  window.setInterval(updateCountdown, 60000);

  /* ---------------------------------------------------------------------
     Print buttons
     --------------------------------------------------------------------- */
  Array.prototype.forEach.call(document.querySelectorAll("[data-print]"), function (button) {
    button.addEventListener("click", function () {
      window.print();
    });
  });

  /* ---------------------------------------------------------------------
     Back to top
     --------------------------------------------------------------------- */
  var backToTop = document.querySelector(".back-to-top");
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function onBackToTopScroll() {
    if (!backToTop) return;
    backToTop.classList.toggle("is-visible", window.scrollY > 600);
  }

  window.addEventListener("scroll", onBackToTopScroll, { passive: true });
  onBackToTopScroll();

  if (backToTop) {
    backToTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });
  }

  /* ---------------------------------------------------------------------
     Reveal on scroll
     --------------------------------------------------------------------- */
  var revealElements = Array.prototype.slice.call(document.querySelectorAll(".reveal"));

  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealElements.forEach(function (element) {
      element.classList.add("is-visible");
    });
  } else {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealElements.forEach(function (element) {
      observer.observe(element);
    });
  }

  /* ---------------------------------------------------------------------
     Current year
     --------------------------------------------------------------------- */
  Array.prototype.forEach.call(document.querySelectorAll("[data-year]"), function (element) {
    element.textContent = bn(new Date().getFullYear());
  });
})();
