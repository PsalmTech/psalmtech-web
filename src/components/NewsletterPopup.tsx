"use client";
import { useActionState, useEffect, useRef, useState } from "react";
import { subscribe, type SubscribeState } from "@/app/actions/subscribe";
import { Icon } from "./icons";

const DONE = "pt_subscribed";
const CLOSED = "pt_popup_closed_at";
const WAIT_MS = 8000;
const SNOOZE_DAYS = 14;

function read(k: string) { try { return localStorage.getItem(k); } catch { return null; } }
function write(k: string, v: string) { try { localStorage.setItem(k, v); } catch { /* private mode */ } }

/** "Join our community" pop-up: appears once after 8 s; never again after signing up, and not for 14 days after closing. */
export default function NewsletterPopup() {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState<SubscribeState, FormData>(subscribe, { status: "idle", message: "" });
  const first = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (read(DONE)) return;
    const closed = Number(read(CLOSED) || 0);
    if (closed && Date.now() - closed < SNOOZE_DAYS * 864e5) return;
    const t = setTimeout(() => setOpen(true), WAIT_MS);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (state.status === "ok" || state.status === "exists") write(DONE, "1");
  }, [state.status]);

  useEffect(() => {
    if (!open) return;
    first.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [open]);

  function close() {
    setOpen(false);
    if (!read(DONE)) write(CLOSED, String(Date.now()));
  }

  if (!open) return null;
  const done = state.status === "ok" || state.status === "exists";

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-navy/60 p-4 backdrop-blur-[2px]" onClick={close}>
      <div role="dialog" aria-modal="true" aria-labelledby="pt-pop-title" onClick={(e) => e.stopPropagation()}
        className="relative grid max-h-[92vh] w-full max-w-[760px] overflow-y-auto rounded-3xl bg-white text-navy shadow-2xl md:grid-cols-[0.9fr_1.1fr]">
        <div className="relative hidden bg-royal md:block">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/class3.jpg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-30" />
          <div className="relative flex h-full flex-col justify-end gap-3 p-7 text-white">
            <span className="w-fit rounded-full bg-cyan px-3 py-1 font-display text-xs font-bold tracking-[1.5px] text-navy">MEMBERS FIRST</span>
            <p className="font-display text-2xl font-extrabold leading-tight">New trainings, discounts &amp; research tips</p>
            <p className="text-sm text-ice">Straight to your inbox. No spam, ever.</p>
          </div>
        </div>
        <div className="flex flex-col gap-5 p-7 sm:p-9">
          <button onClick={close} aria-label="Close" className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full text-navy hover:bg-page">
            <Icon name="x" size={22} />
          </button>
          {done ? (
            <div role="status" className="flex flex-col items-start gap-3 py-6">
              <Icon name="check" size={44} className="text-[#1f9d6b]" />
              <h2 className="font-display text-2xl font-extrabold">Welcome aboard!</h2>
              <p className="text-muted">{state.message}</p>
              <button onClick={() => setOpen(false)} className="btn-primary mt-2">Continue browsing</button>
            </div>
          ) : (
            <>
              <div className="flex flex-col gap-2 pr-8">
                <h2 id="pt-pop-title" className="font-display text-2xl font-extrabold tracking-tight sm:text-[28px]">JOIN OUR COMMUNITY</h2>
                <p className="text-[17px] leading-snug text-muted">Be the first to hear about new trainings, discounts and announcements.</p>
              </div>
              <form action={action} className="flex flex-col gap-4">
                <input type="hidden" name="source" value="popup" />
                <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
                <label className="label">Full name<input ref={first} name="name" autoComplete="name" className="input" placeholder="Enter your full name" /></label>
                <label className="label">Email address<input name="email" type="email" required autoComplete="email" className="input" placeholder="Enter your email address" /></label>
                {state.status === "error" && <p role="alert" className="text-sm text-red-700">{state.message}</p>}
                <button disabled={pending} className="btn-primary py-4 text-[15px]">{pending ? "Signing you up…" : "Sign up"}</button>
                <p className="text-center text-xs text-muted">Unsubscribe anytime with one click.</p>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
