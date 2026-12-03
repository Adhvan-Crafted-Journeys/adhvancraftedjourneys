(function ($) {
  "use strict";

  function dynamicCurrentMenuClass(selector) {
    let FileName = window.location.href.split("/").reverse()[0];

    selector.find("li").each(function () {
      let anchor = $(this).find("a");
      if ($(anchor).attr("href") == FileName) {
        $(this).addClass("current");
      }
    });
    // if any li has .current elmnt add class
    selector.children("li").each(function () {
      if ($(this).find(".current").length) {
        $(this).addClass("current");
      }
    });
    // if no file name return
    if ("" == FileName) {
      selector.find("li").eq(0).addClass("current");
    }
  }

  if ($(".main-menu__list").length) {
    // dynamic current class
    let mainNavUL = $(".main-menu__list");
    dynamicCurrentMenuClass(mainNavUL);
  }

  if ($(".service-sidebar__nav").length) {
    // dynamic current class
    let mainNavUL = $(".service-sidebar__nav");
    dynamicCurrentMenuClass(mainNavUL);
  }

  if ($(".main-menu").length && $(".mobile-nav__container").length) {
    let navContent = document.querySelector(".main-menu").innerHTML;
    let mobileNavContainer = document.querySelector(".mobile-nav__container");
    mobileNavContainer.innerHTML = navContent;
  }

  if ($(".sticky-header").length) {
    $(".sticky-header")
      .clone()
      .insertAfter(".sticky-header")
      .addClass("sticky-header--cloned");
  }

  if ($(".mobile-nav__container .main-menu__list").length) {
    let dropdownAnchor = $(
      ".mobile-nav__container .main-menu__list .dropdown > a"
    );
    dropdownAnchor.each(function () {
      let self = $(this);
      let toggleBtn = document.createElement("BUTTON");
      toggleBtn.setAttribute("aria-label", "dropdown toggler");
      toggleBtn.innerHTML = "<i class='fa fa-angle-down'></i>";
      self.append(function () {
        return toggleBtn;
      });
      self.find("button").on("click", function (e) {
        e.preventDefault();
        let self = $(this);
        self.toggleClass("expanded");
        self.parent().toggleClass("expanded");
        self.parent().parent().children("ul").slideToggle();
      });
    });
  }

  //Show Popup menu
  $(document).on("click", ".megamenu-clickable--toggler > a", function (e) {
    $("body").toggleClass("megamenu-popup-active");
    $(this).parent().find("ul").toggleClass("megamenu-clickable--active");
    e.preventDefault();
  });
  $(document).on("click", ".megamenu-clickable--close", function (e) {
    $("body").removeClass("megamenu-popup-active");
    $(".megamenu-clickable--active").removeClass("megamenu-clickable--active");
    e.preventDefault();
  });

  const mobileNavWrapper = document.querySelector(".mobile-nav__wrapper");
  const mobileNavToggle = document.querySelector(".mobile-nav__btn");
  const mobileNavClose = document.querySelector(".mobile-nav__close");
  const mobileNavContainer = document.querySelector(".mobile-nav__container");
  let mobileNavWasBodyLocked = false;

  function setMobileNavOpen(isOpen, restoreFocus) {
    if (!mobileNavWrapper) return;

    mobileNavWrapper.classList.toggle("expanded", isOpen);
    mobileNavWrapper.setAttribute("aria-hidden", String(!isOpen));
    mobileNavToggle?.setAttribute("aria-expanded", String(isOpen));

    if (isOpen) {
      mobileNavWasBodyLocked = document.body.classList.contains("locked");
      document.body.classList.add("locked");
      mobileNavClose?.focus();
      const focusCloseAfterOpen = function (event) {
        if (event.target !== mobileNavWrapper || event.propertyName !== "transform") return;
        mobileNavWrapper.removeEventListener("transitionend", focusCloseAfterOpen);
        if (mobileNavWrapper.classList.contains("expanded")) {
          mobileNavClose?.focus({ preventScroll: true });
        }
      };
      mobileNavWrapper.addEventListener("transitionend", focusCloseAfterOpen);
    } else {
      if (!mobileNavWasBodyLocked) document.body.classList.remove("locked");
      if (restoreFocus) mobileNavToggle?.focus({ preventScroll: true });
    }
  }

  if ($(".mobile-nav__toggler").length && mobileNavWrapper) {
    $(".mobile-nav__toggler").on("click", function (event) {
      event.preventDefault();
      setMobileNavOpen(!mobileNavWrapper.classList.contains("expanded"), true);
    });
  }

  mobileNavContainer?.addEventListener("click", function (event) {
    if (!(event.target instanceof Element)) return;
    const link = event.target.closest("a[href]");
    if (!link || link.matches(".dropdown > a") || link.getAttribute("href") === "#") return;
    setMobileNavOpen(false, true);
  });

  document.addEventListener("keydown", function (event) {
    if (!mobileNavWrapper?.classList.contains("expanded")) return;

    if (event.key === "Escape") {
      event.preventDefault();
      setMobileNavOpen(false, true);
      return;
    }

    if (event.key !== "Tab") return;
    if (!mobileNavWrapper.contains(document.activeElement)) {
      event.preventDefault();
      mobileNavClose?.focus({ preventScroll: true });
      return;
    }

    const focusable = Array.from(
      mobileNavWrapper.querySelectorAll("button:not([disabled]), a[href], [tabindex]:not([tabindex='-1'])")
    ).filter(function (element) {
      return element.getClientRects().length > 0;
    });
    if (!focusable.length) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  document.addEventListener("focusin", function (event) {
    if (
      mobileNavWrapper?.classList.contains("expanded") &&
      !mobileNavWrapper.contains(event.target)
    ) {
      mobileNavClose?.focus();
    }
  });

  if ($(".search-toggler").length) {
    $(".search-toggler").on("click", function (e) {
      e.preventDefault();
      $(".search-popup").toggleClass("active");
      $(".mobile-nav__wrapper").removeClass("expanded");
      $("body").toggleClass("locked");
    });
  }
  if ($(".mini-cart__toggler").length) {
    $(".mini-cart__toggler").on("click", function (e) {
      e.preventDefault();
      $(".mini-cart").toggleClass("expanded");
      $(".mobile-nav__wrapper").removeClass("expanded");
      $("body").toggleClass("locked");
    });
  }

  function stickyMenuAlways($targetMenu, $toggleClass) {
    window.addEventListener("scroll", function () {
      var st = window.pageYOffset || document.documentElement.scrollTop;

      if (st > 500) {
        // always show after 500px
        $targetMenu.addClass($toggleClass);
      } else {
        // hide near top
        $targetMenu.removeClass($toggleClass);
      }
    });
  }

  stickyMenuAlways($(".sticky-header--normal"), "active");
})(jQuery);
