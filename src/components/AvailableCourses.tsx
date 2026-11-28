import Link from "next/link";
import type { SupabaseClient } from "@supabase/supabase-js";
import { requestAccess } from "@/app/courses/[slug]/actions";
import { SectionCard, StatusPill } from "./ui";
import { CONTACT, naira } from "@/lib/format";

type C = { id: string; slug: string; title: string; summary: string | null; cover_url: string | null; price_kobo: number | null };

/** Trainings the student can join from inside the portal, with request-access buttons. */
export default async function AvailableCourses({ supabase, userId }: { supabase: SupabaseClient; userId: string }) {
  const [{ data: courses }, { data: enr }] = await Promise.all([
    supabase.from("courses").select("id, slug, title, summary, cover_url, price_kobo").eq("published", true).order("created_at"),
    supabase.from("enrollments").select("course_id, status").eq("user_id", userId),
  ]);
  const status = new Map((enr ?? []).map((e) => [e.course_id, e.status as string]));
  const list = ((courses as C[] | null) ?? []).filter((c) => status.get(c.id) !== "active");
  if (list.length === 0) return null;

  return (
    <SectionCard title="Join a training">
      <p className="-mt-2 text-sm text-muted">Pay by bank transfer or in person, then request access. We unlock the course as soon as your payment is confirmed, and you get an email.</p>
      <div className="grid gap-4 md:grid-cols-2">
        {list.map((c) => {
          const st = status.get(c.id);
          return (
            <div key={c.id} className="flex flex-col overflow-hidden rounded-2xl border border-line">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={c.cover_url || "/images/powerbi.jpg"} alt="" className="h-36 w-full object-cover" />
              <div className="flex flex-1 flex-col gap-3 p-5">
                <div className="flex items-start justify-between gap-3">
                  <span className="font-display text-lg font-bold">{c.title}</span>
                  {st === "pending" && <StatusPill status="pending" label="Requested" />}
                </div>
                {c.summary && <p className="line-clamp-2 text-sm text-muted">{c.summary}</p>}
                <span className="text-sm font-semibold">{c.price_kobo == null ? "Fee: ask us on WhatsApp" : c.price_kobo === 0 ? "Free" : naira(c.price_kobo)}</span>
                <div className="mt-auto flex flex-wrap gap-2">
                  {st === "pending" ? (
                    <a href={CONTACT.whatsappLink} className="btn-outline">Send proof of payment</a>
                  ) : (
                    <form action={requestAccess}>
                      <input type="hidden" name="slug" value={c.slug} />
                      <input type="hidden" name="back" value="/portal" />
                      <button className="btn-primary">Request access</button>
                    </form>
                  )}
                  <Link href={`/courses/${c.slug}`} className="btn-outline">Course outline</Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </SectionCard>
  );
}
