import { prisma } from "./store";

export async function isHumanActive(conversationId: string) {
  const conv = await prisma.conversation.findUnique({ where: { id: conversationId } });
  return !!conv?.isTakenByHuman;
}
