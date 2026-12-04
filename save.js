// Cloud saves for Plot Twist.
// Stores each player's game in Upstash Redis (add it from Vercel → Storage → Upstash for Redis).
// No npm packages needed: talks to Redis over Upstash's REST API.
import crypto from "node:crypto";

const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const MAX_BYTES = 300_000;

async function redis(...command) {
  const r = await fetch(URL_, {
    method: "POST",
    headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify(command),
  });
  const body = await r.json().catch(() => ({}));
  if (!r.ok || body.error) throw new Error(body.error || `Redis error ${r.status}`);
  return body.result;
}

const hashPin = (pin, salt) => crypto.scryptSync(String(pin), salt, 32).toString("hex");

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ error: "Use POST." });
  if (!URL_ || !TOKEN) return res.status(503).json({ error: "Cloud saves aren't set up yet (no database connected)." });

  let body = req.body;
  if (typeof body === "string") { try { body = JSON.parse(body); } catch { body = {}; } }
  const { action, name, pin, data } = body || {};

  if (!/^[a-z0-9_-]{2,20}$/.test(name || "")) return res.status(400).json({ error: "Player name: 2–20 letters, numbers, - or _." });
  if (!/^\d{4,6}$/.test(pin || "")) return res.status(400).json({ error: "PIN must be 4–6 digits." });

  const key = `plottwist:save:${name}`;
  const failKey = `plottwist:fail:${name}`;

  try {
    const fails = Number(await redis("GET", failKey)) || 0;
    if (fails >= 10) return res.status(429).json({ error: "Too many wrong PINs. Try again in 15 minutes." });

    const existingRaw = await redis("GET", key);
    const existing = existingRaw ? JSON.parse(existingRaw) : null;

    if (existing && hashPin(pin, existing.salt) !== existing.pinHash) {
      await redis("INCR", failKey);
      await redis("EXPIRE", failKey, 900);
      return res.status(401).json({ error: existing ? "Wrong PIN for that player name." : "Wrong PIN." });
    }

    if (action === "load") {
      return res.status(200).json({ data: existing ? existing.data : null, savedAt: existing ? existing.savedAt : null });
    }

    if (action === "save") {
      if (!data || typeof data !== "object" || !data.player) return res.status(400).json({ error: "No game to save." });
      const json = JSON.stringify(data);
      if (json.length > MAX_BYTES) return res.status(413).json({ error: "Save is too big." });
      const salt = existing ? existing.salt : crypto.randomBytes(16).toString("hex");
      const record = { salt, pinHash: existing ? existing.pinHash : hashPin(pin, salt), savedAt: Date.now(), data };
      await redis("SET", key, JSON.stringify(record));
      await redis("DEL", failKey);
      return res.status(200).json({ ok: true, savedAt: record.savedAt });
    }

    return res.status(400).json({ error: "Unknown action." });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "Save server hiccup — try again." });
  }
}
