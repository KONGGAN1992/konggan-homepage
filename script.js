/* 공간음향 홈페이지 — script.js
   1) 모바일 메뉴  2) 헤더 스크롤 상태  3) 시공사례 필터  4) 유튜브 영상 클릭 재생  5) 스크롤 등장 */
(function () {
  "use strict";

  var docEl = document.documentElement;
  // 스크립트가 돌 때만 등장 애니메이션의 초기 숨김(html.js .reveal)이 켜진다.
  docEl.classList.add("js");
  if (!("IntersectionObserver" in window)) {
    // 구형 브라우저는 등장 애니메이션 없이 바로 보여 준다.
    docEl.classList.remove("js");
  }

  /* ---------- 1) 모바일 메뉴 ---------- */
  var header = document.querySelector(".site-header");
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("primary-nav");

  if (header && toggle && nav) {
    var closeNav = function () {
      header.classList.remove("nav-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "메뉴 열기");
    };

    toggle.addEventListener("click", function () {
      var open = header.classList.toggle("nav-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
    });

    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) closeNav();
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && header.classList.contains("nav-open")) {
        closeNav();
        toggle.focus();
      }
    });

    document.addEventListener("click", function (e) {
      if (
        header.classList.contains("nav-open") &&
        !header.contains(e.target)
      ) {
        closeNav();
      }
    });
  }

  /* ---------- 2) 헤더 스크롤 상태 ---------- */
  if (header) {
    var onScroll = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 24);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- 3) 시공사례 필터 ---------- */
  var filterButtons = Array.prototype.slice.call(
    document.querySelectorAll(".filter")
  );
  var caseCards = Array.prototype.slice.call(
    document.querySelectorAll("#case-grid .case-card")
  );

  if (filterButtons.length && caseCards.length) {
    filterButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var key = btn.getAttribute("data-filter");

        filterButtons.forEach(function (b) {
          var active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-pressed", active ? "true" : "false");
        });

        caseCards.forEach(function (card) {
          var show = key === "all" || card.getAttribute("data-cat") === key;
          card.classList.toggle("is-hidden", !show);
          if (show) card.classList.add("is-in");
        });
      });
    });
  }

  /* ---------- 4) 유튜브 영상 미리보기 → 클릭하면 그 자리에서 재생 ---------- */
  var videoCards = Array.prototype.slice.call(
    document.querySelectorAll(".video-card[data-video]")
  );

  videoCards.forEach(function (card) {
    card.addEventListener("click", function (e) {
      // 새 탭·새 창으로 열기(수정 키 클릭)나 휠 클릭은 기본 링크 동작을 그대로 둔다.
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      e.preventDefault();

      var id = card.getAttribute("data-video");
      if (!id || !/^[A-Za-z0-9_-]{6,20}$/.test(id)) return;

      var titleEl = card.querySelector("h3");
      var frame = document.createElement("div");
      frame.className = "video-frame";

      var iframe = document.createElement("iframe");
      iframe.src =
        "https://www.youtube-nocookie.com/embed/" + id + "?autoplay=1&rel=0";
      iframe.title = titleEl ? titleEl.textContent.trim() : "유튜브 영상";
      iframe.setAttribute(
        "allow",
        "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
      );
      iframe.setAttribute("allowfullscreen", "");
      frame.appendChild(iframe);

      card.parentNode.replaceChild(frame, card);
    });
  });

  /* ---------- 5) 스크롤 등장 ---------- */
  var revealSelectors = [
    ".section-head",
    ".about-intro > *",
    ".about-card",
    ".feature",
    ".sub-title",
    ".service-grid li",
    ".video-card",
    ".filters",
    ".case-card",
    ".section-cta",
    ".product",
    ".contact-item",
    ".sns-item"
  ];

  var revealEls = [];
  revealSelectors.forEach(function (sel) {
    document.querySelectorAll(sel).forEach(function (el) {
      if (revealEls.indexOf(el) === -1) revealEls.push(el);
    });
  });

  var reduceMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (docEl.classList.contains("js") && !reduceMotion && revealEls.length) {
    revealEls.forEach(function (el) {
      el.classList.add("reveal");
    });

    var ioFired = false;

    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(
        function (entries) {
          ioFired = true;
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-in");
              io.unobserve(entry.target);
            }
          });
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
      );
      revealEls.forEach(function (el) {
        io.observe(el);
      });
    }

    // 안전장치 1: 스크롤·리사이즈 때 화면 안에 들어온 요소를 직접 챙긴다.
    var checkVisible = function () {
      var vh = window.innerHeight || docEl.clientHeight || 0;
      revealEls.forEach(function (el) {
        if (el.classList.contains("is-in")) return;
        var r = el.getBoundingClientRect();
        if (r.top < vh * 0.94 && r.bottom > 0) el.classList.add("is-in");
      });
    };
    var ticking = false;
    var onViewportChange = function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () {
        ticking = false;
        checkVisible();
      });
    };
    window.addEventListener("scroll", onViewportChange, { passive: true });
    window.addEventListener("resize", onViewportChange);
    window.addEventListener("load", checkVisible);
    checkVisible();

    // 안전장치 2: IntersectionObserver가 아예 동작하지 않는 환경이면
    // 애니메이션을 끄고 내용을 그대로 보여 준다.
    window.setTimeout(function () {
      if (!ioFired && !document.querySelector(".reveal.is-in")) {
        docEl.classList.remove("js");
      }
    }, 1200);
  }
})();
