import { z } from "zod";

export const chatMessageSchema = z.object({
  id: z.string(),
  role: z.enum(["user", "assistant"]),
  parts: z.array(z.object({ type: z.literal("text"), text: z.string() })),
});
export type ChatMessage = z.infer<typeof chatMessageSchema>;
export const chatInputSchema = z.object({ text: z.string().trim().min(1).max(12000) });
export const promptSchema = z.object({
  title: z.string().trim().min(1).max(120),
  content: z.string().trim().min(1).max(50000),
});
