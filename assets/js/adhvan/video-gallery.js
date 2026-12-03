(function () {
  "use strict";

  const videoGalleryModal = document.getElementById("video-gallery-modal");
  if (videoGalleryModal && videoGalleryModal.dataset.initialized !== "true") {
    videoGalleryModal.dataset.initialized = "true";
    const destinations = {
      "tamil-nadu": {
        id: "tamil-nadu",
        name: "Tamil Nadu",
        videos: [
          {
            id: "culture-of-tamil-nadu",
            title: "Culture of Tamil Nadu",
            thumbnail: "assets/images/video-gallery/tamil-nadu/culture-of-tamil-nadu.webp",
            youtubeId: "MRvKJdjPx28"
          },
          {
            id: "the-craftsman-with-the-tiles",
            title: "Making of Athangudi Tiles | Handicrafts of Karaikudi",
            thumbnail: "assets/images/video-gallery/tamil-nadu/the-craftsman-with-the-tiles.webp",
            youtubeId: "TZu2u0cx75U"
          },
          {
            id: "chettinad-kandangi-saree",
            title: "Traditional Handloom weaving of Chettinad Kandangi Saree",
            thumbnail: "assets/images/video-gallery/tamil-nadu/chettinad-kandangi-saree.webp",
            youtubeId: "wK5EtQifYAI"
          },
          {
            id: "thanjavur-thalaiyatti-bommai",
            title: "Making of Thanjavur Thalaiyatti Bommai",
            thumbnail: "assets/images/video-gallery/tamil-nadu/thanjavur-thalaiyatti-bommai.webp",
            youtubeId: "sSeVp0qJ6Dg"
          },
          {
            id: "making-of-veena",
            title: "Making of Veena",
            thumbnail: "assets/images/video-gallery/tamil-nadu/making-of-veena.webp",
            youtubeId: "Kc5GKqmX4vI"
          },
          {
            id: "treasures-of-thanjavur",
            title: "Treasures of Thanjavur",
            thumbnail: "assets/images/video-gallery/tamil-nadu/treasures-of-thanjavur.webp",
            youtubeId: "KGJVxARvm7c"
          }
        ]
      },
      keralam: {
        id: "keralam",
        name: "Keralam",
        videos: [
          {
            id: "keralam-backwaters",
            title: "Keralam’s Tranquil Backwaters",
            thumbnail: "assets/images/video-gallery/keralam.jpg",
            youtubeId: "REPLACE_WITH_KERALAM_BACKWATERS_VIDEO_ID"
          },
          {
            id: "keralam-green-escapes",
            title: "Keralam’s Green Escapes",
            thumbnail: "assets/images/video-gallery/keralam-green-escapes.jpg",
            youtubeId: "REPLACE_WITH_KERALAM_GREEN_ESCAPES_VIDEO_ID"
          }
        ]
      }
    };
    const videoGalleryTitle = document.getElementById("video-gallery-modal-title");
    const videoGalleryCloseButton = videoGalleryModal.querySelector(".video-gallery-modal__close");
    const videoGalleryPlayer = videoGalleryModal.querySelector(".video-gallery-modal__player");
    const videoGalleryThumbnails = videoGalleryModal.querySelector(".video-gallery-modal__thumbnails");
    const videoGalleryOverlay = videoGalleryModal.querySelector(".video-gallery-modal__overlay");
    let activeCard = null;
    let activeDestination = null;
    let wasBodyLocked = false;
    let closeTimeoutId = null;

    function syncVideoGalleryDimensions() {
      if (window.matchMedia("(max-width: 767px)").matches) {
        videoGalleryPlayer.style.maxWidth = "";
        videoGalleryThumbnails.style.height = "";
        return;
      }

      const maxPlayerHeight = Math.max(0, Math.min(450, window.innerHeight - 220));
      videoGalleryPlayer.style.maxWidth = `${Math.min(800, maxPlayerHeight * 16 / 9)}px`;
      const playerHeight = videoGalleryPlayer.offsetHeight;
      if (playerHeight) {
        videoGalleryThumbnails.style.height = `${playerHeight}px`;
      }
    }

    function stopVideoPlayback() {
      if (!videoGalleryPlayer) {
        return;
      }

      const currentVideo = videoGalleryPlayer.querySelector("video");
      if (currentVideo) {
        currentVideo.pause();
        currentVideo.removeAttribute("src");
        currentVideo.querySelectorAll("source").forEach(function (source) {
          source.removeAttribute("src");
        });
        currentVideo.load();
      }

      videoGalleryPlayer.querySelectorAll("iframe").forEach(function (iframe) {
        iframe.src = "about:blank";
        iframe.remove();
      });

      videoGalleryPlayer.querySelectorAll("video").forEach(function (video) {
        video.remove();
      });
    }

    function showVideoPlaceholder(message) {
      const placeholder = document.createElement("div");
      placeholder.className = "video-gallery-modal__placeholder";

      const icon = document.createElement("span");
      icon.className = "video-gallery-modal__placeholder-icon";
      icon.setAttribute("aria-hidden", "true");

      const state = document.createElement("span");
      state.className = "video-gallery-modal__state";
      state.textContent = message || "Video coming soon";

      placeholder.append(icon, state);
      videoGalleryPlayer.replaceChildren(placeholder);
    }

    function renderVideoThumbnails(destination) {
      videoGalleryThumbnails.replaceChildren();
      destination.videos.forEach(function (video, index) {
        const button = document.createElement("button");
        button.className = "video-gallery-modal__thumbnail-button";
        button.type = "button";
        button.dataset.videoIndex = String(index);
        button.setAttribute("aria-label", `Play ${video.title}`);
        button.setAttribute("aria-pressed", "false");

        const image = document.createElement("img");
        image.src = video.thumbnail;
        image.alt = `${video.title} thumbnail`;
        image.loading = "lazy";
        image.decoding = "async";
        image.addEventListener("error", function () {
          image.hidden = true;
        });

        const playIndicator = document.createElement("span");
        playIndicator.className = "video-gallery-modal__thumbnail-play";
        playIndicator.setAttribute("aria-hidden", "true");

        const title = document.createElement("span");
        title.className = "video-gallery-modal__thumbnail-title";
        title.textContent = video.title;

        button.append(image, playIndicator, title);
        videoGalleryThumbnails.appendChild(button);
      });
    }

    function scrollSelectedThumbnail(button) {
      if (videoGalleryModal.hidden || !videoGalleryModal.classList.contains("is-open")) {
        return;
      }

      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const behavior = reducedMotion ? "auto" : "smooth";
      const containerBounds = videoGalleryThumbnails.getBoundingClientRect();
      const buttonBounds = button.getBoundingClientRect();

      if (window.matchMedia("(max-width: 767px)").matches) {
        if (buttonBounds.left < containerBounds.left) {
          videoGalleryThumbnails.scrollTo({
            left: videoGalleryThumbnails.scrollLeft + buttonBounds.left - containerBounds.left,
            behavior: behavior
          });
        } else if (buttonBounds.right > containerBounds.right) {
          videoGalleryThumbnails.scrollTo({
            left: videoGalleryThumbnails.scrollLeft + buttonBounds.right - containerBounds.right,
            behavior: behavior
          });
        }
        return;
      }

      if (buttonBounds.top < containerBounds.top) {
        videoGalleryThumbnails.scrollTo({
          top: videoGalleryThumbnails.scrollTop + buttonBounds.top - containerBounds.top,
          behavior: behavior
        });
      } else if (buttonBounds.bottom > containerBounds.bottom) {
        videoGalleryThumbnails.scrollTo({
          top: videoGalleryThumbnails.scrollTop + buttonBounds.bottom - containerBounds.bottom,
          behavior: behavior
        });
      }
    }

    function selectVideo(index) {
      if (!activeDestination || !activeDestination.videos[index]) {
        return;
      }

      stopVideoPlayback();
      const video = activeDestination.videos[index];
      videoGalleryTitle.textContent = `Now playing: ${video.title}`;
      videoGalleryThumbnails.querySelectorAll(".video-gallery-modal__thumbnail-button")
        .forEach(function (button, buttonIndex) {
          const isSelected = buttonIndex === index;
          button.setAttribute("aria-pressed", String(isSelected));
          button.classList.toggle("is-selected", isSelected);
        });

      const selectedThumbnail = videoGalleryThumbnails.querySelector(
        `[data-video-index="${index}"]`
      );
      scrollSelectedThumbnail(selectedThumbnail);

      const isValidYoutubeId = /^[A-Za-z0-9_-]{11}$/.test(video.youtubeId);
      if (!isValidYoutubeId) {
        showVideoPlaceholder("Video coming soon");
        return;
      }

      const iframe = document.createElement("iframe");
      iframe.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(video.youtubeId)}?autoplay=1&rel=0`;
      iframe.title = video.title;
      iframe.loading = "eager";
      iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
      iframe.allowFullscreen = true;
      iframe.referrerPolicy = "strict-origin-when-cross-origin";
      iframe.addEventListener("error", function () {
        iframe.remove();
        showVideoPlaceholder("This video is temporarily unavailable.");
      });
      videoGalleryPlayer.replaceChildren(iframe);
    }

    function openVideoGalleryModal(card) {
      const destination = destinations[card.dataset.destinationId];
      if (!destination) {
        return;
      }

      window.clearTimeout(closeTimeoutId);
      activeCard = card;
      activeDestination = destination;
      renderVideoThumbnails(destination);
      selectVideo(0);

      if (videoGalleryModal.hidden || !videoGalleryModal.classList.contains("is-open")) {
        wasBodyLocked = document.body.classList.contains("locked");
        document.body.classList.add("locked");
      }
      videoGalleryModal.hidden = false;
      videoGalleryModal.setAttribute("aria-hidden", "false");
      window.requestAnimationFrame(function () {
        videoGalleryModal.classList.add("is-open");
        videoGalleryCloseButton.focus();
        syncVideoGalleryDimensions();
        scrollSelectedThumbnail(videoGalleryThumbnails.querySelector(".is-selected"));
      });
    }

    function closeVideoGalleryModal() {
      if (videoGalleryModal.hidden) {
        return;
      }

      videoGalleryModal.classList.remove("is-open");
      videoGalleryModal.setAttribute("aria-hidden", "true");
      stopVideoPlayback();
      showVideoPlaceholder();
      if (!wasBodyLocked) {
        document.body.classList.remove("locked");
      }
      if (activeCard) {
        activeCard.focus();
      }

      closeTimeoutId = window.setTimeout(function () {
        videoGalleryModal.hidden = true;
      }, 220);
    }

    document.addEventListener("click", function (event) {
      const card = event.target.closest(".video-card");
      if (card) {
        openVideoGalleryModal(card);
      }
    });

    videoGalleryThumbnails.addEventListener("click", function (event) {
      const button = event.target.closest(".video-gallery-modal__thumbnail-button");
      if (button) {
        selectVideo(Number(button.dataset.videoIndex));
      }
    });

    document.addEventListener("keydown", function (event) {
      const card = event.target.closest(".video-card");
      if (card && (event.key === "Enter" || event.key === " ")) {
        event.preventDefault();
        openVideoGalleryModal(card);
        return;
      }

      if (videoGalleryModal.hidden) {
        return;
      }

      if (event.key === "Escape") {
        closeVideoGalleryModal();
        return;
      }

      const thumbnailButton = event.target.closest(".video-gallery-modal__thumbnail-button");
      if (thumbnailButton && (event.key === "ArrowRight" || event.key === "ArrowLeft")) {
        event.preventDefault();
        const currentIndex = Number(thumbnailButton.dataset.videoIndex);
        const direction = event.key === "ArrowRight" ? 1 : -1;
        const videoCount = activeDestination.videos.length;
        const nextIndex = (currentIndex + direction + videoCount) % videoCount;
        selectVideo(nextIndex);
        videoGalleryThumbnails.querySelector(`[data-video-index="${nextIndex}"]`).focus();
        return;
      }

      if (event.key === "Tab") {
        const focusableElements = videoGalleryModal.querySelectorAll(
          "button:not([disabled]), iframe, [href], [tabindex]:not([tabindex='-1'])"
        );
        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        if (event.shiftKey && document.activeElement === firstElement) {
          event.preventDefault();
          lastElement.focus();
        } else if (!event.shiftKey && document.activeElement === lastElement) {
          event.preventDefault();
          firstElement.focus();
        }
      }
    });

    document.addEventListener("focusin", function (event) {
      if (
        !videoGalleryModal.hidden &&
        videoGalleryModal.classList.contains("is-open") &&
        !videoGalleryModal.contains(event.target)
      ) {
        videoGalleryCloseButton.focus();
      }
    });

    videoGalleryModal.addEventListener("click", function (event) {
      if (event.target === videoGalleryOverlay || event.target === videoGalleryModal) {
        closeVideoGalleryModal();
      }
    });

    videoGalleryCloseButton.addEventListener("click", closeVideoGalleryModal);
    window.addEventListener("resize", syncVideoGalleryDimensions);

    if ("ResizeObserver" in window) {
      new ResizeObserver(syncVideoGalleryDimensions).observe(videoGalleryPlayer);
    }

    videoGalleryModal.querySelectorAll("img").forEach(function (image) {
      image.addEventListener("error", function () {
        image.hidden = true;
      });
    });

    document.querySelectorAll(".video-card__poster").forEach(function (image) {
      image.addEventListener("error", function () {
        image.hidden = true;
      });
    });
  }
})();
