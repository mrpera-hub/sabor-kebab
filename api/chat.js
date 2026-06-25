/*
  Sabor Kebab Pizzería — Chatbot Flam / Gemini Serverless Function
  ═══════════════════════════════════════════════════════════════════
  DEPLOYMENT: Deploy alongside create-payment-intent.js (same platform).

  ENVIRONMENT VARIABLES:
    GEMINI_API_KEY  → your Google AI Studio key
    ALLOWED_ORIGIN  → https://www.saborkebabpizzeria.com

  GOOGLE AI STUDIO:
    1. Visit aistudio.google.com
    2. Create API key
    3. Add as env var GEMINI_API_KEY (never client-side)
*/

const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || "https://www.saborkebabpizzeria.com";
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_URL     = "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent";

const corsHeaders = {
  "Access-Control-Allow-Origin":  ALLOWED_ORIGIN,
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

module.exports = async function handler(req, res) {
  if (req.method === "OPTIONS") {
    return res.status(200).set(corsHeaders).end();
  }
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  Object.entries(corsHeaders).forEach(([k, v]) => res.setHeader(k, v));

  if (!GEMINI_API_KEY) {
    return res.status(503).json({ reply: "El chatbot no está configurado todavía. Llámanos al 935 912 304 🔥" });
  }

  try {
    const { systemPrompt, history = [], message } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({ error: "Mensaje vacío" });
    }

    /* Build Gemini contents array */
    const contents = [];

    /* Inject history (max last 10 turns to keep tokens low) */
    const recentHistory = history.slice(-10);
    recentHistory.forEach(function (turn) {
      contents.push({
        role: turn.role === "assistant" ? "model" : "user",
        parts: [{ text: turn.content }]
      });
    });

    /* Current user message */
    contents.push({ role: "user", parts: [{ text: message }] });

    const body = {
      system_instruction: {
        parts: [{ text: systemPrompt || "Eres Flam, el asistente de Sabor Kebab Pizzería." }]
      },
      contents: contents,
      generationConfig: {
        maxOutputTokens: 256,
        temperature: 0.7,
        topP: 0.9,
      },
      safetySettings: [
        { category: "HARM_CATEGORY_HATE_SPEECH",       threshold: "BLOCK_MEDIUM_AND_ABOVE" },
        { category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",  threshold: "BLOCK_MEDIUM_AND_ABOVE" },
        { category: "HARM_CATEGORY_HARASSMENT",         threshold: "BLOCK_MEDIUM_AND_ABOVE" },
        { category: "HARM_CATEGORY_DANGEROUS_CONTENT",  threshold: "BLOCK_MEDIUM_AND_ABOVE" },
      ]
    };

    const resp = await fetch(GEMINI_URL + "?key=" + GEMINI_API_KEY, {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify(body),
    });

    if (!resp.ok) {
      const errText = await resp.text();
      console.error("[chat] Gemini error:", errText);
      return res.status(502).json({ reply: "No he podido responder ahora. Llámanos al 935 912 304 🔥" });
    }

    const data = await resp.json();
    const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text
      || "Lo siento, no puedo responder en este momento. Llámanos al 935 912 304 🔥";

    return res.status(200).json({ reply: reply.trim() });

  } catch (err) {
    console.error("[chat]", err.message);
    return res.status(500).json({ reply: "Error interno. Escríbenos por WhatsApp al 692 289 646 🔥" });
  }
};
