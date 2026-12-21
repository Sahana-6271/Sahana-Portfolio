"use strict";

const header = document.querySelector(".site-header");
const navToggle = document.querySelector(".nav-toggle");
const navMenu = document.querySelector(".nav-menu");
const navLinks = [...document.querySelectorAll(".nav-link")];

// Keep the sticky header visually distinct after the page starts scrolling.
const updateHeader = () => header.classList.toggle("scrolled", window.scrollY > 12);
updateHeader();
window.addEventListener("scroll", updateHeader, { passive: true });

const closeMenu = () => {
  navMenu.classList.remove("open");
  navToggle.setAttribute("aria-expanded", "false");
  navToggle.setAttribute("aria-label", "Open navigation menu");
  document.body.classList.remove("menu-open");
};

navToggle.addEventListener("click", () => {
  const isOpen = navMenu.classList.toggle("open");
  navToggle.setAttribute("aria-expanded", String(isOpen));
  navToggle.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
  document.body.classList.toggle("menu-open", isOpen);
});

navLinks.forEach((link) => link.addEventListener("click", closeMenu));
window.addEventListener("resize", () => {
  if (window.innerWidth > 760) closeMenu();
});

// Update the active navigation item based on the section nearest the viewport.
const sections = [...document.querySelectorAll("main section[id], header[id]")];
const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    navLinks.forEach((link) => {
      link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`);
    });
  });
}, { rootMargin: "-35% 0px -55%", threshold: 0 });
sections.forEach((section) => sectionObserver.observe(section));

// Reveal content only when it approaches the viewport.
const revealObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add("visible");
    observer.unobserve(entry.target);
  });
}, { threshold: 0.12 });
document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));

// Contact form: validate locally, then use the user's email app as the delivery fallback.
const contactForm = document.querySelector("#contact-form");
const formStatus = document.querySelector("#form-status");

const setError = (fieldName, message) => {
  const field = contactForm.elements[fieldName];
  const error = document.querySelector(`#${fieldName}-error`);
  field.classList.toggle("invalid", Boolean(message));
  field.setAttribute("aria-invalid", String(Boolean(message)));
  error.textContent = message;
};

const validateField = (fieldName) => {
  const field = contactForm.elements[fieldName];
  const value = field.value.trim();
  if (!value) {
    setError(fieldName, `${fieldName === "message" ? "Message" : fieldName.charAt(0).toUpperCase() + fieldName.slice(1)} is required.`);
    return false;
  }
  if (fieldName === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    setError(fieldName, "Please enter a valid email address.");
    return false;
  }
  setError(fieldName, "");
  return true;
};

["name", "email", "message"].forEach((fieldName) => {
  contactForm.elements[fieldName].addEventListener("blur", () => validateField(fieldName));
  contactForm.elements[fieldName].addEventListener("input", () => {
    if (contactForm.elements[fieldName].classList.contains("invalid")) validateField(fieldName);
  });
});

contactForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const valid = ["name", "email", "message"].map(validateField).every(Boolean);
  if (!valid) {
    formStatus.textContent = "Please correct the highlighted fields.";
    return;
  }

  const name = contactForm.elements.name.value.trim();
  const email = contactForm.elements.email.value.trim();
  const message = contactForm.elements.message.value.trim();
  const subject = encodeURIComponent(`Portfolio enquiry from ${name}`);
  const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
  formStatus.textContent = "Opening your email app… The message is not sent until you send it there.";
  window.location.href = `mailto:nsahana8888@gmail.com?subject=${subject}&body=${body}`;
});

// Subtle pointer bubbles; disabled on touch devices and with reduced-motion settings.
const finePointer = window.matchMedia("(pointer: fine)").matches;
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let lastBubbleTime = 0;

if (finePointer && !reducedMotion) {
  window.addEventListener("pointermove", (event) => {
    const now = performance.now();
    if (now - lastBubbleTime < 55) return;
    lastBubbleTime = now;
    const bubble = document.createElement("span");
    bubble.className = "bubble";
    bubble.style.left = `${event.clientX}px`;
    bubble.style.top = `${event.clientY}px`;
    bubble.style.setProperty("--drift", `${(Math.random() - 0.5) * 24}px`);
    document.body.appendChild(bubble);
    bubble.addEventListener("animationend", () => bubble.remove());
  }, { passive: true });
}
