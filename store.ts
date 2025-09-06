import { PrismaClient } from "@prisma/client";
export const prisma = new PrismaClient();

export async function getOrCreateConversation(conversationId?: string) {
  if (conversationId) {
    const found = await prisma.conversation.findUnique({ where: { id: conversationId } });
    if (found) return found;
  }
  return prisma.conversation.create({ data: {} });
}

export async function addMessage(conversationId: string, role: "user"|"assistant"|"system", content: string) {
  return prisma.message.create({ data: { conversationId, role, content } });
}

export async function listMessages(conversationId: string) {
  return prisma.message.findMany({
    where: { conversationId },
    orderBy: { createdAt: "asc" }
  });
}

export async function setHumanTakeover(conversationId: string, taken: boolean) {
  return prisma.conversation.update({
    where: { id: conversationId },
    data: { isTakenByHuman: taken }
  });
}
