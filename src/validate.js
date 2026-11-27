const MODES = ["car", "bike", "auto", "bus", "metro", "walk"];
const BUDGETS = ["low", "mid", "high"];
const num = (v, min, max, d) => { const n = Number(v); return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : d; };
const str = (v, max) => String(v ?? "").replace(/[\u0000-\u001f]/g, " ").trim().slice(0, max);

function cleanProfile(p = {}) {
  return {
    city: str(p.city, 60) || "unknown city",
    aqi: num(p.aqi, 0, 500, 150),
    kids: !!p.kids, old: !!p.old, resp: !!p.resp, preg: !!p.preg,
    purifier: !!p.purifier, road: !!p.road, fire: !!p.fire,
    mode: MODES.includes(p.mode) ? p.mode : "car",
    km: num(p.km, 0, 100, 0), days: num(p.days, 0, 7, 5),
    budget: BUDGETS.includes(p.budget) ? p.budget : "mid",
    extra: str(p.extra, 300),
  };
}

function cleanMessages(list) {
  if (!Array.isArray(list)) return [];
  return list.slice(-8)
    .filter(m => m && typeof m.content === "string" && m.content.trim())
    .map(m => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: str(m.content, 500) }] }));
}

function parseJson(text) {
  const t = String(text || "").replace(/^```json\s*|^```\s*|```$/gim, "").trim();
  return JSON.parse(t);
}

module.exports = { cleanProfile, cleanMessages, parseJson };
