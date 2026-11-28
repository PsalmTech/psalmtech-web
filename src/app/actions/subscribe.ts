"use server";
import { createClient } from "@/lib/supabase/server";

export type SubscribeState = { status: "idle" | "ok" | "exists" | "error"; message: string };

/** Adds a visitor to the updates list (email and/or WhatsApp number). */
export async function subscribe(_prev: SubscribeState, formData: FormData): Promise<SubscribeState> {
  if (formData.get("website")) return { status: "ok", message: "Thanks!" }; // spam trap
  const name = String(formData.get("name") ?? "").trim();
  const contact = String(formData.get("contact") ?? formData.get("email") ?? "").trim();
  const source = String(formData.get("source") ?? "site");
  const isEmail = contact.includes("@");
  if (!contact) return { status: "error", message: "Please enter your email address or WhatsApp number." };

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.rpc("subscribe", {
      p_name: name || null,
      p_email: isEmail ? contact : null,
      p_phone: isEmail ? null : contact,
      p_source: source,
    });
    if (error) throw error;
    if (data === "invalid") return { status: "error", message: isEmail ? "That email address doesn't look right." : "Please enter a full phone number, e.g. 0803 123 4567." };
    if (data === "exists") return { status: "exists", message: "You're already on our list. Thank you!" };
    return { status: "ok", message: "You're in! We'll share new trainings, discounts and announcements with you." };
  } catch {
    return { status: "error", message: "Something went wrong. Please try again in a moment." };
  }
}
