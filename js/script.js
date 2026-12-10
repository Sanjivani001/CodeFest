(() => {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const header = document.querySelector(".site-header");
  const progress = document.querySelector("#scroll-progress");
  const scrollRobot = document.querySelector(".scroll-robot");
  const menuToggle = document.querySelector(".menu-toggle");
  const menu = document.querySelector("#primary-menu");
  const reveals = document.querySelectorAll(".reveal");
  const faqButtons = document.querySelectorAll(".faq-question");

  document.documentElement.classList.add("js-motion");

  const updateScrollState = () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const percentage = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
    if (progress) progress.style.width = `${Math.min(100, Math.max(0, percentage))}%`;
    if (header) header.classList.toggle("scrolled", window.scrollY > 12);
    if (scrollRobot && !reducedMotion) {
      const progressRatio = Math.min(1, Math.max(0, percentage / 100));
      const maxX = Math.max(0, window.innerWidth - scrollRobot.offsetWidth - 24);
      const startY = parseFloat(window.getComputedStyle(scrollRobot).top) || 0;
      const maxY = Math.max(0, window.innerHeight - startY - scrollRobot.offsetHeight - 12);
      const x = maxX * progressRatio;
      const y = maxY * progressRatio;
      scrollRobot.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${progressRatio * 18}deg)`;
    }
  };
  window.addEventListener("scroll", updateScrollState, { passive: true });
  window.addEventListener("resize", updateScrollState);
  updateScrollState();

  if ("IntersectionObserver" in window && !reducedMotion) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });
    reveals.forEach((element) => revealObserver.observe(element));
  } else {
    reveals.forEach((element) => element.classList.add("is-visible"));
  }

  const closeMenu = () => {
    if (!menuToggle || !menu) return;
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation menu");
    menu.classList.remove("is-open");
  };

  if (menuToggle && menu) {
    menuToggle.addEventListener("click", () => {
      const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!isOpen));
      menuToggle.setAttribute("aria-label", isOpen ? "Open navigation menu" : "Close navigation menu");
      menu.classList.toggle("is-open", !isOpen);
    });
    menu.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeMenu();
        menuToggle.focus();
      }
    });
    document.addEventListener("click", (event) => {
      if (!menu.contains(event.target) && !menuToggle.contains(event.target)) closeMenu();
    });
    window.addEventListener("resize", () => {
      if (window.innerWidth > 900) closeMenu();
    });
  }

  faqButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const expanded = button.getAttribute("aria-expanded") === "true";
      faqButtons.forEach((otherButton) => {
        const answer = document.getElementById(otherButton.getAttribute("aria-controls"));
        const item = otherButton.closest(".faq-item");
        const shouldExpand = otherButton === button && !expanded;
        otherButton.setAttribute("aria-expanded", String(shouldExpand));
        if (!answer || !item) return;
        if (shouldExpand) {
          answer.hidden = false;
          window.requestAnimationFrame(() => {
            if (otherButton.getAttribute("aria-expanded") === "true") item.classList.add("is-open");
          });
        } else {
          item.classList.remove("is-open");
          answer.addEventListener("transitionend", (event) => {
            if (event.target === answer && otherButton.getAttribute("aria-expanded") !== "true") answer.hidden = true;
          }, { once: true });
        }
      });
    });
  });

  if (!reducedMotion && window.matchMedia("(pointer: fine)").matches) {
    const hero = document.querySelector(".hero");
    const floaters = document.querySelectorAll("[data-float]");
    let frame = 0;
    if (hero && floaters.length) {
      hero.addEventListener("pointermove", (event) => {
        if (frame) window.cancelAnimationFrame(frame);
        frame = window.requestAnimationFrame(() => {
          const x = (event.clientX / window.innerWidth - 0.5) * 12;
          const y = (event.clientY / window.innerHeight - 0.5) * 12;
          floaters.forEach((element, index) => {
            element.style.transform = `translate3d(${x * (index + 1) * 0.45}px, ${y * (index + 1) * 0.45}px, 0)`;
          });
        });
      }, { passive: true });
    }
  }
})();
