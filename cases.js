/* 공간음향 — 시공사례
   1) 분류 칩 필터
   2) 메인 페이지(#case-mosaic): 페이지네이션 — 모바일 2열×3줄(6곳), PC 3열×3줄(9곳)
   3) 사진 라이트박스(크게 보기 · 이전/다음 · 키보드 · 스와이프) */
(function () {
  "use strict";

  var chips = Array.prototype.slice.call(document.querySelectorAll(".chip[data-cat]"));
  var chipsBar = document.querySelector(".chips-bar");
  var mosaicList = document.getElementById("case-mosaic");

  function setActiveChip(cat) {
    chips.forEach(function (chip) {
      var active = chip.getAttribute("data-cat") === cat;
      chip.classList.toggle("is-active", active);
      chip.setAttribute("aria-pressed", active ? "true" : "false");
    });
  }

  /* ---------- 1-A) 메인 페이지: 페이지형 그리드 ---------- */
  if (mosaicList) {
    var caseItems = Array.prototype.slice.call(mosaicList.querySelectorAll(".mosaic-item"));
    var pager = document.getElementById("case-pager");
    var pagesEl = document.getElementById("case-pager-pages");
    var statusEl = document.getElementById("case-pager-status");
    var prevBtn = pager ? pager.querySelector(".pager-prev") : null;
    var nextBtn = pager ? pager.querySelector(".pager-next") : null;

    var headEl = document.getElementById("case-gallery-head");
    var kickerEl = document.getElementById("case-gallery-kicker");
    var titleEl = document.getElementById("case-gallery-title");
    var countEl = document.getElementById("case-gallery-count");
    var descEl = document.getElementById("case-gallery-desc");

    var mqDesktop = window.matchMedia("(min-width: 768px)");
    var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* 메인 기본 진입 시 전국을 선택·표시한다 (cases.html과 동일). */
    var DEFAULT_CAT = "nationwide";
    var activeCat = DEFAULT_CAT;
    var perPage = mqDesktop.matches ? 9 : 6;
    var currentPage = 1;
    var filtered = caseItems;

    function totalPages() {
      return Math.max(1, Math.ceil(filtered.length / perPage));
    }

    function pageNumbers(current, total) {
      if (total <= 7) {
        var all = [];
        for (var n = 1; n <= total; n++) all.push(n);
        return all;
      }
      var wanted = [1, total, current - 1, current, current + 1];
      if (current <= 4) wanted.push(2, 3, 4, 5);
      if (current >= total - 3) wanted.push(total - 4, total - 3, total - 2, total - 1);
      wanted = wanted.filter(function (p) { return p >= 1 && p <= total; });
      wanted.sort(function (a, b) { return a - b; });
      var out = [];
      wanted.forEach(function (p, i) {
        if (i > 0 && p - wanted[i - 1] > 1) out.push("…");
        if (out.indexOf(p) === -1) out.push(p);
      });
      return out;
    }

    function renderPager() {
      if (!pager) return;
      var pages = totalPages();
      if (currentPage > pages) currentPage = pages;
      if (currentPage < 1) currentPage = 1;

      if (prevBtn) prevBtn.disabled = currentPage <= 1;
      if (nextBtn) nextBtn.disabled = currentPage >= pages;
      if (statusEl) statusEl.textContent = currentPage + " / " + pages;

      if (!pagesEl) return;
      var hadFocus = pagesEl.contains(document.activeElement);
      pagesEl.textContent = "";
      pageNumbers(currentPage, pages).forEach(function (item) {
        if (item === "…") {
          var gap = document.createElement("span");
          gap.className = "pager-ellipsis";
          gap.setAttribute("aria-hidden", "true");
          gap.textContent = "…";
          pagesEl.appendChild(gap);
          return;
        }
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "pager-num" + (item === currentPage ? " is-active" : "");
        btn.setAttribute("data-page", String(item));
        if (item === currentPage) {
          btn.setAttribute("aria-current", "page");
          btn.setAttribute("aria-label", item + "페이지 (현재 페이지)");
        } else {
          btn.setAttribute("aria-label", item + "페이지");
        }
        btn.textContent = String(item);
        pagesEl.appendChild(btn);
      });
      if (hadFocus) {
        var active = pagesEl.querySelector(".pager-num.is-active");
        if (active) active.focus();
      }
    }

    function renderGallery() {
      filtered = caseItems.filter(function (item) {
        return activeCat === "all" || item.getAttribute("data-cat") === activeCat;
      });
      var pages = totalPages();
      if (currentPage > pages) currentPage = pages;
      if (currentPage < 1) currentPage = 1;

      var start = (currentPage - 1) * perPage;
      var end = start + perPage;

      caseItems.forEach(function (item) { item.hidden = true; });
      filtered.slice(start, end).forEach(function (item) { item.hidden = false; });

      renderPager();
    }

    function renderHead(chip) {
      if (!headEl) return;
      if (activeCat === "all" || !chip) {
        headEl.hidden = true;
        if (descEl) descEl.hidden = true;
        return;
      }
      if (kickerEl) kickerEl.textContent = chip.getAttribute("data-kicker") || "";
      if (titleEl) titleEl.textContent = chip.getAttribute("data-title") || "";
      if (countEl) countEl.textContent = chip.querySelector("b") ? chip.querySelector("b").textContent : "";
      if (descEl) {
        var d = chip.getAttribute("data-desc") || "";
        descEl.textContent = d;
        descEl.hidden = !d;
      }
      headEl.hidden = false;
    }

    function scrollToGallery() {
      var anchor = document.querySelector("#cases .chips-row") || document.getElementById("cases");
      if (!anchor) return;
      var header = document.querySelector(".site-header");
      var headerH = header ? header.getBoundingClientRect().height : 72;
      var top = anchor.getBoundingClientRect().top + window.pageYOffset - headerH - 12;
      window.scrollTo({ top: Math.max(0, top), behavior: reduceMotion ? "auto" : "smooth" });
    }

    function goToPage(page, shouldScroll) {
      var pages = totalPages();
      var next = Math.min(Math.max(1, page), pages);
      if (next === currentPage && !shouldScroll) return;
      currentPage = next;
      renderGallery();
      if (shouldScroll) scrollToGallery();
    }

    if (pager) {
      pager.addEventListener("click", function (e) {
        var pageBtn = e.target.closest ? e.target.closest("button[data-page]") : null;
        if (pageBtn) {
          goToPage(parseInt(pageBtn.getAttribute("data-page"), 10), true);
        } else if (prevBtn && (e.target === prevBtn || prevBtn.contains(e.target))) {
          goToPage(currentPage - 1, true);
        } else if (nextBtn && (e.target === nextBtn || nextBtn.contains(e.target))) {
          goToPage(currentPage + 1, true);
        }
      });
    }

    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        activeCat = chip.getAttribute("data-cat");
        setActiveChip(activeCat);
        currentPage = 1;
        renderHead(chip);
        renderGallery();
      });
    });

    function onBreakpointChange(e) {
      var nextPerPage = e.matches ? 9 : 6;
      if (nextPerPage === perPage) return;
      // 지금 화면 맨 위에 있던 항목이 새 페이지에서도 보이도록 위치를 옮긴다.
      var firstItemIndex = (currentPage - 1) * perPage;
      perPage = nextPerPage;
      currentPage = Math.floor(firstItemIndex / perPage) + 1;
      renderGallery();
    }
    if (mqDesktop.addEventListener) mqDesktop.addEventListener("change", onBreakpointChange);
    else if (mqDesktop.addListener) mqDesktop.addListener(onBreakpointChange);

    var activeChip = chips.filter(function (chip) { return chip.getAttribute("data-cat") === activeCat; })[0] || null;
    setActiveChip(activeCat);
    renderHead(activeChip);
    renderGallery();
  } else {
    /* ---------- 1-B) 전체 페이지(cases.html): 섹션 단위 필터 ---------- */
    var sections = Array.prototype.slice.call(document.querySelectorAll(".gallery-section[data-cat]"));
    /* 해시(#seoul 등) 없이 들어오면 전국을 기본으로 연다. */
    var DEFAULT_CAT = "nationwide";

    var applyFilter = function (cat) {
      sections.forEach(function (sec) {
        var show = cat === "all" || sec.getAttribute("data-cat") === cat;
        if (show) sec.removeAttribute("hidden");
        else sec.setAttribute("hidden", "");
      });
    };

    // 주소의 해시(#seoul, #nationwide, #all …)에 맞는 분류를 찾는다.
    var catFromHash = function () {
      var h = (window.location.hash || "").replace(/^#/, "");
      if (!h) return "";
      try { h = decodeURIComponent(h); } catch (err) { /* 적힌 그대로 쓴다 */ }
      var found = "";
      sections.forEach(function (sec) { if (sec.id === h) found = sec.getAttribute("data-cat"); });
      if (!found) {
        chips.forEach(function (chip) { if (chip.getAttribute("data-cat") === h) found = h; });
      }
      return found;
    };

    // 탭을 바꾸면 주소의 해시도 함께 바꿔 새로고침·링크 공유 때도 같은 분류가 열리게 한다. (방문 기록은 늘리지 않음)
    var rememberHash = function (cat) {
      try {
        var base = window.location.pathname + window.location.search;
        window.history.replaceState(null, "", cat === "all" ? base : "#" + cat);
      } catch (err) { /* 주소를 바꿀 수 없는 환경이면 그냥 둔다 */ }
    };

    var showCategory = function (cat, updateHash) {
      setActiveChip(cat);
      applyFilter(cat);
      if (updateHash) rememberHash(cat);
    };

    // 칩 줄이 화면 위에 고정된 채로, 고른 분류의 첫 부분이 바로 보이게 맞춘다.
    var alignGalleryTop = function () {
      var gallery = document.querySelector(".gallery");
      if (!gallery || !chipsBar) return;
      var header = document.querySelector(".site-header");
      var stuckTop = (header ? header.getBoundingClientRect().height : 72) +
        chipsBar.getBoundingClientRect().height;
      var gy = gallery.getBoundingClientRect().top + window.pageYOffset - stuckTop - 8;
      if (window.pageYOffset > gy + 4) {
        window.scrollTo({ top: Math.max(0, gy), behavior: "auto" });
      }
    };

    if (chips.length && sections.length) {
      chips.forEach(function (chip) {
        chip.addEventListener("click", function () {
          var cat = chip.getAttribute("data-cat");
          showCategory(cat, true);
          alignGalleryTop();
          // 전체처럼 섹션이 한꺼번에 나타날 때는 브라우저가 보던 위치를 붙잡아 두므로, 자리를 잡은 뒤 한 번 더 맞춘다.
          window.requestAnimationFrame(alignGalleryTop);
        });
      });

      // 첫 진입: 주소에 분류 해시가 있으면 그 분류를, 없으면 기본값(전국)을 연다.
      var initial = catFromHash();
      showCategory(initial || DEFAULT_CAT, false);
      window.addEventListener("hashchange", function () {
        showCategory(catFromHash() || DEFAULT_CAT, false);
      });
    }
  }

  /* ---------- 2) 라이트박스 ---------- */
  var lb = document.getElementById("lightbox");
  if (!lb) return;
  var lbImg = lb.querySelector(".lb-img");
  var lbCap = lb.querySelector(".lb-cap");
  var lbCount = lb.querySelector(".lb-count");
  var btnClose = lb.querySelector(".lb-close");
  var btnPrev = lb.querySelector(".lb-prev");
  var btnNext = lb.querySelector(".lb-next");

  var list = [];      // 지금 보이는 사진 타일들 (DOM 순서)
  var index = -1;
  var lastFocus = null;

  function visibleTiles() {
    return Array.prototype.slice.call(document.querySelectorAll(".tile")).filter(function (t) {
      var item = t.closest(".mosaic-item");
      if (item && item.hasAttribute("hidden")) return false;
      var sec = t.closest(".gallery-section");
      return !sec || !sec.hasAttribute("hidden");
    });
  }

  function tileData(tile) {
    var img = tile.querySelector("img");
    return {
      src: tile.getAttribute("data-full") || (img ? img.currentSrc || img.src : ""),
      alt: img ? img.alt : "",
      cap: tile.getAttribute("data-cap") || "",
      group: tile.getAttribute("data-group") || ""
    };
  }

  function preload(i) {
    if (i < 0 || i >= list.length) return;
    var im = new Image();
    im.src = tileData(list[i]).src;
  }

  function show(i) {
    if (!list.length) return;
    index = (i + list.length) % list.length;
    var d = tileData(list[index]);
    lbImg.src = d.src;
    lbImg.alt = d.alt;
    lbCap.textContent = "";
    var strong = document.createElement("span");
    strong.textContent = d.cap || d.alt;
    lbCap.appendChild(strong);
    if (d.group) {
      var small = document.createElement("small");
      small.textContent = d.group;
      lbCap.appendChild(small);
    }
    lbCount.textContent = (index + 1) + " / " + list.length;
    preload(index + 1);
    preload(index - 1);
  }

  function open(tile) {
    list = visibleTiles();
    var i = list.indexOf(tile);
    if (i < 0) list = [tile], i = 0;
    lastFocus = tile;
    lb.removeAttribute("hidden");
    lb.setAttribute("aria-hidden", "false");
    document.body.classList.add("lb-open");
    show(i);
    btnClose.focus();
  }

  function close() {
    lb.setAttribute("hidden", "");
    lb.setAttribute("aria-hidden", "true");
    document.body.classList.remove("lb-open");
    lbImg.removeAttribute("src");
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  document.addEventListener("click", function (e) {
    var tile = e.target.closest ? e.target.closest(".tile") : null;
    if (tile) {
      e.preventDefault();
      open(tile);
    }
  });

  lb.addEventListener("click", function (e) {
    if (e.target.closest("[data-lb-close]")) close();
  });
  btnPrev.addEventListener("click", function () { show(index - 1); });
  btnNext.addEventListener("click", function () { show(index + 1); });

  document.addEventListener("keydown", function (e) {
    if (lb.hasAttribute("hidden")) return;
    if (e.key === "Escape") close();
    else if (e.key === "ArrowLeft") show(index - 1);
    else if (e.key === "ArrowRight") show(index + 1);
  });

  // 좌우 스와이프 (모바일)
  var sx = 0, sy = 0, tracking = false;
  lb.addEventListener("touchstart", function (e) {
    if (e.touches.length !== 1) return;
    sx = e.touches[0].clientX; sy = e.touches[0].clientY; tracking = true;
  }, { passive: true });
  lb.addEventListener("touchend", function (e) {
    if (!tracking) return;
    tracking = false;
    var t = e.changedTouches[0];
    var dx = t.clientX - sx, dy = t.clientY - sy;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) show(index + 1); else show(index - 1);
    }
  }, { passive: true });
})();
