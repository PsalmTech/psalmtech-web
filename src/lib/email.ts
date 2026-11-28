import "server-only";

/** Email sending through Brevo (free plan: 300 emails/day). Needs BREVO_API_KEY and EMAIL_FROM in Vercel. */
export function emailConfigured() {
  return Boolean(process.env.BREVO_API_KEY && process.env.EMAIL_FROM);
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function updateEmailHtml(opts: { name?: string | null; subject: string; body: string; linkUrl?: string | null; linkLabel?: string | null; unsubscribeUrl?: string | null; siteUrl: string }) {
  const paras = esc(opts.body).split(/\n{2,}/).map((p) => `<p style="margin:0 0 16px;line-height:1.65">${p.replace(/\n/g, "<br>")}</p>`).join("");
  const button = opts.linkUrl
    ? `<p style="margin:24px 0"><a href="${esc(opts.linkUrl)}" style="display:inline-block;background:#11a2d7;color:#131a2f;text-decoration:none;font-weight:700;padding:14px 26px;border-radius:999px">${esc(opts.linkLabel || "Learn more")}</a></p>`
    : "";
  return `<!doctype html><html><body style="margin:0;background:#f4f7fb;font-family:Arial,Helvetica,sans-serif;color:#131a2f">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f7fb;padding:24px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:16px;overflow:hidden">
<tr><td style="background:#131a2f;padding:22px 28px"><a href="${esc(opts.siteUrl)}" style="color:#ffffff;text-decoration:none;font-weight:800;letter-spacing:3px;font-size:18px">PSALMTECH</a><div style="color:#9fb0d8;font-size:10px;letter-spacing:6px;margin-top:4px">SOLUTIONS</div></td></tr>
<tr><td style="height:4px;background:#11a2d7"></td></tr>
<tr><td style="padding:30px 28px 10px;font-size:16px">
<h1 style="margin:0 0 18px;font-size:22px;line-height:1.3">${esc(opts.subject)}</h1>
${opts.name ? `<p style="margin:0 0 16px">Hi ${esc(opts.name.split(" ")[0]!)},</p>` : ""}
${paras}${button}
<p style="margin:24px 0 0;line-height:1.6">Samuel Ojeleke<br><span style="color:#4a5575">PsalmTech Solutions · WhatsApp +234 904 520 4520</span></p>
</td></tr>
<tr><td style="padding:22px 28px;border-top:1px solid #e3e8f2;font-size:12px;color:#4a5575;line-height:1.6">${opts.unsubscribeUrl ? `You're receiving this because you signed up for updates from PsalmTech Solutions.<br><a href="${esc(opts.unsubscribeUrl)}" style="color:#2e4493">Unsubscribe</a>` : "PsalmTech Solutions · psalmtechsol.vercel.app"}</td></tr>
</table></td></tr></table></body></html>`;
}

export async function sendEmail(to: { email: string; name?: string | null }, subject: string, html: string) {
  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "api-key": process.env.BREVO_API_KEY!, "Content-Type": "application/json", accept: "application/json" },
    body: JSON.stringify({
      sender: { email: process.env.EMAIL_FROM, name: process.env.EMAIL_FROM_NAME || "PsalmTech Solutions" },
      replyTo: { email: process.env.EMAIL_FROM },
      to: [{ email: to.email, ...(to.name ? { name: to.name } : {}) }],
      subject,
      htmlContent: html,
    }),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Brevo ${res.status}: ${(await res.text()).slice(0, 200)}`);
}

/** Fire-and-forget helper: never lets an email problem break the page. */
export async function trySendEmail(to: { email: string; name?: string | null }, subject: string, html: string) {
  if (!emailConfigured()) return false;
  try { await sendEmail(to, subject, html); return true; } catch (e) { console.error("email failed", e); return false; }
}

export const siteUrl = () => process.env.NEXT_PUBLIC_SITE_URL || "https://psalmtechsol.vercel.app";
