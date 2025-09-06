import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import { createServer } from "http";
import { Server } from "socket.io";
import { setupSockets } from "./sockets";
import { enforce } from "./rateLimit";
import { setHumanTakeover } from "./store";

const app = express();
app.use(express.json());
app.use(helmet());
app.use(cors({ origin: (process.env.CORS_ORIGIN?.split(",") ?? true) as any }));

// Health check
app.get("/health", (_req, res) => res.json({ ok: true }));

// Toggle human takeover for a conversation
app.post("/agent/takeover", async (req, res) => {
  try {
    await enforce(req.ip || "unknown");
    const { conversationId, active } = req.body || {};
    if (!conversationId) return res.status(400).json({ error: "conversationId required" });
    await setHumanTakeover(conversationId, !!active);
    res.json({ success: true });
  } catch (err: any) {
    res.status(429).json({ error: err?.message || "rate limited" });
  }
});

const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: { origin: (process.env.CORS_ORIGIN?.split(",") ?? true) as any }
});
setupSockets(io);

const port = Number(process.env.PORT || 8787);
httpServer.listen(port, () => {
  console.log(`Server listening on http://localhost:${port}`);
});
