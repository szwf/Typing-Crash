// routes/texts.js
import { Router } from "express";

const router = Router();

<Use database instead of hardcoded sentences>

/**
 * Build a long passage that will not run out before the timer ends.
 */
function buildLongPassage({ duration = 60, targetWpm = 120, minChars = 1500 } = {}) {
  // Estimate characters needed: WPM * 5 chars/word * minutes
  const estimatedChars = Math.ceil((targetWpm * 5 * duration) / 60);
  // Add a safety buffer so we never run out
  const targetChars = Math.max(minChars, estimatedChars + 400);

  const parts = [];
  let total = 0;

  // Keep concatenating random sentences until we exceed target
  while (total < targetChars) {
    const s = SENTENCES[Math.floor(Math.random() * SENTENCES.length)];
    parts.push(s);
    total += s.length + 1;
  }

  return parts.join(" ").trim();
}

/**
 * GET /api/texts
 * Query params (all optional):
 *  - limit: number of passages to return (default 1)
 *  - duration: seconds (15, 30, 60...) — used to size the passage
 *  - targetWpm: expected max WPM (default 120)
 *  - minChars: absolute minimum chars for the passage (fallback 1500)
 */
router.get("/", (req, res) => {
  const limit = Math.min(parseInt(req.query.limit || "1", 10), 10);

  const duration = Number(req.query.duration) || undefined;
  const targetWpm = Number(req.query.targetWpm) || undefined;
  const minChars = Number(req.query.minChars) || undefined;

  const cfg = { duration, targetWpm, minChars };

  const passages = Array.from({ length: limit }, () => buildLongPassage(cfg));
  res.json(passages);
});

export default router;
