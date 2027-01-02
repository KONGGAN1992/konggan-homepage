/* 공간음향 — 반주기 전용 페이지 (melody.html)
   1) 분류 칩(전체 60 · 셀라 30 · 미가엘 30) 필터 — DOM 순서 그대로(고정 4장이 항상 맨 앞)
   2) 사진 라이트박스 — 지금 고른 분류의 전체 기준 카운터(예: 1 / 60, 1 / 30) · 좌/우 · Esc · 스와이프 */
(function () {
  "use strict";

  var grid = document.getElementById("melody-grid");
  if (!grid) return;

  var items = Array.prototype.slice.call(grid.querySelectorAll(".case-item"));
  var chips = Array.prototype.slice.call(document.querySelectorAll(".melody-chips .chip[data-filter]"));
  var active = "all";

  function matches(item, key) {
    return key === "all" || item.getAttribute("data-brand") === key;
  }

  function applyFilter(key) {
    active = key;
    items.forEach(function (item) {
      if (matches(item, key)) item.removeAttribute("hidden");
      else item.setAttribute("hidden", "");
    });
  }

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      var key = chip.getAttribute("data-filter");
      chips.forEach(function (c) {
        var on = c === chip;
        c.classList.toggle("is-active", on);
        c.setAttribute("aria-pressed", on ? "true" : "false");
      });
      applyFilter(key);
    });
  });

  applyFilter(active);

  /* ---------- 라이트박스 ---------- */
  var lb = document.getElementById("lightbox");
  if (!lb) return;
  var lbImg = lb.querySelector(".lb-img");
  var lbCap = lb.querySelector(".lb-cap");
  var lbCount = lb.querySelector(".lb-count");
  var btnClose = lb.querySelector(".lb-close");
  var btnPrev = lb.querySelector(".lb-prev");
  var btnNext = lb.querySelector(".lb-next");
  var list = [];
  var index = -1;
  var lastFocus = null;

  function visibleItems() {
    return items.filter(function (item) { return !item.hasAttribute("hidden"); });
  }

  function tileOf(item) { return item.querySelector(".tile"); }

  function data(item) {
    var tile = tileOf(item);
    var img = tile ? tile.querySelector("img") : null;
    return {
      src: tile.getAttribute("data-full") || (img ? img.currentSrc || img.src : ""),
      alt: img ? img.alt : "",
      cap: tile.getAttribute("data-cap") || (img ? img.alt : "")
    };
  }

  function preload(i) {
    if (i < 0 || i >= list.length) return;
    var im = new Image();
    im.src = data(list[i]).src;
  }

  function show(i) {
    if (!list.length) return;
    index = (i + list.length) % list.length;
    var d = data(list[index]);
    lbImg.src = d.src;
    lbImg.alt = d.alt;
    lbCap.textContent = d.cap;
    lbCount.textContent = (index + 1) + " / " + list.length;
    preload(index + 1);
    preload(index - 1);
  }

  function open(item) {
    list = visibleItems();
    var i = list.indexOf(item);
    if (i < 0) { list = [item]; i = 0; }
    index = i;
    lastFocus = tileOf(item);
    lb.removeAttribute("hidden");
    lb.setAttribute("aria-hidden", "false");
    document.body.classList.add("lb-open");
    show(index);
    btnClose.focus();
  }

  function close() {
    lb.setAttribute("hidden", "");
    lb.setAttribute("aria-hidden", "true");
    document.body.classList.remove("lb-open");
    lbImg.removeAttribute("src");
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  grid.addEventListener("click", function (e) {
    var tile = e.target.closest ? e.target.closest(".tile") : null;
    if (!tile) return;
    var item = tile.closest(".case-item");
    if (!item) return;
    e.preventDefault();
    open(item);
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

  /* 좌우 스와이프 (모바일) */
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
