// Theme Toggle
const root = document.documentElement;
const themeToggle = document.getElementById("themeToggle");
const themeLabel = document.getElementById("themeLabel");

function applyTheme(theme) {
  root.setAttribute("data-theme", theme);
  if (themeLabel) {
    themeLabel.textContent = theme === "dark" ? "Light" : "Dark";
  }
  localStorage.setItem("portfolio-theme", theme);
}

applyTheme(localStorage.getItem("portfolio-theme") || "dark");

themeToggle.addEventListener("click", () => {
  const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
  applyTheme(next);
});

// Mobile Navigation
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

// Top Scroll Progress
const scrollProgress = document.getElementById("scrollProgress");
window.addEventListener(
  "scroll",
  () => {
    const scrollTop = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    scrollProgress.style.width = `${max > 0 ? Math.min(100, (scrollTop / max) * 100) : 0}%`;
  },
  { passive: true }
);

// Cursor Spotlight + Interactive 3D Perspective Tilt
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

document.querySelectorAll("[data-spotlight]").forEach((card) => {
  card.addEventListener("pointermove", (e) => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    card.style.setProperty("--mouse-x", `${x}px`);
    card.style.setProperty("--mouse-y", `${y}px`);

    if (!prefersReducedMotion && card.hasAttribute("data-tilt-3d")) {
      const nx = (x / rect.width) - 0.5;
      const ny = (y / rect.height) - 0.5;
      const maxTilt = card.classList.contains("ide-window") ? 7 : 6;
      card.style.setProperty("--rx", `${(-ny * maxTilt).toFixed(2)}deg`);
      card.style.setProperty("--ry", `${(nx * maxTilt).toFixed(2)}deg`);
      card.style.setProperty("--ty", "-4px");
      card.style.setProperty("--tz", "8px");
    }
  });

  if (card.hasAttribute("data-tilt-3d")) {
    card.addEventListener("pointerleave", () => {
      card.style.setProperty("--rx", "0deg");
      card.style.setProperty("--ry", "0deg");
      card.style.setProperty("--ty", "0px");
      card.style.setProperty("--tz", "0px");
    });
  }
});

// Lightweight 3D Wireframe Polyhedron & Particle Field (Zero-Lag 60fps across all sections)
(function init3DHeroCanvas() {
  const canvas = document.getElementById("hero3dCanvas");
  if (!canvas || prefersReducedMotion) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let mouseX = 0;
  let mouseY = 0;
  let targetX = 0;
  let targetY = 0;
  let scrollNorm = 0;
  let smoothScroll = 0;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener("resize", resize);

  window.addEventListener(
    "pointermove",
    (e) => {
      targetX = (e.clientX / Math.max(1, width) - 0.5) * 0.7;
      targetY = (e.clientY / Math.max(1, height) - 0.5) * 0.7;
    },
    { passive: true }
  );

  window.addEventListener(
    "scroll",
    () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollNorm = window.scrollY / maxScroll;
    },
    { passive: true }
  );

  const phi = (1 + Math.sqrt(5)) / 2;
  const rawVerts = [
    [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
    [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
    [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1]
  ];
  const edges = [];
  for (let i = 0; i < rawVerts.length; i++) {
    for (let j = i + 1; j < rawVerts.length; j++) {
      const dist = Math.hypot(
        rawVerts[i][0] - rawVerts[j][0],
        rawVerts[i][1] - rawVerts[j][1],
        rawVerts[i][2] - rawVerts[j][2]
      );
      if (dist < 2.1) edges.push([i, j]);
    }
  }

  const particles = Array.from({ length: 30 }, (_, idx) => ({
    x: ((idx * 37) % 100) / 50 - 1,
    y: ((idx * 53) % 100) / 50 - 1,
    z: ((idx * 19) % 100) / 50 - 1,
    size: 1.5 + (idx % 3) * 0.65
  }));

  let angle = 0;
  function project(p, cx, cy, scale) {
    const fov = 5.2;
    const z = p[2] + fov;
    const factor = fov / Math.max(0.8, z);
    return [cx + p[0] * scale * factor, cy + p[1] * scale * factor, factor];
  }

  function rotatePoint(v, ax, ay) {
    const cosY = Math.cos(ay), sinY = Math.sin(ay);
    const cosX = Math.cos(ax), sinX = Math.sin(ax);
    const x1 = v[0] * cosY - v[2] * sinY;
    const z1 = v[0] * sinY + v[2] * cosY;
    const y2 = v[1] * cosX - z1 * sinX;
    const z2 = v[1] * sinX + z1 * cosX;
    return [x1, y2, z2];
  }

  function frame() {
    ctx.clearRect(0, 0, width, height);
    mouseX += (targetX - mouseX) * 0.05;
    mouseY += (targetY - mouseY) * 0.05;
    smoothScroll += (scrollNorm - smoothScroll) * 0.06;
    angle += 0.0042;

    const isLight = root.getAttribute("data-theme") === "light";
    const lineColor = isLight ? "rgba(67, 56, 202, 0.22)" : "rgba(129, 140, 248, 0.25)";
    const nodeColor = isLight ? "rgba(2, 132, 199, 0.45)" : "rgba(34, 211, 238, 0.55)";
    const dotColor = isLight ? "rgba(67, 56, 202, 0.24)" : "rgba(52, 211, 153, 0.34)";

    const cx = width > 900 ? width * (0.76 - Math.sin(smoothScroll * Math.PI) * 0.32) : width * 0.5;
    const cy = height * (0.44 + Math.sin(smoothScroll * Math.PI * 2) * 0.08);
    const scale = Math.min(width, height) * 0.14;
    const ax = angle * 0.7 + mouseY + smoothScroll * 1.4;
    const ay = angle + mouseX + smoothScroll * 2.2;

    const projected = rawVerts.map((v) => project(rotatePoint(v, ax, ay), cx, cy, scale));

    ctx.strokeStyle = lineColor;
    ctx.lineWidth = 1.15;
    ctx.beginPath();
    for (const [a, b] of edges) {
      ctx.moveTo(projected[a][0], projected[a][1]);
      ctx.lineTo(projected[b][0], projected[b][1]);
    }
    ctx.stroke();

    ctx.fillStyle = nodeColor;
    for (const [px, py, f] of projected) {
      ctx.beginPath();
      ctx.arc(px, py, 2.3 * f, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = dotColor;
    for (const pt of particles) {
      const rp = rotatePoint([pt.x * 2.6, pt.y * 1.9, pt.z * 1.6], ax * 0.35, -ay * 0.45);
      const [px, py, f] = project(rp, width * 0.5, height * 0.5, Math.min(width, height) * 0.23);
      ctx.beginPath();
      ctx.arc(px, py, pt.size * f, 0, Math.PI * 2);
      ctx.fill();
    }

    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();

// Interactive IDE Tabs + Copy Snippet
const ideTabs = document.querySelectorAll(".ide-tab");
const codeTabPhp = document.getElementById("codeTabPhp");
const codeTabMetrics = document.getElementById("codeTabMetrics");
const copyCodeBtn = document.getElementById("copyCodeBtn");

ideTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    ideTabs.forEach((t) => t.classList.remove("active"));
    tab.classList.add("active");
    const target = tab.dataset.codeTab;
    codeTabPhp.hidden = target !== "php";
    codeTabMetrics.hidden = target !== "metrics";
  });
});

copyCodeBtn.addEventListener("click", async () => {
  const activePre = codeTabPhp.hidden ? codeTabMetrics : codeTabPhp;
  try {
    await navigator.clipboard.writeText(activePre.textContent.trim());
    copyCodeBtn.textContent = "Copied!";
    setTimeout(() => {
      copyCodeBtn.textContent = "Copy";
    }, 1500);
  } catch {
    copyCodeBtn.textContent = "Failed";
  }
});

// Performance Diagnostic Toggle (Before vs After Optimization)
const perfButtons = document.querySelectorAll(".perf-btn");
const perfStatusLabel = document.getElementById("perfStatusLabel");
const perfDeltaBadge = document.getElementById("perfDeltaBadge");
const metricSql = document.getElementById("metricSql");
const metricApi = document.getElementById("metricApi");
const metricQueue = document.getElementById("metricQueue");
const barSql = document.getElementById("barSql");
const barApi = document.getElementById("barApi");
const barQueue = document.getElementById("barQueue");
const perfNotes = document.getElementById("perfNotes");

const PERF_STATES = {
  before: {
    status: "UNOPTIMIZED LEGACY FLOW",
    delta: "High Latency Bottleneck",
    deltaColor: "#f59e0b",
    sql: "190 ms (N+1 & full scans)",
    api: "310 ms",
    queue: "Sync blocking (1.8 s)",
    bars: [82, 76, 88],
    warn: true,
    notes: "✕ Unindexed joins · ✕ Repeated identical queries · ✕ Synchronous PDF & third-party calls blocking response"
  },
  after: {
    status: "OPTIMIZED PRODUCTION PIPELINE",
    delta: "-30% API Latency",
    deltaColor: "#34d399",
    sql: "48 ms (Indexed)",
    api: "195 ms",
    queue: "Async Queue (0ms block)",
    bars: [28, 42, 18],
    warn: false,
    notes: "✓ Composite MySQL indexing & query restructuring · ✓ Strategic response caching · ✓ Background Laravel Queues for PDF & insurer retries"
  }
};

perfButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    perfButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    const state = PERF_STATES[btn.dataset.perf];
    if (!state) return;

    perfStatusLabel.textContent = state.status;
    perfDeltaBadge.textContent = state.delta;
    perfDeltaBadge.style.color = state.deltaColor;
    metricSql.textContent = state.sql;
    metricApi.textContent = state.api;
    metricQueue.textContent = state.queue;
    barSql.style.width = `${state.bars[0]}%`;
    barApi.style.width = `${state.bars[1]}%`;
    barQueue.style.width = `${state.bars[2]}%`;
    [barSql, barApi, barQueue].forEach((b) => b.classList.toggle("warn", state.warn));
    perfNotes.textContent = state.notes;
  });
});

// Scroll Reveal
const revealItems = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08 }
  );
  revealItems.forEach((el) => observer.observe(el));
} else {
  revealItems.forEach((el) => el.classList.add("is-visible"));
}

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
      if (matches) card.classList.add("is-visible");
    });
  });
});

// Pre-select Service in Contact Form
const projectTypeSelect = document.getElementById("projectType");
document.querySelectorAll(".service-cta").forEach((cta) => {
  cta.addEventListener("click", () => {
    const service = cta.dataset.service;
    if (service && projectTypeSelect) projectTypeSelect.value = service;
  });
});

// Case Study Modal
const CASE_STUDIES = {
  medibhai: {
    tag: "Healthcare SaaS",
    title: "Medibhai — Healthcare SaaS Platform",
    summary: "Scalable healthcare workflow platform powering patient management, appointment APIs, and administrative analytics.",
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
