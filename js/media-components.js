document.addEventListener("DOMContentLoaded", () => {
  const typedTextElement = document.querySelector("#typed-text");

  if (typedTextElement) {
    const typedStrings = [
      "Прикраси, створені з любов'ю",
      "Твій стиль у кожній намистинці",
      "Унікальні аксесуари ручної роботи",
    ];

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      typedTextElement.textContent = typedStrings[0];
    } else if (typeof Typed !== "undefined") {
      new Typed(typedTextElement, {
        strings: typedStrings,
        typeSpeed: 50,
        backSpeed: 30,
        backDelay: 1500,
        loop: true,
      });
    } else {
      console.error("Typed.js is unavailable; the Hero text animation was not initialized.");
    }
  }

  const worksSwiperElement = document.querySelector(".works-swiper");

  if (worksSwiperElement && typeof Swiper !== "undefined") {
    new Swiper(worksSwiperElement, {
      loop: true,
      loopPreventsSliding: false,
      loopAdditionalSlides: 2,
      slidesPerGroup: 1,
      spaceBetween: 24,
      speed: 600,
      autoplay: {
        delay: 3500,
        disableOnInteraction: false,
        pauseOnMouseEnter: true,
        waitForTransition: true,
      },
      navigation: {
        nextEl: ".works-swiper .swiper-button-next",
        prevEl: ".works-swiper .swiper-button-prev",
      },
      pagination: {
        el: ".works-swiper .swiper-pagination",
        clickable: true,
      },
      breakpoints: {
        320: {
          slidesPerView: 1,
        },
        768: {
          slidesPerView: 2,
        },
        1024: {
          slidesPerView: 3,
        },
      },
    });
  }

  Fancybox.bind('[data-fancybox="bead-gallery"]', {
    Carousel: {
      Transition: "fade",
    },
    Images: {
      Panzoom: {
        maxScale: 3,
      },
    },
  });
});
