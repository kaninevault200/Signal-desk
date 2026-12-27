const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const WEBHOOK_URL = process.env.DISCORD_WEBHOOK_URL;

app.use(express.json({ limit: "8kb" }));
app.use(express.static(path.join(__dirname, "public")));

let lastSubmissionAt = 0;

app.post("/api/submit", async (req, res) => {
  const now = Date.now();
  if (now - lastSubmissionAt < 5000) {
    return res.status(429).json({ error: "Please wait a few seconds and try again." });
  }

  const { demoName, category, message, consent } = req.body || {};

  if (consent !== true) {
    return res.status(400).json({ error: "Please confirm that this is a voluntary demo submission." });
  }

  if (typeof demoName !== "string" || demoName.trim().length < 1 || demoName.length > 24) {
    return res.status(400).json({ error: "Demo name must be 1–24 characters." });
  }

  const allowedCategories = ["Game feedback", "Website feedback", "Other"];
  if (!allowedCategories.includes(category)) {
    return res.status(400).json({ error: "Choose a valid category." });
  }

  if (typeof message !== "string" || message.trim().length < 1 || message.length > 500) {
    return res.status(400).json({ error: "Message must be 1–500 characters." });
  }

  if (!WEBHOOK_URL) {
    return res.status(503).json({ error: "The site owner has not configured notifications yet." });
  }

  // Only the explicitly listed, non-sensitive demo fields are sent.
  const payload = {
    username: "Demo Form Notifier",
    embeds: [{
      title: "New Demo Submission",
      color: 3523035,
      fields: [
        { name: "Demo name", value: demoName.trim(), inline: true },
        { name: "Category", value: category, inline: true },
        { name: "Message", value: message.trim().slice(0, 500) }
      ],
      footer: { text: "Sent with the visitor's consent • Demo form" },
      timestamp: new Date().toISOString()
    }]
  };

  try {
    const response = await fetch(WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      return res.status(502).json({ error: "Discord did not accept the notification. Check the webhook configuration." });
    }

    lastSubmissionAt = now;
    return res.json({ ok: true, message: "Your demo submission was sent." });
  } catch {
    return res.status(502).json({ error: "Could not send the notification right now." });
  }
});

app.get("/health", (_req, res) => res.json({ ok: true }));

app.listen(PORT, () => {
  console.log(`Demo notifier listening on port ${PORT}`);
});
