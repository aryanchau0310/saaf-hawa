const path = require("path");
const express = require("express");
const { GoogleGenAI } = require("@google/genai");
const { cleanProfile, cleanMessages, parseJson } = require("./validate");
const { PLAN_SYSTEM, CHAT_SYSTEM } = require("./prompts");

const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";
const app = express();
app.use(express.json({ limit: "20kb" }));
app.use(express.static(path.join(__dirname, "..", "public")));

let ai = null;
const client = () => (ai ||= new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY }));

// tiny in-memory rate limit: 30 requests/minute per IP
const hits = new Map();
app.use("/api", (req, res, next) => {
  const k = req.ip, now = Date.now();
  const arr = (hits.get(k) || []).filter(t => now - t < 60000);
  if (arr.length >= 30) return res.status(429).json({ error: "Too many requests. Wait a minute." });
  arr.push(now); hits.set(k, arr); next();
});

app.get("/health", (_req, res) => res.json({ status: "ok", model: MODEL, aiConfigured: !!process.env.GEMINI_API_KEY }));

app.post("/api/plan", async (req, res) => {
  try {
    const profile = cleanProfile(req.body && req.body.profile);
    const r = await client().models.generateContent({
      model: MODEL,
      contents: [{ role: "user", parts: [{ text: "Household profile JSON: " + JSON.stringify(profile) }] }],
      config: { systemInstruction: PLAN_SYSTEM, responseMimeType: "application/json", temperature: 0.4 },
    });
    res.json(parseJson(r.text));
  } catch (e) {
    console.error("plan error:", e.message);
    res.status(502).json({ error: "Gemini plan failed" });
  }
});

app.post("/api/chat", async (req, res) => {
  try {
    const profile = cleanProfile(req.body && req.body.profile);
    const contents = cleanMessages(req.body && req.body.messages);
    if (!contents.length || contents[contents.length - 1].role !== "user")
      return res.status(400).json({ error: "Send at least one user message." });
    const r = await client().models.generateContent({
      model: MODEL, contents,
      config: { systemInstruction: CHAT_SYSTEM(profile), temperature: 0.5, maxOutputTokens: 500 },
    });
    res.json({ reply: r.text });
  } catch (e) {
    console.error("chat error:", e.message);
    res.status(502).json({ error: "Gemini chat failed" });
  }
});

const port = process.env.PORT || 8080;
if (require.main === module) app.listen(port, () => console.log("Saaf Hawa on :" + port));
module.exports = app;
