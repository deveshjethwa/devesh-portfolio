// Theme Toggle (persists in localStorage)
const root = document.documentElement;
const themeToggle = document.getElementById("themeToggle");
const themeIcon = document.getElementById("themeIcon");

function applyTheme(theme) {
  root.setAttribute("data-theme", theme);
  themeIcon.textContent = theme === "dark" ? "☀️" : "🌙";
  localStorage.setItem("portfolio-theme", theme);
}

applyTheme(localStorage.getItem("portfolio-theme") || "dark");

themeToggle.addEventListener("click", () => {
  const nextTheme = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
  applyTheme(nextTheme);
});

// Mobile Navigation Toggle
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

menuToggle.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});

navLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

// Project Category Filter
const filterButtons = document.querySelectorAll(".filter-btn");
const projectCards = document.querySelectorAll(".project-card");

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");

    const filter = btn.dataset.filter;
    projectCards.forEach((card) => {
      const matches = filter === "all" || card.dataset.category === filter;
      card.classList.toggle("hidden", !matches);
    });
  });
});

// Pre-select Service in Contact Form when clicking Service CTA
const projectTypeSelect = document.getElementById("projectType");
document.querySelectorAll(".service-cta").forEach((cta) => {
  cta.addEventListener("click", () => {
    const service = cta.dataset.service;
    if (service && projectTypeSelect) {
      projectTypeSelect.value = service;
    }
  });
});

// Case Study Modal Data & Handlers
const CASE_STUDIES = {
  medibhai: {
    tag: "Healthcare SaaS",
    title: "Medibhai — Healthcare SaaS Platform",
    summary: "Scalable healthcare workflow platform powering patient management, doctor/appointment APIs, and administrative analytics.",
    highlights: [
      "Built patient registration, appointment booking APIs, and role-focused admin dashboards.",
      "Optimized heavy MySQL queries with indexing and query profiling to keep dashboard responses fast.",
      "Maintained modular Laravel architecture with clean validation and secure API endpoints."
    ],
    stack: ["PHP", "Laravel", "MySQL", "REST APIs", "Query Optimization", "Caching"]
  },
  insurer: {
    tag: "InsurTech Engine",
    title: "Premium Insurer & Vehicle Premium Calculator",
    summary: "End-to-end insurance quoting and policy issuance platform supporting cars, bikes, commercial vehicles, and EVs.",
    highlights: [
      "Integrated Tata, GoDigit, and Future Generali APIs with resilient error-handling pipelines.",
      "Built a custom formula engine for real-time tax/IDV calculations and multi-insurer comparisons.",
      "Automated PDF policy generation and quote breakdowns using Laravel, jQuery, and AJAX."
    ],
    stack: ["Laravel", "Third-Party APIs", "PDF Automation", "jQuery", "AJAX", "Queues"]
  },
  hrms: {
    tag: "Enterprise SaaS",
    title: "HRMS SaaS — Payroll, Attendance & RBAC",
    summary: "Multi-module HR operations platform automating employee records, attendance tracking, and payroll cycles.",
    highlights: [
      "Engineered employee onboarding, attendance tracking, and monthly payroll processing modules.",
      "Implemented granular Role-Based Access Control (RBAC) for HR admins, managers, and staff.",
      "Used Laravel Queues and Schedulers for automated recurring calculations and notifications."
    ],
    stack: ["Laravel", "RBAC", "MySQL", "Queues & Jobs", "Schedulers"]
  },
  riv: {
    tag: "Broker & Travel APIs",
    title: "RIV Platform & Travel Insure",
    summary: "Scalable React + Laravel backend for broker/dealer operations alongside automated Travel Insurance quoting and KYC.",
    highlights: [
      "Built secure REST APIs for broker/dealer hierarchy and management consumed by a React frontend.",
      "Integrated multiple travel insurance provider APIs with automated KYC verification flows.",
      "Implemented payment gateway logic and webhook/status verification."
    ],
    stack: ["Laravel", "React.js", "REST APIs", "KYC Automation", "Payment Gateways"]
  },
  booking: {
    tag: "Booking & Subscriptions",
    title: "Tattoo Studio & Fit Yoga Platforms",
    summary: "Custom appointment booking system and subscription-based yoga learning SaaS with full admin controls.",
    highlights: [
      "Developed slot scheduling, booking management, and SaaS-style admin dashboards.",
      "Built recurring subscription access logic for digital yoga programs.",
      "Improved UI responsiveness across mobile and desktop viewports."
    ],
    stack: ["Laravel", "MySQL", "Subscriptions", "Scheduling", "Bootstrap / Tailwind"]
  },
  ecommerce: {
    tag: "E-Commerce & Social",
    title: "Ecartmate & Jatshadi",
    summary: "Full-featured online store platform and social interaction web application engineered with modular MVC design.",
    highlights: [
      "Implemented secure user authentication, product catalog, cart, and order management workflows.",
      "Built modular Laravel backend components for social feeds and user interactions.",
      "Structured clean database migrations and maintainable controller/service layers."
    ],
    stack: ["PHP", "Laravel", "MySQL", "Authentication", "Modular MVC"]
  }
};

const caseModal = document.getElementById("caseModal");
const modalClose = document.getElementById("modalClose");
const modalTag = document.getElementById("modalTag");
const modalTitle = document.getElementById("modalTitle");
const modalSummary = document.getElementById("modalSummary");
const modalHighlights = document.getElementById("modalHighlights");
const modalStack = document.getElementById("modalStack");
const modalContactBtn = document.getElementById("modalContactBtn");

function openCaseModal(projectId) {
  const data = CASE_STUDIES[projectId];
  if (!data) return;

  modalTag.textContent = data.tag;
  modalTitle.textContent = data.title;
  modalSummary.textContent = data.summary;
  modalHighlights.innerHTML = data.highlights.map((item) => `<li>${item}</li>`).join("");
  modalStack.innerHTML = data.stack.map((tech) => `<span>${tech}</span>`).join("");

  caseModal.hidden = false;
  caseModal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeCaseModal() {
  caseModal.hidden = true;
  caseModal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

document.querySelectorAll(".view-case-btn").forEach((btn) => {
  btn.addEventListener("click", () => openCaseModal(btn.dataset.projectId));
});

modalClose.addEventListener("click", closeCaseModal);
modalContactBtn.addEventListener("click", closeCaseModal);
caseModal.addEventListener("click", (e) => {
  if (e.target === caseModal) closeCaseModal();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !caseModal.hidden) closeCaseModal();
});

// Copy Email Helper
const copyEmailBtn = document.getElementById("copyEmailBtn");
const emailText = document.getElementById("emailText");

copyEmailBtn.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(emailText.textContent.trim());
    copyEmailBtn.textContent = "Copied!";
    setTimeout(() => {
      copyEmailBtn.textContent = "Copy";
    }, 1800);
  } catch {
    copyEmailBtn.textContent = "Copy failed";
  }
});

// Contact Form -> Pre-filled mailto
const contactForm = document.getElementById("contactForm");
const formStatus = document.getElementById("formStatus");

contactForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("clientName").value.trim();
  const email = document.getElementById("clientEmail").value.trim();
  const projectType = projectTypeSelect.value;
  const details = document.getElementById("projectDetails").value.trim();
  const targetEmail = emailText.textContent.trim();

  const subject = encodeURIComponent(`[Freelance Inquiry] ${projectType} - from ${name}`);
  const body = encodeURIComponent(
    `Name: ${name}\nEmail: ${email}\nService: ${projectType}\n\nDetails:\n${details}`
  );

  window.location.href = `mailto:${targetEmail}?subject=${subject}&body=${body}`;
  formStatus.textContent = "Opening your email app with the inquiry details...";
});

// Footer Year
document.getElementById("year").textContent = String(new Date().getFullYear());
