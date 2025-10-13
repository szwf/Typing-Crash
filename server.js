import express from "express";
import cors from "cors";
import morgan from "morgan";
import dotenv from "dotenv";
import textsRouter from "./routes/texts.js";
import scoresRouter from "./routes/scores.js";
import { getDb } from "./db/mongo.js";

dotenv.config();

const app = express();

app.use((_, res, next) => {
  res.setHeader("Content-Security-Policy", "default-src 'self'; style-src 'self' 'unsafe-inline'");
  next();
});

app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

// Static files
app.use(express.static("public/html"));
app.use("/css", express.static("public/css"));
app.use("/js", express.static("public/js"));

// API routes
app.use("/api/texts", textsRouter);
app.use("/api/scores", scoresRouter);

// Health + debug
app.get("/health", (_req, res) => res.json({ ok: true }));
app.get("/api/debug", async (_req, res) => {
  try {
    const { scores } = await getDb();
    const count = await scores.countDocuments();
    res.json({ scores: count });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Error handler
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: "server_error" });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✓ http://localhost:${PORT}`);
});
