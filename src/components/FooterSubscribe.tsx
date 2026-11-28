"use client";
import { useActionState, useEffect } from "react";
import { subscribe, type SubscribeState } from "@/app/actions/subscribe";

export default function FooterSubscribe() {
  const [state, action, pending] = useActionState<SubscribeState, FormData>(subscribe, { status: "idle", message: "" });
  useEffect(() => {
    if (state.status === "ok" || state.status === "exists") { try { localStorage.setItem("pt_subscribed", "1"); } catch { /* ignore */ } }
  }, [state.status]);
  const done = state.status === "ok" || state.status === "exists";

  return (
    <div className="flex flex-col gap-4">
      <h2 className="font-display text-lg font-bold tracking-wide text-white">SIGN UP FOR DISCOUNTS &amp; UPDATES</h2>
      <p className="text-[15px] text-soft">New trainings, special offers and announcements by email or WhatsApp.</p>
      {done ? (
        <p role="status" className="rounded-xl bg-[#1d2645] p-4 font-semibold text-cyan">{state.message}</p>
      ) : (
        <form action={action} className="flex flex-col gap-3 sm:flex-row">
          <input type="hidden" name="source" value="footer" />
          <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
          <label htmlFor="footer-contact" className="sr-only">Phone number or email address</label>
          <input id="footer-contact" name="contact" required placeholder="Enter your phone number or email address"
            className="min-w-0 flex-1 rounded-xl border border-[#2a3350] bg-[#1d2645] px-4 py-3.5 text-[15px] text-white placeholder:text-[#9fb0d8] outline-none focus:border-cyan" />
          <button disabled={pending} className="btn-primary px-8 py-3.5">{pending ? "…" : "Subscribe"}</button>
        </form>
      )}
      {state.status === "error" && <p role="alert" className="text-sm text-[#ffb4a8]">{state.message}</p>}
    </div>
  );
}
