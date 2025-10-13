import { Router } from "express";
import { getDb } from "../db/mongo.js";

const router = Router();

const clean = (s) => String(s ?? "").trim();

router.get("/", async (_req, res, next) => {
  try {
    const { scores } = await getDb();
    const top = await scores
      .find({})
      .sort({ wpm: -1, accuracy: -1, createdAt: 1 })
      .limit(20)
      .project({ ip: 0 })
      .toArray();
    res.json(top);
  } catch (e) {
    next(e);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const { scores } = await getDb();
    const name = clean(req.body?.name).slice(0, 30) || "Anonymous";
    const wpm = Number(req.body?.wpm);
    const accuracy = Number(req.body?.accuracy);
    const time = Number(req.body?.time); // seconds (e.g., 15/30/60)
    const passageLen = Number(req.body?.passageLen);

    if (![15, 30, 60].includes(time)) {
      return res.status(400).json({ error: "Invalid duration" });
    }
    if (![wpm, accuracy, time, passageLen].every(Number.isFinite)) {
      return res.status(400).json({ error: "Invalid score payload" });
    }

    const doc = { name, wpm, accuracy, time, passageLen, createdAt: new Date() };
    const { insertedId } = await scores.insertOne(doc);
    return res.status(201).json({ ...doc, _id: insertedId });
  } catch (e) {
    next(e);
  }
});

export default router;
