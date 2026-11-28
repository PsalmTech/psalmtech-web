import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { PageTitle } from "@/components/PortalShell";
import { SectionCard, Stat } from "@/components/ui";
import { fmtDate } from "@/lib/format";
import { emailConfigured } from "@/lib/email";
import { getBanner } from "@/lib/settings";
import { sendUpdate, saveBanner } from "../actions";
import CopyBox from "./CopyBox";

export default async function Updates({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const { supabase } = await requireAdmin();
  const [{ count: total }, { count: emails }, { count: phones }, { data: history }, { data: courses }, banner] = await Promise.all([
    supabase.from("subscribers").select("id", { count: "exact", head: true }).is("unsubscribed_at", null),
    supabase.from("subscribers").select("id", { count: "exact", head: true }).is("unsubscribed_at", null).not("email", "is", null),
    supabase.from("subscribers").select("id", { count: "exact", head: true }).is("unsubscribed_at", null).not("phone", "is", null),
    supabase.from("broadcasts").select("*").order("created_at", { ascending: false }).limit(20),
    supabase.from("courses").select("id,title").order("title"),
    getBanner(),
  ]);
  const last = sp.b ? (history ?? []).find((h) => h.id === sp.b) : null;
  const waText = last ? `*${last.subject}*\n\n${last.body}${last.link_url ? `\n\n${last.link_url}` : ""}\n\n— PsalmTech Solutions` : "";
  const ready = emailConfigured();

  return (
    <>
      <PageTitle title="Send updates" sub="Announce new trainings, discounts and news to everyone who signed up." action={<Link href="/admin/subscribers" className="btn-outline">View subscribers</Link>} />
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat icon="users" label="Active subscribers" value={total ?? 0} color="bg-royal" />
        <Stat icon="mail" label="Reachable by email" value={emails ?? 0} color="bg-cyan" />
        <Stat icon="chat" label="Reachable on WhatsApp" value={phones ?? 0} color="bg-[#1f9d6b]" />
      </div>

      {sp.err === "missing" && <p role="alert" className="rounded-xl bg-red-50 p-4 text-red-700">Please add a subject and a message.</p>}
      {sp.err === "email" && <p role="alert" className="rounded-xl bg-red-50 p-4 text-red-700">Email sending isn&apos;t switched on yet. Add BREVO_API_KEY and EMAIL_FROM in Vercel (see SETUP.md), or untick “Email subscribers” to post without emailing.</p>}
      {sp.sent !== undefined && (
        <div role="status" className="flex flex-col gap-3 rounded-2xl bg-[#dff5ea] p-5 text-[#14724d]">
          <p className="font-bold">Update saved. {Number(sp.sent) > 0 ? `Emailed ${sp.sent} subscriber${sp.sent === "1" ? "" : "s"}.` : "No emails were sent."}{Number(sp.failed) > 0 && ` ${sp.failed} failed (check your Brevo account).`}</p>
          {last && <><p className="text-sm text-navy">Now share it on WhatsApp: copy this message, then paste it into your WhatsApp broadcast list or status.</p><CopyBox text={waText} /></>}
        </div>
      )}

      <div className="flex flex-wrap items-start gap-6">
        <SectionCard title="New announcement or discount" className="min-w-0 flex-[2_1_520px]">
          {!ready && <p className="rounded-xl bg-[#fdecd9] p-3 text-sm text-[#8a4a06]">Emails are not connected yet. You can still save the update and copy it for WhatsApp. Connect Brevo to email subscribers automatically.</p>}
          <form action={sendUpdate} className="flex flex-col gap-4">
            <label className="label">Subject / headline<input name="subject" required maxLength={150} className="input" placeholder="e.g. 20% off Power BI training: enrol before 15 December" /></label>
            <label className="label">Message<textarea name="body" required rows={7} className="input" placeholder={"Write it the way you'd say it.\n\nLeave a blank line between paragraphs."} /></label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="label">Button text (optional)<input name="link_label" className="input" placeholder="Register now" /></label>
              <label className="label">Button link (optional)<input name="link_url" type="url" className="input" placeholder="https://psalmtechsol.vercel.app/courses" /></label>
            </div>
            <label className="label">Also post to enrolled students of (optional)
              <select name="course_id" className="input" defaultValue=""><option value="">Don&apos;t post to a course</option>{(courses ?? []).map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}</select>
            </label>
            <label className="flex items-center gap-3 font-semibold"><input type="checkbox" name="send_email" defaultChecked={ready} className="h-5 w-5" />Email all subscribers now ({emails ?? 0})</label>
            <button className="btn-primary self-start px-8 py-4">Send update</button>
            <p className="text-xs text-muted">Free email plan: up to 300 emails per day. Every email includes an unsubscribe link.</p>
          </form>
        </SectionCard>

        <div className="flex min-w-0 flex-[1_1_320px] flex-col gap-6">
          <SectionCard title="Scrolling banner (top of website)">
            {sp.banner && <p role="status" className="rounded-xl bg-[#dff5ea] p-3 text-sm text-[#14724d]">Banner updated on the website.</p>}
            <form action={saveBanner} className="flex flex-col gap-3">
              <label className="label">Main message<input name="banner_text" required defaultValue={banner.text} maxLength={140} className="input" /></label>
              <label className="label">Offer (optional)<input name="banner_offer" defaultValue={banner.offer} maxLength={100} className="input" /></label>
              <label className="label">Links to<input name="banner_link" defaultValue={banner.link} className="input" /></label>
              <button className="btn-dark self-start">Save banner</button>
            </form>
          </SectionCard>
          <SectionCard title="Past updates">
            {(history ?? []).length === 0 ? <p className="text-muted">Nothing sent yet.</p> : (history ?? []).map((h) => (
              <Link key={h.id} href={`/admin/updates?b=${h.id}&sent=${h.email_count}`} className="flex flex-col gap-0.5 border-t border-line pt-3 first:border-0 first:pt-0">
                <span className="font-semibold">{h.subject}</span>
                <span className="text-xs text-muted">{fmtDate(h.created_at, true)} · {h.email_count} emailed · copy for WhatsApp →</span>
              </Link>
            ))}
          </SectionCard>
        </div>
      </div>
    </>
  );
}
