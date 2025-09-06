# Rentboxs Chat Assistant (No-Interakt)

A minimal end-to-end chat assistant you can self-host:
- **Frontend:** Vanilla HTML/CSS/JS + Socket.IO client
- **Backend:** Node.js 20 + TypeScript + Express + Socket.IO + Prisma (SQLite)
- **LLM:** OpenAI API (streaming)

## 0) Prerequisites
- Node.js **v20+**
- npm **v9+**
- An **OpenAI API key**

## 1) Setup
```bash
unzip rentboxs-chat-assistant.zip
cd rentboxs-chat-assistant/server
cp .env.example .env
# Edit .env and put your OpenAI API key
```

## 2) Install deps and migrate DB
```bash
npm i
npm run prisma:dev
```

This creates `server/prisma/dev.db` (SQLite) and generates the Prisma client.

## 3) Run the backend (dev)
```bash
npm run dev
```
Server starts at **http://localhost:8787**.

## 4) Run the frontend
Open a new terminal:
```bash
cd ../web
# Option A: quick local server
python -m http.server 5500
# Option B: VS Code Live Server extension
```
Now open **http://localhost:5500** in your browser.

> If you need CORS changes, edit `CORS_ORIGIN` in `server/.env`.

## 5) Try it
1. Type a message in the chat box and press **Send**.
2. Watch streaming tokens appear from the assistant.
3. Click **Toggle human takeover** to suspend AI replies for that conversation.

## 6) Production tips
- Change database to MySQL on AWS RDS by editing `prisma/schema.prisma` datasource and running migrations.
- Put Nginx/ALB in front; enable HTTPS.
- Add auth (JWT/cookies) for users and a separate agent console.
- Add logging (pino), metrics, and request rate limits.
- Pin your model and set a clear `SYSTEM_PROMPT` in `.env`.

## 7) Project layout
```
rentboxs-chat-assistant/
  server/
    src/
      index.ts
      openai.ts
      sockets.ts
      store.ts
      agent.ts
      rateLimit.ts
    prisma/
      schema.prisma
    .env.example
    package.json
    tsconfig.json
  web/
    index.html
    styles.css
    app.js
  README.md
```

## 8) Switch to MySQL (optional)
1. Update `prisma/schema.prisma`:
   ```prisma
   datasource db {
     provider = "mysql"
     url      = env("DATABASE_URL")
   }
   ```
2. Add `DATABASE_URL` to `.env` (RDS connection string).
3. Run:
   ```bash
   npm run prisma:dev
   ```

## 9) Troubleshooting
- **CORS blocked**: Ensure `CORS_ORIGIN=http://localhost:5500` in `.env`.
- **OpenAI auth error**: Check `OPENAI_API_KEY` value.
- **Prisma client missing**: Run `npm run prisma:dev` after any schema change.
- **Port in use**: Change `PORT` in `.env` or free the port.
- **No streaming**: Ensure your firewall allows WebSocket and you opened the site via http:// (not file://).

## License
MIT (do whatever, no warranty)
