/* madodo.co.kr — interactions */
(function () {
  "use strict";

  /* mobile nav */
  var toggle = document.getElementById("navToggle");
  var nav = document.getElementById("siteNav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        nav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* header shadow + back to top */
  var head = document.getElementById("siteHead");
  var backTop = document.getElementById("backTop");
  function onScroll() {
    var y = window.pageYOffset || document.documentElement.scrollTop;
    if (head) head.classList.toggle("scrolled", y > 8);
    if (backTop) backTop.classList.toggle("show", y > 700);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  if (backTop) {
    backTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* category filter */
  var grid = document.getElementById("postGrid");
  var filterBar = document.querySelector(".filter");
  if (grid && filterBar) {
    var buttons = Array.prototype.slice.call(filterBar.querySelectorAll("button[data-filter]"));
    var cards = Array.prototype.slice.call(grid.querySelectorAll(".card"));
    var counter = document.getElementById("filterCount");

    function apply(cat, push) {
      var shown = 0;
      cards.forEach(function (card) {
        var match = cat === "all" || card.getAttribute("data-cat") === cat;
        card.hidden = !match;
        if (match) shown++;
      });
      buttons.forEach(function (b) {
        b.setAttribute("aria-pressed", b.getAttribute("data-filter") === cat ? "true" : "false");
      });
      if (counter) {
        counter.textContent = shown === cards.length
          ? "전체 " + cards.length + "편"
          : shown + " / " + cards.length + "편 표시";
      }
      if (push !== false) {
        if (cat === "all") {
          history.replaceState(null, "", location.pathname);
        } else {
          history.replaceState(null, "", "?cat=" + cat + "#articles");
        }
      }
    }

    buttons.forEach(function (b) {
      b.addEventListener("click", function () {
        apply(b.getAttribute("data-filter"));
      });
    });

    var param = new URLSearchParams(location.search).get("cat");
    var valid = buttons.some(function (b) { return b.getAttribute("data-filter") === param; });
    apply(valid ? param : "all", false);
  }

  /* reading progress (post pages) */
  var body = document.querySelector(".post-body");
  if (body) {
    var bar = document.createElement("div");
    bar.className = "progress";
    document.body.appendChild(bar);
    var update = function () {
      var rect = body.getBoundingClientRect();
      var total = body.offsetHeight - window.innerHeight * 0.6;
      var passed = -rect.top + window.innerHeight * 0.3;
      var pct = Math.max(0, Math.min(1, passed / Math.max(total, 1)));
      bar.style.width = (pct * 100).toFixed(2) + "%";
    };
    window.addEventListener("scroll", update, { passive: true });
    update();
  }

  /* toc highlight */
  var tocLinks = Array.prototype.slice.call(document.querySelectorAll(".toc a[href^='#']"));
  if (tocLinks.length && "IntersectionObserver" in window) {
    var map = {};
    tocLinks.forEach(function (a) { map[a.getAttribute("href").slice(1)] = a; });
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          tocLinks.forEach(function (a) { a.classList.remove("active"); });
          var link = map[en.target.id];
          if (link) link.classList.add("active");
        }
      });
    }, { rootMargin: "-90px 0px -70% 0px", threshold: 0 });
    Object.keys(map).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) obs.observe(el);
    });
  }

  /* share */
  var copyBtn = document.getElementById("copyLink");
  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var txt = location.href;
      var done = function () {
        var old = copyBtn.textContent;
        copyBtn.textContent = "복사됨";
        setTimeout(function () { copyBtn.textContent = old; }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(done, done);
      } else {
        var ta = document.createElement("textarea");
        ta.value = txt;
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand("copy"); } catch (e) {}
        document.body.removeChild(ta);
        done();
      }
    });
  }
  var shareBtn = document.getElementById("shareBtn");
  if (shareBtn) {
    shareBtn.addEventListener("click", function () {
      if (navigator.share) {
        navigator.share({ title: document.title, url: location.href }).catch(function () {});
      } else if (navigator.clipboard) {
        navigator.clipboard.writeText(location.href);
        shareBtn.textContent = "링크 복사됨";
      }
    });
  }
})();
