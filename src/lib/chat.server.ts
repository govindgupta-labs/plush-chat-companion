import { createClient } from "@supabase/supabase-js";
import { GatewayError, streamResponse } from "@lovable.dev/ai-gateway";
import { authenticateRequest } from "@/integrations/supabase/auth-factory.server";
import { lovable } from "@/integrations/lovable.server";
import type { Database } from "@/integrations/supabase/types";
import { chatInputSchema, chatMessageSchema, type ChatMessage } from "./chat-schema";
import { z } from "zod";

export async function handleChat(request: Request) {
  const session = await lovable.auth.getClientSession({ request });
  const authenticated = session ? await authenticateRequest(request) : null;
  if (!session || !authenticated)
    return Response.json(
      { error: "Sign in to chat with GOVIND and save your conversation." },
      { status: 401 },
    );
  const parsed = chatInputSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return Response.json(
      { error: "Please enter a message of up to 12,000 characters." },
      { status: 400 },
    );
  const supabase = createClient<Database>(
    process.env["SUPABASE_URL"]!,
    process.env["SUPABASE_PUBLISHABLE_KEY"]!,
    {
      accessToken: async () => authenticated.accessToken,
      auth: { persistSession: false, autoRefreshToken: false },
    },
  );
  const { data, error } = await supabase
    .from("conversations")
    .select("messages")
    .eq("user_id", session.user.id)
    .maybeSingle();
  if (error)
    return Response.json(
      { error: "Your saved conversation is unavailable. Please try again." },
      { status: 503 },
    );
  const history = z.array(chatMessageSchema).parse(data?.messages ?? []);
  const messages: ChatMessage[] = [
    ...history,
    { id: crypto.randomUUID(), role: "user", parts: [{ type: "text", text: parsed.data.text }] },
  ];
  const encoder = new TextEncoder();
  const body = new ReadableStream({
    async start(controller) {
      const send = (event: object) =>
        controller.enqueue(encoder.encode(JSON.stringify(event) + "\n"));
      try {
        const stream = await streamResponse({
          model: "openai/gpt-6-astra",
          reasoning: { effort: "low" },
          instructions:
            "You are GOVIND, a friendly, intelligent creative partner in AI Creative Hub, represented by a soft cream plush companion. Help people discover AI tools, write exceptional prompts, create video scripts and storyboards, image prompts, website briefs, marketing content, presentations, documents and job-search strategies. Be warm, concise and practical. Format answers in readable markdown. Ask a clarifying question if needed. You cannot actually render images or videos, search live jobs, access files, or save prompts yourself: honestly explain these boundaries. Users can save your text using Save to library. Never claim to have done an external action. Do not invent live vacancies or verified current prices. Follow the user's language.",
          input: messages.map((message) => ({
            role: message.role,
            content: message.parts.map((part) => part.text).join("\n"),
          })),
        });
        let text = "";
        let completed = false;
        for await (const event of stream) {
          if (event.type === "response.output_text.delta") {
            text += event.delta;
            send({ type: "delta", text: event.delta });
          }
          if (event.type === "response.refusal.delta") {
            text += event.delta;
            send({ type: "delta", text: event.delta });
          }
          if (event.type === "response.completed") completed = true;
        }
        if (!completed)
          throw new Error("The response did not finish. Please try again when you are ready.");
        messages.push({
          id: crypto.randomUUID(),
          role: "assistant",
          parts: [{ type: "text", text }],
        });
        const saved = await supabase
          .from("conversations")
          .upsert({ user_id: session.user.id, messages, updated_at: new Date().toISOString() });
        if (saved.error) {
          send({
            type: "error",
            error: "The reply finished, but could not be saved. Please keep a copy.",
            discard: false,
          });
        } else send({ type: "done", messages });
      } catch (error) {
        console.error(
          "GOVIND request failed",
          error instanceof GatewayError
            ? { code: error.code, ids: error.ids }
            : "Application failure",
        );
        const filtered = error instanceof GatewayError && error.remote?.code === "content_filter";
        const explanation =
          error instanceof GatewayError && error.httpStatus === 402
            ? "AI credits are unavailable. The workspace owner needs to check usage before trying again."
            : filtered
              ? "I can’t help with that request. Please try a different topic."
              : "GOVIND couldn’t complete this reply. Your message is still here; please try again when ready.";
        send({ type: "error", error: explanation, discard: true });
      } finally {
        controller.close();
      }
    },
  });
  return new Response(body, {
    headers: { "Content-Type": "application/x-ndjson", "Cache-Control": "private, no-store" },
  });
}
