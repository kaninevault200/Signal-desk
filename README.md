# Signal Desk — Discord Demo Notifier

A small, consent-based demo form. It sends only the visitor's display name, selected category, and message to a Discord webhook. It does not collect passwords, verification codes, payment details, or visitor IP addresses.

## Run locally

1. Install Node.js 18 or newer.
2. In this folder, run `npm install`.
3. Set the environment variable `DISCORD_WEBHOOK_URL` to your Discord webhook URL.
4. Run `npm start`.
5. Open `http://localhost:3000`.

Keep the webhook URL private. Do not put it in `public/index.html` or share it in screenshots.

## Deploy on Render

1. Create a new **Web Service** and connect the repository containing these files.
2. Set **Build Command** to `npm install`.
3. Set **Start Command** to `npm start`.
4. In the Render service's Environment settings, add:
   - Key: `DISCORD_WEBHOOK_URL`
   - Value: your Discord webhook URL
5. Deploy. Visitors can use the public site URL without creating a Render account.

If the webhook is ever exposed, delete/regenerate it in Discord and update the Render environment variable.

## Included safeguards

- Explicit visitor consent before sending.
- Only three allowlisted, non-sensitive fields are forwarded.
- Input length limits and category validation.
- Basic submission rate limit.
- Webhook URL stays in a server environment variable.
