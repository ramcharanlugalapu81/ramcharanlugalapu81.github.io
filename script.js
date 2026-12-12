/* ============ SKILLS DATA (icon, brand colour, level) ============ */
const SKILLS = [
  { name: "Python",       note: "FastAPI backends, ML, automation", level: 90, brand: "#3776ab", icon: "python/python-original.svg" },
  { name: "Java",         note: "OOP, DSA, clean fundamentals",     level: 85, brand: "#e76f00", icon: "java/java-original.svg" },
  { name: "JavaScript",   note: "Interactive UIs & REST clients",   level: 86, brand: "#f7df1e", icon: "javascript/javascript-original.svg" },
  { name: "React",        note: "Component UIs with Vite",          level: 80, brand: "#61dafb", icon: "react/react-original.svg" },
  { name: "Node.js",      note: "Express servers & APIs",           level: 80, brand: "#68a063", icon: "nodejs/nodejs-original.svg" },
  { name: "HTML5",        note: "Semantic, accessible markup",      level: 92, brand: "#e34f26", icon: "html5/html5-original.svg" },
  { name: "CSS3",         note: "Responsive layouts & animation",   level: 90, brand: "#1572b6", icon: "css3/css3-original.svg" },
  { name: "FastAPI",      note: "WillGuard's Python backend",       level: 76, brand: "#009688", icon: "fastapi/fastapi-original.svg" },
  { name: "MySQL / SQL",  note: "Normalized schemas, DBMS pro",     level: 86, brand: "#00758f", icon: "mysql/mysql-original.svg" },
  { name: "SQLite",       note: "Persistent app storage",           level: 78, brand: "#0f80cc", icon: "sqlite/sqlite-original.svg" },
  { name: "Machine Learning", note: "NPTEL ELITE · 62% · IIT Madras", level: 68, brand: "#f7931e", icon: "scikitlearn/scikitlearn-original.svg" },
  { name: "Express",      note: "DineDirect ordering APIs",         level: 78, brand: "#ffffff", icon: "express/express-original.svg", invert: true },
  { name: "Git & GitHub", note: "Version control daily driver",     level: 88, brand: "#ffffff", icon: "github/github-original.svg", invert: true },
  { name: "VS Code",      note: "Where the magic is typed",         level: 90, brand: "#007acc", icon: "vscode/vscode-original.svg" },
];

const ICON_BASE = "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/";
const grid = document.getElementById("skillsGrid");
grid.innerHTML = SKILLS.map((s, i) => `
  <article class="skill-card reveal" style="--brand:${s.brand};transition-delay:${(i % 4) * 70}ms">
    <div class="skill-icon"><img src="${ICON_BASE}${s.icon}" alt="${s.name} logo" loading="lazy" class="${s.invert ? "invert" : ""}" onerror="this.style.display='none'"></div>
    <h3>${s.name}</h3><p>${s.note}</p>
    <div class="skill-bar"><span data-level="${s.level}"></span></div>
    <div class="skill-meta"><span>Proficiency</span><b>${s.level}%</b></div>
  </article>`).join("");

/* ============ BOOT / WELCOME SCREEN ============ */
const boot = document.getElementById("boot");
const bootFill = document.getElementById("bootFill");
const bootPct = document.getElementById("bootPct");
const bootStatus = document.getElementById("bootStatus");
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const STATUS = ["LOADING TIMELINE…", "PRUNING REDUNDANT BRANCHES…", "SYNCING SKILLS DATABASE…", "OPENING PORTAL…"];
document.body.classList.add("locked");
let pct = 0, bootDone = false;

function finishBoot() {
  if (bootDone) return; bootDone = true;
  boot.classList.add("done");
  document.body.classList.remove("locked");
  setTimeout(() => boot.remove(), 900);
}
if (reduced) { finishBoot(); }
else {
  const tick = setInterval(() => {
    pct = Math.min(100, pct + Math.random() * 9 + 4);
    bootFill.style.width = pct + "%";
    bootPct.textContent = Math.floor(pct);
    bootStatus.textContent = STATUS[Math.min(STATUS.length - 1, Math.floor(pct / 28))];
    if (pct >= 100) { clearInterval(tick); setTimeout(finishBoot, 260); }
  }, 90);
  document.getElementById("bootSkip").addEventListener("click", () => { clearInterval(tick); finishBoot(); });
  boot.addEventListener("click", finishBoot);
  setTimeout(finishBoot, 4200); // failsafe
}

/* ============ TYPEWRITER ============ */
const ROLES = ["Full-Stack Developer", "Machine Learning Enthusiast", "CSE @ SRM Institute", "Hackathon Builder"];
const typedEl = document.getElementById("typed");
if (!reduced) {
  let r = 0, c = 0, deleting = false;
  (function type() {
    const word = ROLES[r];
    typedEl.textContent = word.slice(0, c);
    if (!deleting && c === word.length) { deleting = true; return setTimeout(type, 1600); }
    if (deleting && c === 0) { deleting = false; r = (r + 1) % ROLES.length; }
    c += deleting ? -1 : 1;
    setTimeout(type, deleting ? 38 : 72);
  })();
} else { typedEl.textContent = ROLES[0]; }

/* ============ REVEAL + COUNTERS + SKILL BARS ============ */
function animateCounter(el) {
  const target = parseFloat(el.dataset.target), dec = parseInt(el.dataset.decimals || "0", 10);
  const t0 = performance.now(), dur = 1500;
  (function step(t) {
    const p = Math.min(1, (t - t0) / dur), eased = 1 - Math.pow(1 - p, 3);
    el.textContent = (target * eased).toFixed(dec);
    if (p < 1) requestAnimationFrame(step);
  })(t0);
}
const revealIO = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add("in");
    e.target.querySelectorAll(".skill-bar span").forEach(b => b.style.width = b.dataset.level + "%");
    revealIO.unobserve(e.target);
  });
}, { threshold: 0.08, rootMargin: "160px 0px 160px 0px" });
document.querySelectorAll(".reveal").forEach(el => revealIO.observe(el));

/* Fallback: never leave content hidden if an intersection is missed */
function revealInView() {
  document.querySelectorAll(".reveal:not(.in)").forEach(el => {
    const r = el.getBoundingClientRect();
    if (r.top < innerHeight * 0.94 && r.bottom > 0) {
      el.classList.add("in");
      el.querySelectorAll(".skill-bar span").forEach(b => b.style.width = b.dataset.level + "%");
    }
  });
}
let rafPending = false;
addEventListener("scroll", () => { if (!rafPending) { rafPending = true; requestAnimationFrame(() => { revealInView(); rafPending = false; }); } }, { passive: true });
addEventListener("resize", revealInView);
setTimeout(revealInView, 600);

const counterIO = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { animateCounter(e.target); counterIO.unobserve(e.target); } });
}, { threshold: 0.25, rootMargin: "120px 0px 120px 0px" });
document.querySelectorAll(".counter").forEach(el => counterIO.observe(el));

/* ============ NAV: scroll state, progress, active link, mobile menu ============ */
const nav = document.getElementById("topbar");
const progress = document.getElementById("scrollProgress");
const toTop = document.getElementById("toTop");
function onScroll() {
  const y = window.scrollY;
  nav.classList.toggle("scrolled", y > 24);
  toTop.classList.toggle("show", y > 600);
  const h = document.documentElement.scrollHeight - innerHeight;
  progress.style.width = (h > 0 ? (y / h) * 100 : 0) + "%";
}
addEventListener("scroll", onScroll, { passive: true }); onScroll();
toTop.addEventListener("click", () => scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" }));

const burger = document.getElementById("burger");
const navLinks = document.getElementById("navLinks");
burger.addEventListener("click", () => {
  const open = navLinks.classList.toggle("open");
  burger.classList.toggle("open", open);
  burger.setAttribute("aria-expanded", open);
});
navLinks.querySelectorAll("a").forEach(a => a.addEventListener("click", () => {
  navLinks.classList.remove("open"); burger.classList.remove("open"); burger.setAttribute("aria-expanded", "false");
}));

const sectionIO = new IntersectionObserver(entries => {
  let hit = null;
  entries.forEach(e => { if (e.isIntersecting) hit = e.target.id; });
  if (hit) navLinks.querySelectorAll(":scope > a").forEach(a =>
    a.classList.toggle("active", a.getAttribute("href") === "#" + hit));
}, { rootMargin: "-40% 0px -55% 0px" });
["home", "about", "skills", "projects", "education", "contact"].forEach(id => {
  const s = document.getElementById(id); if (s) sectionIO.observe(s);
});

/* ============ CARD TILT (desktop pointers only) ============ */
if (matchMedia("(hover:hover) and (pointer:fine)").matches && !reduced) {
  document.querySelectorAll(".project-card").forEach(card => {
    card.addEventListener("pointermove", e => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      card.style.transform = `perspective(900px) rotateY(${x * 4}deg) rotateX(${-y * 4}deg) translateY(-6px)`;
    });
    card.addEventListener("pointerleave", () => card.style.transform = "");
  });
}

/* ============ TOAST + COPY EMAIL + CONTACT FORM ============ */
const toast = document.getElementById("toast");
let toastTimer;
function showToast(msg) {
  toast.textContent = msg; toast.classList.add("show");
  clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}
document.getElementById("copyEmail").addEventListener("click", async () => {
  try { await navigator.clipboard.writeText("ramcharanlugalapu81@gmail.com"); showToast("✓ Email copied to clipboard"); }
  catch { showToast("Email: ramcharanlugalapu81@gmail.com"); }
});
/* Backend API base — set AFTER deploying the backend (e.g. Render), e.g. "https://ramcharan-portfolio-backend.onrender.com".
   Leave "" to use the same origin when the backend serves this site, with an automatic mailto fallback. */
const BACKEND_URL = "";

async function postContact(base, payload) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 20000); // Render free tier cold-starts can be slow
  try {
    const r = await fetch(base + "/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: ctrl.signal,
    });
    return r.ok;
  } finally { clearTimeout(timer); }
}

document.getElementById("contactForm").addEventListener("submit", async e => {
  e.preventDefault();
  const form = e.target, f = new FormData(form);
  const payload = { name: String(f.get("name") || "").trim(), email: String(f.get("email") || "").trim(), message: String(f.get("message") || "").trim() };
  if (!payload.name || !payload.email || !payload.message) { showToast("Please fill all fields"); return; }

  const bases = [];
  if (BACKEND_URL) bases.push(BACKEND_URL.replace(/\/$/, ""));
  if (/^https?:$/.test(location.protocol) && !location.hostname.endsWith("github.io") && !bases.includes(location.origin)) bases.push(location.origin);

  showToast("Sending your message…");
  for (const base of bases) {
    try { if (await postContact(base, payload)) { showToast("✓ Message sent — I'll reply soon"); form.reset(); return; } }
    catch { /* try next base / fall through to mailto */ }
  }
  // Fallback: open the visitor's mail app (site also works standalone on GitHub Pages)
  const subject = encodeURIComponent("Portfolio enquiry from " + payload.name);
  const body = encodeURIComponent(payload.message + "\n\n— " + payload.name + " (" + payload.email + ")");
  showToast("Opening your mail app…");
  location.href = `mailto:ramcharanlugalapu81@gmail.com?subject=${subject}&body=${body}`;
});

document.getElementById("year").textContent = new Date().getFullYear();
