"use server";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import { trySendEmail, updateEmailHtml, siteUrl } from "@/lib/email";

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
    if (isEmail) await sendWelcome(contact.toLowerCase(), name);
    return { status: "ok", message: "You're in! We'll share new trainings, discounts and announcements with you." };
  } catch {
    return { status: "error", message: "Something went wrong. Please try again in a moment." };
  }
}

async function sendWelcome(email: string, name: string) {
  try {
    const db = createAdminClient();
    const { data: sub } = await db.from("subscribers").select("unsubscribe_token").eq("email", email).maybeSingle();
    const site = siteUrl();
    const html = updateEmailHtml({
      name: name || null,
      subject: "Welcome to the PsalmTech community",
      body: "Thank you for joining us. You'll be the first to hear about new trainings, discounts and announcements from PsalmTech Solutions.\n\nOur Data Analytics with Power BI training is open now. Tap below to see the course outline and reserve your seat.\n\nQuestions? Just reply to this email or message us on WhatsApp.",
      linkUrl: `${site}/courses/data-analytics-power-bi`,
      linkLabel: "See the Power BI training",
      unsubscribeUrl: sub ? `${site}/unsubscribe?t=${sub.unsubscribe_token}` : null,
      siteUrl: site,
    });
    await trySendEmail({ email, name }, "Welcome to the PsalmTech community", html);
  } catch (e) { console.error("welcome email", e); }
}
