import type { Server, Socket } from "socket.io";
import { openai, MODEL } from "./openai";
import { addMessage, getOrCreateConversation, listMessages } from "./store";
import { isHumanActive } from "./agent";

type ClientMsg = {
  conversationId?: string;
  text: string;
};

export function setupSockets(io: Server) {
  io.on("connection", (socket: Socket) => {
    socket.on("join", async (conversationId?: string) => {
      const conv = await getOrCreateConversation(conversationId);
      socket.join(conv.id);
      socket.emit("joined", { conversationId: conv.id, messages: await listMessages(conv.id) });
    });

    socket.on("user_message", async (payload: ClientMsg) => {
      const { conversationId, text } = payload || {};
      if (!conversationId || !text?.trim()) return;

      await addMessage(conversationId, "user", text);

      // If human took over, do not call the model
      if (await isHumanActive(conversationId)) {
        io.to(conversationId).emit("assistant_message", {
          role: "assistant",
          content: "_A human agent is now assisting you._"
        });
        return;
      }

      const messagesForModel = [
        { role: "system", content: process.env.SYSTEM_PROMPT ?? "" },
        ...(await listMessages(conversationId)).map(m => ({ role: m.role as "user"|"assistant", content: m.content }))
      ];

      const stream = await openai.chat.completions.create({
        model: MODEL,
        messages: messagesForModel,
        stream: true
      });

      let full = "";
      io.to(conversationId).emit("assistant_message_start");

      for await (const part of stream) {
        const delta = part.choices?.[0]?.delta?.content || "";
        if (delta) {
          full += delta;
          io.to(conversationId).emit("assistant_message_delta", delta);
        }
      }

      io.to(conversationId).emit("assistant_message_end");
      await addMessage(conversationId, "assistant", full);
    });
  });
}
