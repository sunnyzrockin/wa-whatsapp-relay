const express = require("express");
const fetch = require("node-fetch");

const app = express();
app.use(express.json({ limit: "10mb" }));

const VERIFY_TOKEN = process.env.VERIFY_TOKEN || "arcera-whatsapp-bot";
const MAKE_WEBHOOK_URL = process.env.MAKE_WEBHOOK_URL;

// GET /webhook  → used by Meta to verify the webhook
app.get("/webhook", (req, res) => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (mode === "subscribe" && token === VERIFY_TOKEN) {
    console.log("✅ Webhook verified with Meta");
    res.status(200).send(challenge);
  } else {
    console.log("❌ Webhook verification failed", { mode, token });
    res.sendStatus(403);
  }
});

// POST /webhook → WhatsApp messages → forward to Make.com webhook
app.post("/webhook", async (req, res) => {
  try {
    if (!MAKE_WEBHOOK_URL) {
      console.error("MAKE_WEBHOOK_URL not set");
      return res.sendStatus(500);
    }

    await fetch(MAKE_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(req.body),
    });

    res.sendStatus(200);
  } catch (err) {
    console.error("Error forwarding to Make:", err);
    res.sendStatus(500);
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server listening on port ${PORT}`));
