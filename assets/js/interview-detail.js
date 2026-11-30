// 인터뷰 상세: 읽은 위치 표시 라인(최하단 1px) + 일정 구간 스크롤 후 노출되는 TOP 버튼(화살표 아이콘) + 테마(다크/라이트) 전환 버튼
(function () {
  var SHOW_AT = 0.25; // 전체 스크롤 구간의 1/4 지점부터 버튼 노출

  var bar = document.createElement("div");
  bar.className = "read-progress";
  bar.setAttribute("aria-hidden", "true");

  var btn = document.createElement("button");
  btn.type = "button";
  btn.className = "to-top";
  btn.setAttribute("aria-label", "맨 위로 이동");
  var assets = (function () {
    var s = document.currentScript;
    return s ? new URL("../images/", s.src).href : "../../assets/images/";
  })();
  btn.innerHTML = '<img src="' + assets + 'arrow-up.svg" alt="" />';

  document.body.appendChild(bar);
  document.body.appendChild(btn);

  var ticking = false;
  function update() {
    ticking = false;
    var doc = document.documentElement;
    var max = Math.max(doc.scrollHeight - window.innerHeight, 1);
    var y = window.pageYOffset || doc.scrollTop || 0;
    var ratio = Math.min(Math.max(y / max, 0), 1);
    bar.style.transform = "scaleX(" + ratio + ")";
    btn.classList.toggle("show", ratio >= SHOW_AT);
  }
  function onScroll() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  window.addEventListener("load", update);
  update();

  btn.addEventListener("click", function () {
    if (window.lenis && typeof window.lenis.scrollTo === "function") {
      window.lenis.scrollTo(0, { duration: 1.2 });
    } else {
      var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    }
  });

  // ---------- theme (dark / light), shared by all interview detail pages via localStorage
  var KEY = "hom-theme";
  var root = document.documentElement;
  var menu = document.getElementById("siteMenu");
  var theme = "dark";
  try {
    theme = localStorage.getItem(KEY) === "light" ? "light" : "dark";
  } catch (e) {}

  var themeBtn = document.createElement("button");
  themeBtn.type = "button";
  themeBtn.className = "theme-btn";
  themeBtn.innerHTML =
    '<span class="theme-btn__wrap"><img src="' + assets + 'theme.svg" alt="" /></span>';

  var header = document.querySelector("header");
  if (header) header.insertBefore(themeBtn, header.firstChild);

  function applyTheme() {
    var menuOpen = !!(menu && menu.classList.contains("is_active"));
    root.setAttribute("data-theme", theme);
    // 메뉴 오버레이가 열려 있는 동안은 항상 다크 룩(오버레이 가독성)
    root.setAttribute("data-ui", theme === "light" && !menuOpen ? "light" : "dark");
    themeBtn.setAttribute("aria-label", theme === "light" ? "다크 모드로 전환" : "라이트 모드로 전환");
    themeBtn.setAttribute("aria-pressed", theme === "light" ? "true" : "false");
  }
  themeBtn.addEventListener("click", function () {
    theme = theme === "light" ? "dark" : "light";
    try {
      localStorage.setItem(KEY, theme);
    } catch (e) {}
    applyTheme();
  });
  if (menu) {
    new MutationObserver(applyTheme).observe(menu, { attributes: true, attributeFilter: ["class"] });
  }
  applyTheme();
})();
