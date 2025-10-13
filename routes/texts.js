// routes/texts.js
import { Router } from "express";

const router = Router();

// Sentence pool — add as many as you like
const SENTENCES = [
  "The quick brown fox jumps over the lazy dog.",
  "Typing is a skill that improves with practice and patience.",
  "JavaScript runs in the browser and powers interactive web apps.",
  "Express and MongoDB make it easy to build full stack projects.",
  "Focus on accuracy first; speed will naturally follow over time.",
  "Consistency beats intensity when building strong habits.",
  "Clear breathing and relaxed posture often lead to better typing rhythm.",
  "Small daily improvements compound into remarkable long term results.",
  "Measure what matters and iterate with purpose and curiosity.",
  "Distractions fade when you bring attention gently back to the task.",
  "errands in the town, and on the sly lent the big girls some novel, that she always carried in the pockets of her apron, and of which the good lady herself swallowed long chapters in the intervals of her work. They were all love, lovers, sweethearts, persecuted ladies fainting in lonely pavilions, postilions killed at every stage, horses ridden to death on every page, sombre forests, heartaches, vows, sobs, tears and kisses, little skiffs by moonlight, nightingales in shady groves, “gentlemen” brave as lions, gentle as lambs, virtuous as no one ever was, always well dressed, and weeping like fountains. For six months, then, Emma, at fifteen years of age, made her hands dirty with books from old lending libraries.",
];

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
