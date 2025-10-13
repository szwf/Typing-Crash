// Texts
export async function fetchPassage() {
  const r = await fetch("/api/texts?limit=1");
  if (!r.ok) {
    throw new Error("Failed to fetch text");
  }
  const arr = await r.json();
  return arr[0];
}

// Scores
export async function fetchLeaderboard() {
  const r = await fetch("/api/scores");
  if (!r.ok) {
    throw new Error("Failed to load leaderboard");
  }
  return r.json();
}

export async function submitScore({ name, wpm, accuracy, time, passageLen }) {
  const r = await fetch("/api/scores", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, wpm, accuracy, time, passageLen }),
  });
  if (!r.ok) {
    const msg = await r.text();
    throw new Error(msg || "Failed to submit");
  }
  return r.json();
}
