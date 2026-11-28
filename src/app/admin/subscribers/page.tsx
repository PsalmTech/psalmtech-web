import { requireAdmin } from "@/lib/auth";
import { PageTitle, Empty } from "@/components/PortalShell";
import { SectionCard, StatusPill } from "@/components/ui";
import { fmtDate } from "@/lib/format";
import { deleteSubscriber } from "../actions";
import CopyBox from "../updates/CopyBox";
import ConfirmButton from "@/components/ConfirmButton";

export default async function Subscribers({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  const { supabase } = await requireAdmin();
  let query = supabase.from("subscribers").select("*").order("created_at", { ascending: false }).limit(1000);
  if (q) query = query.or(`name.ilike.%${q.replace(/[%,()]/g, "")}%,email.ilike.%${q.replace(/[%,()]/g, "")}%,phone.ilike.%${q.replace(/[%,()]/g, "")}%`);
  const { data } = await query;
  const rows = data ?? [];
  const phones = rows.filter((r) => r.phone && !r.unsubscribed_at).map((r) => r.phone as string);

  return (
    <>
      <PageTitle title="Subscribers" sub={`${rows.length} people signed up for updates`} action={
        <div className="flex flex-wrap gap-2">
          <a href="/admin/subscribers/export?type=all" className="btn-outline">Download all (CSV)</a>
          <a href="/admin/subscribers/export?type=whatsapp" className="btn-primary">WhatsApp list (CSV)</a>
        </div>} />
      <form className="flex gap-2"><input name="q" defaultValue={q} placeholder="Search name, email or phone" aria-label="Search subscribers" className="input max-w-sm" /><button className="btn-outline">Search</button></form>

      {phones.length > 0 && (
        <SectionCard title="WhatsApp numbers">
          <p className="text-sm text-muted">Save these numbers in your phone, then add them to a WhatsApp Business <b>broadcast list</b>. Only people who have saved your number receive broadcasts, so ask them to save +234 904 520 4520.</p>
          <CopyBox text={phones.join("\n")} label="Copy all numbers" />
        </SectionCard>
      )}

      {rows.length === 0 ? <Empty>No subscribers yet. They&apos;ll appear here as visitors sign up from the pop-up or the footer.</Empty> : (
        <div className="overflow-x-auto rounded-2xl border border-line bg-white">
          <table className="w-full min-w-[720px] text-left">
            <thead><tr className="text-xs tracking-[1px] text-muted">{["NAME", "EMAIL", "WHATSAPP", "FROM", "JOINED", "STATUS", ""].map((h) => <th key={h} className="px-5 py-3.5 font-bold">{h}</th>)}</tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-t border-line text-[15px]">
                  <td className="px-5 py-3 font-semibold">{r.name || "—"}</td>
                  <td className="px-5 py-3">{r.email ? <a className="text-royal" href={`mailto:${r.email}`}>{r.email}</a> : "—"}</td>
                  <td className="px-5 py-3">{r.phone ? <a className="text-royal" href={`https://wa.me/${r.phone.replace(/\D/g, "")}`}>{r.phone}</a> : "—"}</td>
                  <td className="px-5 py-3 capitalize text-muted">{r.source}</td>
                  <td className="px-5 py-3 text-muted">{fmtDate(r.created_at)}</td>
                  <td className="px-5 py-3"><StatusPill status={r.unsubscribed_at ? "closed" : "active"} label={r.unsubscribed_at ? "Unsubscribed" : "Active"} /></td>
                  <td className="px-5 py-3"><form action={deleteSubscriber}><input type="hidden" name="id" value={r.id} /><ConfirmButton message="Remove this subscriber from your list?" className="text-sm font-semibold text-red-700 hover:underline">Remove</ConfirmButton></form></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
