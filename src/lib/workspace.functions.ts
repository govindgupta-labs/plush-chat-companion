import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import { chatMessageSchema, promptSchema } from "./chat-schema";

export const getConversation = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("conversations")
      .select("messages")
      .eq("user_id", context.userId)
      .maybeSingle();
    if (error) throw new Error("Your conversation could not be loaded. Please try again.");
    return z.array(chatMessageSchema).parse(data?.messages ?? []);
  });

export const getPrompts = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("saved_prompts")
      .select("id,title,content,created_at")
      .eq("user_id", context.userId)
      .order("created_at", { ascending: false })
      .order("id")
      .limit(100);
    if (error) throw new Error("Your prompt library could not be loaded.");
    return data ?? [];
  });
export const savePrompt = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => promptSchema.parse(data))
  .handler(async ({ context, data }) => {
    const { error } = await context.supabase
      .from("saved_prompts")
      .insert({ ...data, user_id: context.userId });
    if (error) throw new Error("Your prompt could not be saved. Please try again.");
    return { success: true };
  });
export const editPrompt = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => promptSchema.extend({ id: z.string().uuid() }).parse(data))
  .handler(async ({ context, data }) => {
    const { error } = await context.supabase
      .from("saved_prompts")
      .update({ title: data.title, content: data.content })
      .eq("id", data.id)
      .eq("user_id", context.userId);
    if (error) throw new Error("Your changes could not be saved.");
    return { success: true };
  });
export const removePrompt = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({ id: z.string().uuid() }).parse(data))
  .handler(async ({ context, data }) => {
    const { error } = await context.supabase
      .from("saved_prompts")
      .delete()
      .eq("id", data.id)
      .eq("user_id", context.userId);
    if (error) throw new Error("The prompt could not be deleted.");
    return { success: true };
  });
