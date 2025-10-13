// server.js
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

import textsRouter from "./routes/texts.js";
import scoresRouter from "./routes/scores.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// ---- Security headers (no inline scripts)
app.use((_, res, next) => {
  res.setHeader(
    "Content-Security-Policy",
    "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'"
  );
  next();
});

// ---- Body parser
app.use(express.json());

// ---- Static: serve the entire project root
// This exposes /index.html, /css/*, /js/*, images, etc.
app.use(express.static(__dirname));

// ---- APIs
app.use("/api/texts", textsRouter);
app.use("/api/scores", scoresRouter);

// ---- Health (optional)
app.get("/health", (_req, res) => res.json({ ok: true }));

// ---- Root (just in case)
app.get("/", (_req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.listen(PORT, () => {
  console.log(`✅ http://localhost:${PORT}`);
});
