
import express from "express";
import cors from "cors";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { stringify } from "csv-stringify/sync";
import morgan from "morgan";
import dotenv from "dotenv";
import { nanoid } from "nanoid";

dotenv.config();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const DB_PATH = process.env.DB_PATH || path.join(__dirname, "db", "leads.json");

app.use(morgan("dev"));
app.use(cors());
app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));

function readLeads() {
  try { return JSON.parse(fs.readFileSync(DB_PATH, "utf8") || "[]"); }
  catch (e) { return []; }
}
function writeLeads(data) {
  try { fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2)); }
  catch (e) { /* On Vercel serverless, writes won't persist */ }
}

function scoreLead(payload) {
  const { urgency="", years="", slot="" } = payload;
  let score = 0;
  score += urgency === "Immediately" ? 3 : urgency === "1–3 months" ? 2 : 1;
  score += years === "3+" ? 3 : years === "1–2" ? 2 : 1;
  score += slot === "Flexible" ? 3 : 2;
  score += 1;
  const total = score;
  const grade = total >= 9 ? "A" : total >= 7 ? "B" : total >= 5 ? "C" : "D";
  return { total, grade };
}

function draftEmail({ email, track="your goals", grade="B", classUrl="<insert class URL>" }) {
  const subject = `Quick next step for ${track}—your free live class`;
  const body = `Hi ${email||"there"},

Thanks for taking the 2‑min quiz! Based on your answers, I recommend joining our upcoming free live class on ${track}. It’s a focused session to help you take the next step and see if the path fits you.

Why now? Your lead score was ${grade}, which means you’re a strong fit—joining early gets you priority for follow‑ups and project resources.

Booking link: ${classUrl}

If you share your availability, I can lock a slot or send a recorded version.

Best,
Scaler Team`;
  return { subject, body };
}

// --- API ---
app.get("/api/health", (_req, res) => res.json({ ok: true }));

app.get("/api/leads", (_req, res) => {
  res.json(readLeads());
});

app.post("/api/leads", (req, res) => {
  const leads = readLeads();
  const id = nanoid();
  const { total, grade } = scoreLead(req.body);
  const row = { id, ...req.body, total, grade, created: new Date().toISOString() };
  leads.push(row);
  writeLeads(leads);
  res.status(201).json(row);
});

app.delete("/api/leads", (_req, res) => {
  writeLeads([]);
  res.json({ cleared: true });
});

app.get("/api/leads/export", (_req, res) => {
  const data = readLeads();
  const headers = ["id","email","status","years","track","urgency","slot","total","grade","created"];
  const csv = stringify(data, { header: true, columns: headers });
  res.setHeader("Content-Type", "text/csv");
  res.setHeader("Content-Disposition", `attachment; filename="leads.csv"`);
  res.send(csv);
});

app.post("/api/score", (req, res) => {
  res.json(scoreLead(req.body||{}));
});

app.post("/api/email/draft", (req, res) => {
  res.json(draftEmail(req.body||{}));
});

// --- Webhook stubs ---
app.post("/webhooks/calendly", (req, res) => { console.log("Calendly webhook:", req.body); res.sendStatus(200); });
app.post("/webhooks/mailchimp", (req, res) => { console.log("Mailchimp webhook:", req.body); res.sendStatus(200); });

export default app;

// For local dev only (not on Vercel)
if (!process.env.VERCEL) {
  const PORT = process.env.PORT || 4000;
  app.listen(PORT, () => {
    console.log(`Local server on http://localhost:${PORT}`);
  });
}
