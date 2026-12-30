/* 공간음향 — 시공사례 전체 페이지 (cases.html)
   1) 분류 칩 필터  2) 사진 라이트박스(크게 보기 · 이전/다음 · 키보드 · 스와이프) */
(function () {
  "use strict";

  /* ---------- 1) 분류 칩 ---------- */
  var chips = Array.prototype.slice.call(document.querySelectorAll(".chip[data-cat]"));
  var sections = Array.prototype.slice.call(document.querySelectorAll(".gallery-section[data-cat]"));
  var chipsBar = document.querySelector(".chips-bar");

  function applyFilter(cat) {
    chips.forEach(function (chip) {
      var active = chip.getAttribute("data-cat") === cat;
      chip.classList.toggle("is-active", active);
      chip.setAttribute("aria-pressed", active ? "true" : "false");
    });
    sections.forEach(function (sec) {
      var show = cat === "all" || sec.getAttribute("data-cat") === cat;
      if (show) sec.removeAttribute("hidden");
      else sec.setAttribute("hidden", "");
    });
  }

  if (chips.length && sections.length) {
    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        var cat = chip.getAttribute("data-cat");
        applyFilter(cat);
        // 칩 줄이 화면 위에 고정된 채로, 고른 분류의 첫 부분이 바로 보이게 맞춘다.
        var gallery = document.querySelector(".gallery");
        if (!gallery || !chipsBar) return;
        var header = document.querySelector(".site-header");
        var stuckTop = (header ? header.getBoundingClientRect().height : 72) +
          chipsBar.getBoundingClientRect().height;
        var gy = gallery.getBoundingClientRect().top + window.pageYOffset - stuckTop - 8;
        if (window.pageYOffset > gy + 4) {
          window.scrollTo({ top: Math.max(0, gy), behavior: "auto" });
        }
      });
    });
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
      var sec = t.closest(".gallery-section");
      return sec && !sec.hasAttribute("hidden");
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
