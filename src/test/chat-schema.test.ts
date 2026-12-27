import { describe, expect, it } from "vitest";
import { chatInputSchema, chatMessageSchema, promptSchema } from "@/lib/chat-schema";

describe("GOVIND conversation and library", () => {
  it("preserves user and assistant text as message parts", () => {
    expect(
      chatMessageSchema.parse({
        id: "one",
        role: "assistant",
        parts: [{ type: "text", text: "Your creative partner" }],
      }).parts,
    ).toEqual([{ type: "text", text: "Your creative partner" }]);
  });
  it("rejects blank messages instead of generating an empty reply", () => {
    expect(chatInputSchema.safeParse({ text: "   " }).success).toBe(false);
  });
  it("requires content and a title for a reusable saved prompt", () => {
    expect(promptSchema.safeParse({ title: "", content: "A product photo prompt" }).success).toBe(
      false,
    );
    expect(
      promptSchema.parse({ title: "Product photo", content: "A product photo prompt" }).title,
    ).toBe("Product photo");
  });
});
