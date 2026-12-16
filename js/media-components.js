document.addEventListener("DOMContentLoaded", () => {
  const loadScript = (src) => new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${src}"]`);
    if (existing) {
      existing.addEventListener("load", resolve, { once: true });
      existing.addEventListener("error", reject, { once: true });
      return;
    }

    const script = document.createElement("script");
    script.src = src;
    script.defer = true;
    script.addEventListener("load", resolve, { once: true });
    script.addEventListener("error", reject, { once: true });
    document.head.appendChild(script);
  });

  const loadStyle = (href) => new Promise((resolve, reject) => {
    const existing = document.querySelector(`link[href="${href}"]`);
    if (existing) {
      existing.addEventListener("load", resolve, { once: true });
      existing.addEventListener("error", reject, { once: true });
      return;
    }

    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = href;
    link.addEventListener("load", resolve, { once: true });
    link.addEventListener("error", reject, { once: true });
    document.head.appendChild(link);
  });

  const typedTextElement = document.querySelector("#typed-text");
  if (typedTextElement) {
    const typedStrings = [
      "Прикраси, створені з любов'ю",
      "Твій стиль у кожній намистинці",
      "Унікальні аксесуари ручної роботи",
    ];

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      typedTextElement.textContent = typedStrings[0];
    } else {
      loadScript("https://cdn.jsdelivr.net/npm/typed.js@2.0.12")
        .then(() => {
          if (typeof Typed !== "undefined") {
            new Typed(typedTextElement, {
              strings: typedStrings,
              typeSpeed: 50,
              backSpeed: 30,
              backDelay: 1500,
              loop: true,
            });
          }
        })
        .catch(() => {
          console.error("Typed.js is unavailable; the Hero text animation was not initialized.");
        });
    }
  }

  const worksSection = document.querySelector(".works-block");
  if (!worksSection) {
    return;
  }

  let fancyboxLoadPromise;
  let fancyboxBound = false;
  const fancyboxSelector = '[data-fancybox="bead-gallery"]';
  const fancyboxOptions = {
    Carousel: { Transition: "fade" },
    Images: { Panzoom: { maxScale: 3 } },
  };

  document.addEventListener("click", (event) => {
    const target = event.target instanceof Element
      ? event.target.closest(fancyboxSelector)
      : null;

    if (!target || fancyboxBound) {
      return;
    }

    event.preventDefault();
    if (fancyboxLoadPromise) {
      return;
    }

    fancyboxLoadPromise = Promise.all([
      loadStyle("https://cdn.jsdelivr.net/npm/@fancyapps/ui@5.0/dist/fancybox/fancybox.css"),
      loadScript("https://cdn.jsdelivr.net/npm/@fancyapps/ui@5.0/dist/fancybox/fancybox.umd.js"),
    ])
      .then(() => {
        if (typeof Fancybox === "undefined") {
          throw new Error("Fancybox global was not provided by its script.");
        }
        Fancybox.bind(fancyboxSelector, fancyboxOptions);
        fancyboxBound = true;
      })
      .catch((error) => {
        fancyboxLoadPromise = null;
        console.error("Fancybox is unavailable; the image gallery was not initialized.", error);
      });

    fancyboxLoadPromise.then(() => {
      if (fancyboxBound) {
        target.click();
      }
    });
  });

  const initializeMediaComponents = () => {
    loadStyle("https://cdn.jsdelivr.net/npm/swiper@11/swiper-bundle.min.css");
    loadScript("https://cdn.jsdelivr.net/npm/swiper@11/swiper-bundle.min.js")
      .then(() => {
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
              320: { slidesPerView: 1 },
              768: { slidesPerView: 2 },
              1024: { slidesPerView: 3 },
            },
          });
        }
      })
      .catch(() => {
        console.error("Swiper is unavailable; the works slider was not initialized.");
      });
  };

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        observer.disconnect();
        initializeMediaComponents();
      }
    }, { rootMargin: "0px" });
    observer.observe(worksSection);
  } else {
    initializeMediaComponents();
  }
});
