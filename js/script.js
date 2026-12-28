/**
 * M Saif Ali - Portfolio
 * Smooth scroll, theme toggle, scroll reveal, counters, project modal, filters
 */
(function () {
  "use strict";

  document.getElementById("currentYear").textContent = new Date().getFullYear();

  // Smooth scroll
  document.querySelectorAll(".smooth-scroll").forEach(function (anchor) {
    anchor.addEventListener("click", function (e) {
      const href = this.getAttribute("href");
      if (href && href.startsWith("#")) {
        e.preventDefault();
        const target = document.querySelector(href);
        if (target) {
          target.scrollIntoView({ behavior: "smooth", block: "start" });
          const navbarCollapse = document.getElementById("siteNav");
          if (navbarCollapse && navbarCollapse.classList.contains("show")) {
            const bsCollapse =
              bootstrap.Collapse.getInstance(navbarCollapse) ||
              new bootstrap.Collapse(navbarCollapse, { toggle: false });
            bsCollapse.hide();
          }
        }
      }
    });
  });

  // Navbar scroll effect
  const mainNav = document.getElementById("mainNav");
  if (mainNav) {
    function updateNavbar() {
      mainNav.classList.toggle("scrolled", window.scrollY > 50);
    }
    window.addEventListener("scroll", updateNavbar);
    updateNavbar();
  }

  // Download CV (placeholder – set href to your CV file)
  const downloadCv = document.getElementById("downloadCv");
  if (downloadCv) {
    downloadCv.addEventListener("click", function (e) {
      if (this.getAttribute("href") === "#") e.preventDefault();
      // Set downloadCv.href to your CV URL when ready
    });
  }

  // Scroll reveal – reveal children when section is in view
  document.querySelectorAll(".scroll-reveal").forEach(function (section) {
    const sectionObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            section.querySelectorAll(".reveal-up").forEach(function (el) {
              el.classList.add("visible");
            });
          }
        });
      },
      { rootMargin: "0px 0px -60px 0px", threshold: 0 },
    );
    sectionObserver.observe(section);
  });

  document.querySelectorAll(".reveal-up").forEach(function (el) {
    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) entry.target.classList.add("visible");
        });
      },
      { rootMargin: "0px 0px -50px 0px", threshold: 0.05 },
    );
    observer.observe(el);
  });

  // Section headers – underline when visible
  document.querySelectorAll(".section-header").forEach(function (header) {
    const obs = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) entry.target.classList.add("visible");
        });
      },
      { threshold: 0.3 },
    );
    obs.observe(header);
  });

  // Skill bars
  const skillBarObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          const bar = entry.target;
          const value = bar.getAttribute("data-skill-value") || "0";
          const card = bar.closest(".skill-card");
          if (card) {
            card.classList.add("visible");
            card.style.setProperty("--skill-width", value + "%");
          }
          skillBarObserver.unobserve(bar);
        }
      });
    },
    { threshold: 0.2 },
  );
  document
    .querySelectorAll(".skill-bar[data-skill-value]")
    .forEach(function (bar) {
      bar.style.width = "0%";
      skillBarObserver.observe(bar);
    });

  // Project filter
  const filterBtns = document.querySelectorAll(".btn-filter");
  const projectItems = document.querySelectorAll(".project-item");
  filterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      filterBtns.forEach(function (b) {
        b.classList.remove("active");
      });
      this.classList.add("active");
      const filter = this.getAttribute("data-filter");
      projectItems.forEach(function (item) {
        const categories = (item.getAttribute("data-category") || "").split(
          " ",
        );
        const show = filter === "all" || categories.includes(filter);
        item.classList.toggle("hide", !show);
      });
    });
  });

  // Animated counters
  function animateCounter(el, target, duration) {
    const start = 0;
    const isDecimal = target % 1 !== 0;
    const startTime = performance.now();
    function update(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easeOut = 1 - Math.pow(1 - progress, 3);
      const current = start + (target - start) * easeOut;
      el.textContent = isDecimal ? current.toFixed(1) : Math.floor(current);
      if (progress < 1) requestAnimationFrame(update);
      else el.textContent = isDecimal ? target + "+" : target + "+";
    }
    requestAnimationFrame(update);
  }

  const statObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          const el = entry.target;
          const target = parseFloat(el.getAttribute("data-count")) || 0;
          animateCounter(el, target, 1500);
          statObserver.unobserve(el);
        }
      });
    },
    { threshold: 0.3 },
  );
  document.querySelectorAll(".stat-number").forEach(function (el) {
    statObserver.observe(el);
  });

  // Contact form – open WhatsApp with pre-filled message (you receive on 03272000339)
  const whatsappNumber = "923272000339"; // Pakistan: 92 + 3272000339
  const contactForm = document.getElementById("contactForm");
  if (contactForm) {
    contactForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const name = document.getElementById("contactName").value.trim();
      const email = document.getElementById("contactEmail").value.trim();
      const message = document.getElementById("contactMessage").value.trim();
      const whatsappText =
        "*New message from portfolio contact form*\n\n" +
        "*Name:* " +
        name +
        "\n" +
        "*Email:* " +
        email +
        "\n\n" +
        "*Message:*\n" +
        message;
      const encodedText = encodeURIComponent(whatsappText);
      const whatsappUrl =
        "https://wa.me/" + whatsappNumber + "?text=" + encodedText;
      contactForm.reset();
      window.open(whatsappUrl, "_blank");
    });
  }
})();

document.querySelectorAll(".project-card").forEach(function (card) {
  const live = card.getAttribute("data-live") || "#";
  const liveLink = card.querySelector(".project-live-link");
  if (liveLink) {
    liveLink.href = live;
    liveLink.classList.toggle("disabled", live === "#");
    liveLink.addEventListener("click", function (e) {
      e.stopPropagation();
      if (live === "#") e.preventDefault();
    });
  }
});




// Keep the current section visible in the sticky navigation.
const sectionNavLinks = [...document.querySelectorAll(".navbar .nav-link[href^='#']")];
const sectionNavTargets = sectionNavLinks
  .map((link) => ({ link, section: document.querySelector(link.getAttribute("href")) }))
  .filter((item) => item.section)
  .sort((a, b) => a.section.compareDocumentPosition(b.section) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1);
let navUpdatePending = false;
function updateCurrentSection() {
  navUpdatePending = false;
  const markerY = Math.min(window.innerHeight * 0.34, 280);
  let current;
  sectionNavTargets.forEach((item) => {
    if (item.section.getBoundingClientRect().top <= markerY) current = item;
  });
  sectionNavTargets.forEach((item) => {
    const active = item === current;
    item.link.classList.toggle("active", active);
    if (active) item.link.setAttribute("aria-current", "location");
    else item.link.removeAttribute("aria-current");
  });
}
function scheduleCurrentSectionUpdate() {
  if (!navUpdatePending) {
    navUpdatePending = true;
    window.requestAnimationFrame(updateCurrentSection);
  }
}
window.addEventListener("scroll", scheduleCurrentSectionUpdate, { passive: true });
window.addEventListener("resize", scheduleCurrentSectionUpdate);
updateCurrentSection();

// On mobile, finish closing the expanded navigation before scrolling to a section.
const mobileSectionNav = document.getElementById("siteNav");
if (mobileSectionNav && window.bootstrap) {
  let pendingMobileSection = null;
  mobileSectionNav.addEventListener("hidden.bs.collapse", () => {
    if (pendingMobileSection) {
      pendingMobileSection.scrollIntoView({ behavior: "smooth", block: "start" });
      pendingMobileSection = null;
    }
  });
  mobileSectionNav.querySelectorAll("a[href^='#']").forEach((link) => {
    link.addEventListener("click", (event) => {
      if (!window.matchMedia("(max-width: 991.98px)").matches || !mobileSectionNav.classList.contains("show")) return;
      const target = document.querySelector(link.getAttribute("href"));
      if (!target) return;
      event.preventDefault();
      pendingMobileSection = target;
      if (window.location.hash !== link.getAttribute("href")) {
        window.history.pushState(null, "", link.getAttribute("href"));
      }
      window.bootstrap.Collapse.getOrCreateInstance(mobileSectionNav).hide();
    });
  });
}

