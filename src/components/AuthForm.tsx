"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { subscribe } from "@/app/actions/subscribe";
import { Icon, Logo } from "./icons";
import { CONTACT } from "@/lib/format";

const BENEFITS = [
  "Learn at your pace with lessons, videos and downloadable materials",
  "Submit assignments and get personal feedback from your instructor",
  "Track your progress, grades and results in one dashboard",
  "Chat directly with your instructor whenever you're stuck",
];

type Msg = { ok: boolean; text: string } | null;

const GOOGLE_ON = process.env.NEXT_PUBLIC_GOOGLE_LOGIN === "on";

function friendly(message: string) {
  if (/rate|seconds|many/i.test(message)) return "Please wait a minute before trying again.";
  if (/504|timeout|deadline|fetch|network/i.test(message)) return "We couldn't send the email just now. Please try again in a minute, or message us on WhatsApp.";
  if (/registered|exists/i.test(message)) return "That email already has an account. Log in instead.";
  return message;
}

export default function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") || "";
  const nextQs = next ? `?next=${encodeURIComponent(next)}` : "";
  const supabase = createClient();

  const [method, setMethod] = useState<"code" | "password">(mode === "login" ? "code" : "password");
  const [step, setStep] = useState<"email" | "code">("email");
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<Msg>(params.get("error") ? { ok: false, text: "That sign-in link has expired or was already used. Please request a new code." } : null);
  const [checkEmail, setCheckEmail] = useState(false);
  const [code, setCode] = useState("");

  const callback = () => `${window.location.origin}/auth/callback${nextQs}`;
  const done = () => { router.replace(next || "/portal"); router.refresh(); };

  // ---------- email code (OTP) ----------
  async function sendCode(e?: React.FormEvent) {
    e?.preventDefault();
    const addr = email.trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(addr)) { setMsg({ ok: false, text: "Please enter a valid email address." }); return; }
    setBusy(true); setMsg(null);
    const { error } = await supabase.auth.signInWithOtp({ email: addr, options: { shouldCreateUser: true, emailRedirectTo: callback() } });
    setBusy(false);
    if (error) {
      setMsg({ ok: false, text: friendly(error.message) });
      return;
    }
    setEmail(addr); setCode(""); setStep("code");
    setMsg({ ok: true, text: `We sent a login code to ${addr}. It may take a minute; check spam too.` });
  }

  async function verifyCode(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const token = String(new FormData(e.currentTarget).get("token") || "").replace(/\D/g, "");
    if (token.length < 6) { setMsg({ ok: false, text: "Enter the code from your email." }); return; }
    setBusy(true); setMsg(null);
    const { error } = await supabase.auth.verifyOtp({ email, token, type: "email" });
    setBusy(false);
    if (error) { setMsg({ ok: false, text: "That code is wrong or has expired. Check it, or request a new one." }); return; }
    done();
  }

  // ---------- password ----------
  async function passwordSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true); setMsg(null);
    const f = new FormData(e.currentTarget);
    const addr = String(f.get("email")).trim().toLowerCase();
    const password = String(f.get("password"));
    if (mode === "signup") {
      if (password.length < 8) { setMsg({ ok: false, text: "Password must be at least 8 characters." }); setBusy(false); return; }
      const full_name = String(f.get("full_name")).trim();
      const phone = String(f.get("phone")).trim();
      const { data, error } = await supabase.auth.signUp({
        email: addr, password,
        options: { emailRedirectTo: callback(), data: { full_name, phone, user_type: String(f.get("user_type")) } },
      });
      if (error) { setMsg({ ok: false, text: friendly(error.message) }); setBusy(false); return; }
      if (f.get("updates")) {
        const fd = new FormData(); fd.set("name", full_name); fd.set("contact", addr); fd.set("source", "signup");
        subscribe({ status: "idle", message: "" }, fd).catch(() => {});
      }
      if (!data.session) { setCheckEmail(true); setBusy(false); return; }
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email: addr, password });
      if (error) { setMsg({ ok: false, text: "Incorrect email or password. You can also log in with an email code instead." }); setBusy(false); return; }
    }
    done();
  }

  async function forgot() {
    const addr = (document.getElementById("pw-email") as HTMLInputElement | null)?.value.trim();
    if (!addr) { setMsg({ ok: false, text: "Type your email address first, then click “Forgot password?”." }); return; }
    await supabase.auth.resetPasswordForEmail(addr, { redirectTo: `${window.location.origin}/auth/callback?next=/portal/profile` });
    setMsg({ ok: true, text: "If that email has an account, a reset link is on its way." });
  }

  async function google() {
    setMsg(null);
    const { error } = await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: callback() } });
    if (error) setMsg({ ok: false, text: "Google sign-in isn't available yet. Please use an email code." });
  }

  const Notice = msg && <p role={msg.ok ? "status" : "alert"} className={`rounded-xl p-3 text-sm ${msg.ok ? "bg-ice text-royal" : "bg-red-50 text-red-700"}`}>{msg.text}</p>;

  return (
    <div className="flex min-h-screen flex-col bg-page lg:flex-row">
      <div className="relative flex flex-col gap-8 overflow-hidden bg-royal p-6 text-white sm:p-10 lg:w-[46%] lg:p-12">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/class3.jpg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-[0.14]" />
        <Link href="/" className="relative" aria-label="Back to home"><Logo dark sub="ACADEMY" /></Link>
        <div className="relative flex max-w-[520px] flex-col gap-4 lg:mt-auto lg:gap-5">
          <p className="font-display text-sm font-bold tracking-[3px] text-ice">STUDENT PORTAL</p>
          <h1 className="font-display text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">Learn. Build. <span className="text-cyan">Grow.</span></h1>
          <p className="leading-relaxed text-ice sm:text-[17px]">One account for all your PsalmTech trainings, starting with Data Analytics with Power BI.</p>
          <ul className="hidden flex-col gap-3.5 sm:flex">
            {BENEFITS.map((b) => <li key={b} className="flex items-start gap-3 leading-relaxed"><Icon name="check" size={22} className="mt-0.5 shrink-0 text-cyan" />{b}</li>)}
          </ul>
        </div>
        <a href={CONTACT.whatsappLink} className="relative hidden text-sm text-ice lg:block">Need help? WhatsApp {CONTACT.whatsapp}</a>
      </div>

      <div className="flex flex-1 items-start justify-center px-4 py-8 sm:px-6 sm:py-12 lg:items-center">
        <div className="flex w-full max-w-[460px] flex-col gap-5 rounded-3xl border border-line bg-white p-6 shadow-[0_20px_50px_rgba(19,26,47,0.08)] sm:p-8">
          <div className="grid grid-cols-2 rounded-full bg-ice p-1.5">
            <Link href={`/login${nextQs}`} className={`rounded-full p-3 text-center text-[15px] font-bold ${mode === "login" ? "bg-white shadow-sm" : ""}`}>Log in</Link>
            <Link href={`/signup${nextQs}`} className={`rounded-full p-3 text-center text-[15px] font-bold ${mode === "signup" ? "bg-white shadow-sm" : ""}`}>Create account</Link>
          </div>

          {checkEmail ? (
            <div role="status" className="flex flex-col gap-3 py-4">
              <h2 className="font-display text-2xl font-extrabold">Check your email</h2>
              <p className="text-muted">We sent you a confirmation link. Click it to activate your account and you&apos;ll land in your dashboard.</p>
            </div>
          ) : method === "code" ? (
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <h2 className="font-display text-2xl font-extrabold">{mode === "login" ? "LOGIN / REGISTER" : "Sign up with an email code"}</h2>
                <p className="text-sm text-muted">{step === "email" ? "Enter your email below to receive a one-time code. New here? Your account is created automatically." : "Enter the code we emailed you."}</p>
              </div>
              {Notice}
              {step === "email" ? (
                <form onSubmit={sendCode} className="flex flex-col gap-4">
                  <label className="label">Email address<input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input" placeholder="you@example.com" /></label>
                  <button disabled={busy || !email} className="btn-primary py-4">{busy ? "Sending…" : "Get code"}</button>
                </form>
              ) : (
                <form onSubmit={verifyCode} className="flex flex-col gap-4">
                  <label className="label">Login code
                    <input name="token" type="text" inputMode="numeric" pattern="[0-9]*" autoComplete="one-time-code" data-lpignore="true" data-1p-ignore maxLength={8} required autoFocus
                      value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 8))}
                      className="input text-center font-display text-2xl tracking-[0.5em]" placeholder="••••••" />
                  </label>
                  <button disabled={busy} className="btn-primary py-4">{busy ? "Checking…" : "Verify & continue"}</button>
                  <div className="flex justify-between text-sm">
                    <button type="button" onClick={() => { setStep("email"); setMsg(null); }} className="font-semibold text-muted">← Change email</button>
                    <button type="button" onClick={() => sendCode()} disabled={busy} className="font-semibold text-royal">Resend code</button>
                  </div>
                </form>
              )}
              <button type="button" onClick={() => { setMethod("password"); setMsg(null); }} className="text-sm font-semibold text-royal">
                {mode === "login" ? "Use a password instead" : "Sign up with a password instead"}
              </button>
            </div>
          ) : (
            <form onSubmit={passwordSubmit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <h2 className="font-display text-2xl font-extrabold">{mode === "signup" ? "Create your account" : "Log in with password"}</h2>
                <p className="text-sm text-muted">{mode === "signup" ? "It takes less than a minute." : "Welcome back."}</p>
              </div>
              {Notice}
              {mode === "signup" && <label className="label">Full name<input name="full_name" required autoComplete="name" className="input" placeholder="e.g. Ada Okoro" /></label>}
              <label className="label">Email address<input id="pw-email" name="email" type="email" required autoComplete="email" className="input" placeholder="you@example.com" /></label>
              {mode === "signup" && (
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="label">WhatsApp number<input name="phone" type="tel" autoComplete="tel" className="input" placeholder="+234 …" /></label>
                  <label className="label">I am a
                    <select name="user_type" className="input" defaultValue="student">
                      <option value="student">Student</option><option value="researcher">Researcher</option>
                      <option value="professional">Working professional</option><option value="organisation">School / Organisation</option>
                    </select>
                  </label>
                </div>
              )}
              <label className="label">Password<input name="password" type="password" required autoComplete={mode === "signup" ? "new-password" : "current-password"} className="input" placeholder={mode === "signup" ? "At least 8 characters" : "Your password"} /></label>
              {mode === "login" && <button type="button" onClick={forgot} className="self-end text-sm font-semibold text-royal">Forgot password?</button>}
              {mode === "signup" && (
                <label className="flex items-start gap-2.5 text-sm text-muted"><input type="checkbox" name="updates" defaultChecked className="mt-0.5 h-[18px] w-[18px] shrink-0" />Send me news about new trainings and discounts</label>
              )}
              <button disabled={busy} className="btn-primary py-4">{busy ? "Please wait…" : mode === "signup" ? "Create account" : "Log in"}</button>
              <button type="button" onClick={() => { setMethod("code"); setMsg(null); }} className="text-sm font-semibold text-royal">
                {mode === "login" ? "Log in with an email code instead" : "No password? Sign up with an email code"}
              </button>
            </form>
          )}

          {GOOGLE_ON && <>
          <div className="flex items-center gap-3 text-sm text-muted"><div className="h-px flex-1 bg-line" />or<div className="h-px flex-1 bg-line" /></div>
          <button type="button" onClick={google} className="flex items-center justify-center gap-2.5 rounded-full border-[1.5px] border-[#cfd8ea] p-3.5 font-semibold">
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24"><path d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.3z" fill="#4285F4" /><path d="M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3.1v2.6A10 10 0 0 0 12 22z" fill="#34A853" /><path d="M6.4 14c-.2-.6-.3-1.3-.3-2s.1-1.4.3-2V7.4H3.1a10 10 0 0 0 0 9.2z" fill="#FBBC05" /><path d="M12 5.9c1.5 0 2.8.5 3.8 1.5l2.9-2.9A10 10 0 0 0 3.1 7.4L6.4 10c.8-2.3 3-4.1 5.6-4.1z" fill="#EA4335" /></svg>
            Continue with Google
          </button>
          </>}
          <p className="text-center text-xs text-muted">By continuing you agree to our terms and privacy policy.</p>
        </div>
      </div>
    </div>
  );
}
