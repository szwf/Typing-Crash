import { MongoClient } from "mongodb";
import dotenv from "dotenv";

dotenv.config();

const client = new MongoClient(process.env.MONGO_URI);

export async function getDb() {
  if (!client.topology) {
    await client.connect();
  }
  const db = client.db(process.env.MONGO_DB);
  const scores = db.collection("scores");

  await scores.createIndex({ wpm: -1, accuracy: -1 });
  await scores.createIndex({ createdAt: -1 });

  return { db, scores };
}
