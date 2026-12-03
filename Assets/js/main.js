/**
 * MicroVitiligo Treatment Clinic — Main Interactive Script
 * Handles scroll reveal animations, navbar scroll state, stat counters,
 * before/after comparison slider, and consultation form validation.
 */

document.addEventListener("DOMContentLoaded", () => {
  initNavbarScroll();
  initScrollReveal();
  initStatCounters();
  initBeforeAfterSlider();
  initContactForm();
});

function initNavbarScroll() {
  const navbar = document.querySelector(".clinic-navbar");
  if (!navbar) return;

  const onScroll = () => {
    navbar.classList.toggle("is-scrolled", window.scrollY > 24);
  };

  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
}

function initScrollReveal() {
  const targets = document.querySelectorAll(".reveal, .reveal-fade");
  if (!targets.length) return;

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReduced || !("IntersectionObserver" in window)) {
    targets.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -36px 0px" }
  );

  targets.forEach((el) => observer.observe(el));
}

function initStatCounters() {
  const counters = document.querySelectorAll("[data-count-to]");
  if (!counters.length) return;

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const animateCounter = (el) => {
    const target = parseInt(el.dataset.countTo, 10);
    const suffix = el.dataset.suffix || "";
    if (isNaN(target)) return;

    if (prefersReduced) {
      el.textContent = `${target}${suffix}`;
      return;
    }

    const duration = 1100;
    const start = performance.now();

    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(eased * target);
      el.textContent = `${current}${suffix}`;
      if (progress < 1) {
        requestAnimationFrame(step);
      }
    };

    requestAnimationFrame(step);
  };

  if (!("IntersectionObserver" in window)) {
    counters.forEach(animateCounter);
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.35 }
  );

  counters.forEach((el) => observer.observe(el));
}

function initBeforeAfterSlider() {
  const sliders = document.querySelectorAll(".ba-compare");
  if (!sliders.length) return;

  sliders.forEach((container) => {
    const range = container.querySelector(".ba-range-input");
    const afterLayer = container.querySelector(".ba-layer-after");
    const divider = container.querySelector(".ba-divider");
    const handle = container.querySelector(".ba-handle");

    if (!range || !afterLayer || !divider || !handle) return;

    const updatePosition = (value) => {
      const pct = Math.max(5, Math.min(95, Number(value)));
      afterLayer.style.clipPath = `inset(0 ${100 - pct}% 0 0)`;
      divider.style.left = `${pct}%`;
      handle.style.left = `${pct}%`;
    };

    updatePosition(range.value);
    range.addEventListener("input", (e) => updatePosition(e.target.value));
  });
}

function initContactForm() {
  const form = document.getElementById("consultationForm");
  if (!form) return;

  const feedback = document.getElementById("formFeedback");

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    event.stopPropagation();

    form.classList.add("was-validated");

    if (!form.checkValidity()) {
      if (feedback) {
        feedback.className = "alert alert-danger mt-3";
        feedback.textContent = "Please complete all required fields accurately before submitting.";
        feedback.classList.remove("d-none");
      }
      return;
    }

    const nameInput = form.querySelector("#patientName");
    const patientName = nameInput ? nameInput.value.trim() : "Patient";

    if (feedback) {
      feedback.className = "alert alert-success mt-3";
      feedback.innerHTML = `<i class="fa-solid fa-circle-check me-2" aria-hidden="true"></i>Thank you, <strong>${escapeHtml(patientName)}</strong>. Your consultation request has been prepared. Our Jaipur clinic team will contact you shortly via phone or WhatsApp (+91 63763 55100).`;
      feedback.classList.remove("d-none");
    }

    form.reset();
    form.classList.remove("was-validated");
  });
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}
