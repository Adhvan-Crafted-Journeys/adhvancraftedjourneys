(function ($) {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {
    const faqButtons = document.querySelectorAll(".adhvan-faq__button");

    faqButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        const isExpanded = button.getAttribute("aria-expanded") === "true";
        const panelId = button.getAttribute("aria-controls");
        const panel = document.getElementById(panelId);

        faqButtons.forEach(function (otherButton) {
          const otherPanelId = otherButton.getAttribute("aria-controls");
          const otherPanel = document.getElementById(otherPanelId);

          otherButton.setAttribute("aria-expanded", "false");
          if (otherPanel) {
            otherPanel.classList.remove("is-open");
            window.setTimeout(function () {
              if (otherPanel.classList.contains("is-open")) return;
              otherPanel.hidden = true;
            }, 260);
          }
        });

        if (!isExpanded) {
          button.setAttribute("aria-expanded", "true");
          if (panel) {
            panel.hidden = false;
            window.requestAnimationFrame(function () {
              panel.classList.add("is-open");
            });
          }
        }
      });
    });
  });

  document.addEventListener("DOMContentLoaded", function () {
    const heroSwiperElement = document.querySelector(".adhvan-hero__swiper");

    if (!heroSwiperElement || typeof Swiper === "undefined") return;

    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () {
        new Swiper(heroSwiperElement, {
          slidesPerView: "auto",
          centeredSlides: true,
          spaceBetween: -110,
          loop: true,
          roundLengths: true,
          observer: false,
          observeParents: false,
          speed: 1000,
          breakpoints: {
            768: {
              spaceBetween: -115
            },
            992: {
              spaceBetween: -100
            },
            1200: {
              spaceBetween: -110
            }
          },
          autoplay: {
            delay: 3000,
            disableOnInteraction: false,
            pauseOnMouseEnter: true
          },
          allowTouchMove: true,
          grabCursor: true
        });
      });
    });
  });

  // custom coursor
  if ($(".custom-cursor").length) {
    var cursor = document.querySelector(".custom-cursor__cursor");
    var cursorinner = document.querySelector(".custom-cursor__cursor-two");
    var a = document.querySelectorAll("a");

    document.addEventListener("mousemove", function (e) {
      var x = e.clientX;
      var y = e.clientY;
      cursor.style.transform = `translate3d(calc(${e.clientX}px - 50%), calc(${e.clientY}px - 50%), 0)`;
    });

    document.addEventListener("mousemove", function (e) {
      var x = e.clientX;
      var y = e.clientY;
      cursorinner.style.left = x + "px";
      cursorinner.style.top = y + "px";
    });

    document.addEventListener("mousedown", function () {
      cursor.classList.add("click");
      cursorinner.classList.add("custom-cursor__innerhover");
    });

    document.addEventListener("mouseup", function () {
      cursor.classList.remove("click");
      cursorinner.classList.remove("custom-cursor__innerhover");
    });

    a.forEach((item) => {
      item.addEventListener("mouseover", () => {
        cursor.classList.add("custom-cursor__hover");
      });
      item.addEventListener("mouseleave", () => {
        cursor.classList.remove("custom-cursor__hover");
      });
    });
  }

  //Fact Counter + Text Count
  if ($(".count-box").length) {
    $(".count-box").appear(
      function () {
        var $t = $(this),
          n = $t.find(".count-text").attr("data-stop"),
          r = parseInt($t.find(".count-text").attr("data-speed"), 10);

        if (!$t.hasClass("counted")) {
          $t.addClass("counted");
          $({
            countNum: $t.find(".count-text").text()
          }).animate({
            countNum: n
          }, {
            duration: r,
            easing: "linear",
            step: function () {
              $t.find(".count-text").text(Math.floor(this.countNum));
            },
            complete: function () {
              $t.find(".count-text").text(this.countNum);
            }
          });
        }
      }, {
      accY: 0
    }
    );
  }

  if ($(".video-popup").length) {
    $(".video-popup").magnificPopup({
      type: "iframe",
      mainClass: "mfp-fade",
      removalDelay: 160,
      preloader: true,

      fixedContentPos: false
    });
  }

  var imageGallery = $(".gallery-two__carousel");
  if (imageGallery.length && imageGallery.find(".img-popup").length) {
    var imageGalleryGroups = {};
    imageGallery.find(".img-popup").each(function () {
      var group = $(this).attr("data-group") || "default";
      if (!imageGalleryGroups[group]) {
        imageGalleryGroups[group] = [];
      }
      imageGalleryGroups[group].push({ src: this.href });
    });

    imageGallery.on("click", ".img-popup", function (event) {
      var group = $(this).attr("data-group") || "default";
      var items = imageGalleryGroups[group];
      if (!items) return;

      var index = items.findIndex(function (item) {
        return item.src === this.href;
      }, this);
      if (index < 0) return;

      event.preventDefault();
      $.magnificPopup.open(
        {
          items: items,
          type: "image",
          closeOnContentClick: true,
          closeBtnInside: false,
          closeOnBgClick: true,
          enableEscapeKey: true,
          gallery: {
            enabled: true
          }
        },
        index
      );
    });
  }

  let solinomImagePopupGallery = $(".card__popup");
  solinomImagePopupGallery.each(function () {
    let elm = $(this);
    let options = elm.data("gallery-options");
    let imageGallery = elm.magnificPopup(
      "object" === typeof options ? options : JSON.parse(options)
    );
  });

  if ($(".odometer").length) {
    $(".odometer").appear(function (e) {
      var odo = $(".odometer");
      odo.each(function () {
        var countNumber = $(this).attr("data-count");
        $(this).html(countNumber);
      });
    });
  }

  if ($(".wow").length) {
    var wow = new WOW({
      boxClass: "wow", // animated element css class (default is wow)
      animateClass: "animated", // animation css class (default is animated)
      mobile: true, // trigger animations on mobile devices (default is true)
      live: true // act on asynchronously loaded content (default is true)
    });
    wow.init();
  }

  //accrodion
  if ($(".adhvan-accrodion").length) {
    var accrodionGrp = $(".adhvan-accrodion");
    accrodionGrp.each(function () {
      var accrodionName = $(this).data("grp-name");
      var Self = $(this);
      var accordion = Self.find(".accrodion");
      Self.addClass(accrodionName);
      Self.find(".accrodion .accrodion-content").hide();
      Self.find(".accrodion.active").find(".accrodion-content").show();
      accordion.each(function () {
        $(this)
          .find(".accrodion-title")
          .on("click", function () {
            if ($(this).parent().hasClass("active") === false) {
              $(".adhvan-accrodion." + accrodionName)
                .find(".accrodion")
                .removeClass("active");
              $(".adhvan-accrodion." + accrodionName)
                .find(".accrodion")
                .find(".accrodion-content")
                .slideUp();
              $(this).parent().addClass("active");
              $(this).parent().find(".accrodion-content").slideDown();
            }
          });
      });
    });
  }

  function thmOwlInit() {
    // owl slider
    let adhvanowlCarousel = $(".adhvan-owl__carousel");
    if (adhvanowlCarousel.length) {
      adhvanowlCarousel.each(function () {
        let elm = $(this);
        let options = elm.data("owl-options");
        let thmOwlCarousel = elm.owlCarousel(
          "object" === typeof options ? options : JSON.parse(options)
        );
        elm.find("button").each(function () {
          $(this).attr("aria-label", "carousel button");
        });
      });
    }
    let adhvanowlCarouselNav = $(".adhvan-owl__carousel--custom-nav");
    if (adhvanowlCarouselNav.length) {
      adhvanowlCarouselNav.each(function () {
        let elm = $(this);
        let owlNavPrev = elm.data("owl-nav-prev");
        let owlNavNext = elm.data("owl-nav-next");
        $(owlNavPrev).on("click", function (e) {
          elm.trigger("prev.owl.carousel");
          e.preventDefault();
        });

        $(owlNavNext).on("click", function (e) {
          elm.trigger("next.owl.carousel");
          e.preventDefault();
        });
      });
    }
  }

  function adhvanPara() {
    let adhvanParaElm = $(".adhvan-splax");
    if (adhvanParaElm.length) {
      adhvanParaElm.each(function () {
        let self = $(this);
        let className = self.attr("class");
        var image = document.getElementsByClassName(className);
        let options = self.data("para-options");
        let adhvanPara = new simpleParallax(
          image,
          "object" === typeof options ? options : JSON.parse(options)
        );
      });
    }
  }

  //Strech Column
  function adhvan_stretch() {
    var i = $(window).width();
    $(".row .adhvan-stretch-element-inside-column").each(function () {
      var $this = $(this),
        row = $this.closest(".row"),
        cols = $this.closest('[class^="col-"]'),
        colsheight = $this.closest('[class^="col-"]').height(),
        rect = this.getBoundingClientRect(),
        l = row[0].getBoundingClientRect(),
        s = cols[0].getBoundingClientRect(),
        r = rect.left,
        d = i - rect.right,
        c = l.left + (parseFloat(row.css("padding-left")) || 0),
        u = i - l.right + (parseFloat(row.css("padding-right")) || 0),
        p = s.left,
        f = i - s.right,
        styles = {
          "margin-left": 0,
          "margin-right": 0
        };
      if (Math.round(c) === Math.round(p)) {
        var h = parseFloat($this.css("margin-left") || 0);
        styles["margin-left"] = h - r;
      }
      if (Math.round(u) === Math.round(f)) {
        var w = parseFloat($this.css("margin-right") || 0);
        styles["margin-right"] = w - d;
      }
      $this.css(styles);
    });
  }
  adhvan_stretch();

  // window load event
  $(window).on("load", function () {
    thmOwlInit();
    adhvanPara();

    if ($(".masonry-layout").length) {
      $(".masonry-layout").imagesLoaded(function () {
        $(".masonry-layout").isotope({
          layoutMode: "masonry"
        });
      });
    }
    if ($(".fitRow-layout").length) {
      $(".fitRow-layout").imagesLoaded(function () {
        $(".fitRow-layout").isotope({
          layoutMode: "fitRows"
        });
      });
    }

    if ($(".post-filter").length) {
      var postFilterList = $(".post-filter li");
      // for first init
      $(".filter-layout").isotope({
        filter: ".filter-item",
        animationOptions: {
          duration: 500,
          easing: "linear",
          queue: false
        }
      });
      // on click filter links
      postFilterList.on("click", function () {
        var Self = $(this);
        var selector = Self.attr("data-filter");
        postFilterList.removeClass("active");
        Self.addClass("active");

        $(".filter-layout").isotope({
          filter: selector,
          animationOptions: {
            duration: 500,
            easing: "linear",
            queue: false
          }
        });
        return false;
      });
    }

    if ($(".post-filter.has-dynamic-filter-counter").length) {
      // var allItem = $('.single-filter-item').length;

      var activeFilterItem = $(".post-filter.has-dynamic-filter-counter").find(
        "li"
      );

      activeFilterItem.each(function () {
        var filterElement = $(this).data("filter");
        var count = $(".filter-layout").find(filterElement).length;
        $(this).append("<sup>[" + count + "]</sup>");
      });
    }
  });

  let scrollTop = $('.scroll-to-top path');
  if (scrollTop.length) {
    var e = document.querySelector(".scroll-to-top path"),
      t = e.getTotalLength();
    (e.style.transition = e.style.WebkitTransition = "none"),
      (e.style.strokeDasharray = t + " " + t),
      (e.style.strokeDashoffset = t),
      e.getBoundingClientRect(),
      (e.style.transition = e.style.WebkitTransition =
        "stroke-dashoffset 10ms linear");
    var o = function () {
      var o = $(window).scrollTop(),
        r = $(document).height() - $(window).height(),
        i = t - (o * t) / r;
      e.style.strokeDashoffset = i;
    };
    o(), $(window).scroll(o);
    var back = $(".scroll-to-top"),
      body = $("body, html");
    $(window).on("scroll", function () {
      if ($(window).scrollTop() > $(window).height()) {
        back.addClass("scroll-to-top--active");
      } else {
        back.removeClass("scroll-to-top--active");
      }
    });
  }

  $(window).on("resize", function () {
    adhvan_stretch();
  });
  (function () {
    if (!('IntersectionObserver' in window)) {
      // fallback: reveal all
      document.querySelectorAll('.service-card').forEach(el => el.classList.add('in-view'));
      return;
    }

    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    document.querySelectorAll('.service-card[data-animate]').forEach(el => {
      io.observe(el);
    });
  })();
})(jQuery);
