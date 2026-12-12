/* Ram Charan Lugalapu — Portfolio Backend
   Express API: contact-message endpoint + health check.
   Also serves the static frontend (repo root) so `npm start` runs the full site.
   Optional: set SMTP_* env vars to also receive contact messages by email. */

const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const app = express();
const PORT = process.env.PORT || 3000;
const ORIGIN = process.env.ALLOWED_ORIGIN || "*"; // set to your GitHub Pages origin to restrict
const DATA_DIR = path.join(__dirname, "data");
const MSG_FILE = path.join(DATA_DIR, "messages.json");
const FRONTEND_DIR = process.env.FRONTEND_DIR || path.join(__dirname, "..");

app.set("trust proxy", 1); // correct client IPs behind Render/proxies

/* ---------- security headers ---------- */
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("X-DNS-Prefetch-Control", "off");
  next();
});

app.use(cors({ origin: ORIGIN, methods: ["GET", "POST"], optionsSuccessStatus: 204 }));
app.use(express.json({ limit: "10kb" }));

/* ---------- simple in-memory rate limiter (contact endpoint) ---------- */
const hits = new Map(); // ip -> {count, resetAt}
const WINDOW_MS = 15 * 60 * 1000, MAX_REQ = 10;
function rateLimit(req, res, next) {
  const ip = req.ip || req.socket.remoteAddress || "unknown";
  const now = Date.now();
  const rec = hits.get(ip);
  if (!rec || now > rec.resetAt) { hits.set(ip, { count: 1, resetAt: now + WINDOW_MS }); return next(); }
  if (++rec.count > MAX_REQ) return res.status(429).json({ ok: false, error: "Too many messages — please try again later." });
  next();
}
setInterval(() => { const now = Date.now(); for (const [k, v] of hits) if (now > v.resetAt) hits.delete(k); }, WINDOW_MS).unref();

/* ---------- storage ---------- */
function loadMessages() {
  try { return JSON.parse(fs.readFileSync(MSG_FILE, "utf8")); } catch { return []; }
}
function saveMessage(msg) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const all = loadMessages();
  all.push(msg);
  fs.writeFileSync(MSG_FILE, JSON.stringify(all, null, 2));
}

/* ---------- optional email notification (SMTP env vars) ---------- */
async function notifyByEmail({ name, email, message }) {
  if (!process.env.SMTP_HOST || !process.env.CONTACT_TO) return;
  const nodemailer = require("nodemailer");
  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: String(process.env.SMTP_SECURE || "false") === "true",
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
  });
  await transport.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to: process.env.CONTACT_TO,
    replyTo: email,
    subject: `Portfolio message from ${name}`,
    text: `${message}\n\n— ${name} <${email}>`,
  });
}

/* ---------- routes ---------- */
app.get("/api/health", (req, res) => res.json({ ok: true, service: "portfolio-backend", time: new Date().toISOString() }));

app.post("/api/contact", rateLimit, async (req, res) => {
  const name = String(req.body?.name || "").trim();
  const email = String(req.body?.email || "").trim();
  const message = String(req.body?.message || "").trim();

  if (!name || name.length > 80) return res.status(400).json({ ok: false, error: "Please enter your name (max 80 characters)." });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254)
    return res.status(400).json({ ok: false, error: "Please enter a valid email address." });
  if (!message || message.length > 2000) return res.status(400).json({ ok: false, error: "Please write a message (max 2000 characters)." });

  const record = { id: crypto.randomUUID(), name, email, message, at: new Date().toISOString() };
  try { saveMessage(record); } catch (e) { console.error("save failed", e); }
  try { await notifyByEmail(record); } catch (e) { console.error("email notify failed", e); }
  res.json({ ok: true });
});

app.use("/api", (req, res) => res.status(404).json({ ok: false, error: "Not found" }));

/* ---------- serve frontend (block backend internals) ---------- */
app.use((req, res, next) => {
  if (req.path.startsWith("/backend") || req.path.startsWith("/node_modules")) return res.status(404).send("Not found");
  next();
});
app.use(express.static(FRONTEND_DIR, { extensions: ["html"], dotfiles: "ignore" }));

app.listen(PORT, () => console.log(`Portfolio backend listening on :${PORT}`));
