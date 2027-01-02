/* 공간음향 — 셀라 · 미가엘 반주기
   1) 스마트스토어 아래 설치 현장 모자이크 벽(셀라·미가엘 2종, .melody-wall) 라이트박스
   2) '반주기 시공사례 전체 보기' 링크 → #cases 의 '반주기' 탭 활성화 */
(function () {
  "use strict";

  /* ---------- 1) 시공사례 섹션의 '반주기' 탭으로 보내기 ---------- */
  function activateCasesTab(cat) {
    var chip = document.querySelector('#cases .chip[data-cat="' + cat + '"]');
    if (chip) chip.click();
    var anchor = document.querySelector("#cases .chips-row") || document.getElementById("cases");
    if (!anchor) return;
    var header = document.querySelector(".site-header");
    var headerH = header ? header.getBoundingClientRect().height : 72;
    var top = anchor.getBoundingClientRect().top + window.pageYOffset - headerH - 12;
    window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
  }

  Array.prototype.slice.call(document.querySelectorAll("[data-cat-jump]")).forEach(function (link) {
    link.addEventListener("click", function (e) {
      e.preventDefault();
      activateCasesTab(link.getAttribute("data-cat-jump"));
    });
  });

  /* ---------- 2) 설치 현장 모자이크 벽 라이트박스 ---------- */
  var walls = Array.prototype.slice.call(document.querySelectorAll(".melody-wall"));
  var lb = document.getElementById("melody-lightbox");
  if (!walls.length || !lb) return;

  var lbImg = lb.querySelector(".lb-img");
  var lbCap = lb.querySelector(".lb-cap");
  var lbCount = lb.querySelector(".lb-count");
  var btnClose = lb.querySelector(".lb-close");
  var btnPrev = lb.querySelector(".lb-prev");
  var btnNext = lb.querySelector(".lb-next");
  var current = null;   /* 열려 있는 모자이크 벽: { tiles, index } */
  var lastFocus = null;

  function data(tile) {
    var img = tile.querySelector("img");
    return {
      src: tile.getAttribute("data-full") || (img ? img.currentSrc || img.src : ""),
      alt: img ? img.alt : "",
      cap: tile.getAttribute("data-cap") || "",
      group: tile.getAttribute("data-group") || ""
    };
  }

  function preload(i) {
    if (!current || i < 0 || i >= current.tiles.length) return;
    var im = new Image();
    im.src = data(current.tiles[i]).src;
  }

  function show(i) {
    if (!current || !current.tiles.length) return;
    var n = current.tiles.length;
    current.index = (i + n) % n;
    var d = data(current.tiles[current.index]);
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
    lbCount.textContent = (current.index + 1) + " / " + n;
    preload(current.index + 1);
    preload(current.index - 1);
  }

  function open(tile, tiles) {
    var i = tiles.indexOf(tile);
    current = { tiles: tiles, index: i < 0 ? 0 : i };
    lastFocus = tile;
    lb.removeAttribute("hidden");
    lb.setAttribute("aria-hidden", "false");
    document.body.classList.add("lb-open");
    show(current.index);
    btnClose.focus();
  }

  function close() {
    lb.setAttribute("hidden", "");
    lb.setAttribute("aria-hidden", "true");
    document.body.classList.remove("lb-open");
    lbImg.removeAttribute("src");
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  walls.forEach(function (wall) {
    var tiles = Array.prototype.slice.call(wall.querySelectorAll(".mini-tile"));
    wall.addEventListener("click", function (e) {
      var tile = e.target.closest ? e.target.closest(".mini-tile") : null;
      if (!tile) return;
      e.preventDefault();
      open(tile, tiles);
    });
  });

  lb.addEventListener("click", function (e) {
    if (e.target.closest("[data-mlb-close]")) close();
  });
  btnPrev.addEventListener("click", function () { if (current) show(current.index - 1); });
  btnNext.addEventListener("click", function () { if (current) show(current.index + 1); });

  document.addEventListener("keydown", function (e) {
    if (lb.hasAttribute("hidden")) return;
    if (e.key === "Escape") close();
    else if (e.key === "ArrowLeft") { if (current) show(current.index - 1); }
    else if (e.key === "ArrowRight") { if (current) show(current.index + 1); }
  });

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
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4 && current) {
      if (dx < 0) show(current.index + 1); else show(current.index - 1);
    }
  }, { passive: true });
})();
