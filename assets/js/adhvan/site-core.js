(function ($) {
  "use strict";

  function initializePreloader() {
    const preloader = document.querySelector(".preloader");
    if (!preloader) return;

    let isHidden = false;

    function hidePreloader() {
      if (isHidden) return;
      isHidden = true;
      preloader.classList.add("is-ready");
      window.setTimeout(function () {
        preloader.remove();
      }, 220);
    }

    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", function () {
        window.requestAnimationFrame(function () {
          window.requestAnimationFrame(hidePreloader);
        });
      }, { once: true });
    } else {
      window.requestAnimationFrame(function () {
        window.requestAnimationFrame(hidePreloader);
      });
    }

    window.setTimeout(hidePreloader, 1500);
  }

  initializePreloader();

  let dynamicyearElm = $(".dynamic-year");
  if (dynamicyearElm.length) {
    let currentYear = new Date().getFullYear();
    dynamicyearElm.html(currentYear);
  }
})(jQuery);
