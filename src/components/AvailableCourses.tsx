import Link from "next/link";
import type { SupabaseClient } from "@supabase/supabase-js";
import { requestAccess } from "@/app/courses/[slug]/actions";
import { SectionCard, StatusPill } from "./ui";
import { CONTACT, naira } from "@/lib/format";

type C = { id: string; slug: string; title: string; summary: string | null; cover_url: string | null; price_kobo: number | null };

/** Trainings the student can join from inside the portal, with request-access buttons. */
export default async function AvailableCourses({ supabase, userId, isAdmin = false }: { supabase: SupabaseClient; userId: string; isAdmin?: boolean }) {
  if (isAdmin) return <InstructorCourses supabase={supabase} />;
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

/** What an instructor sees instead: every course, with preview and manage buttons. */
async function InstructorCourses({ supabase }: { supabase: SupabaseClient }) {
  const { data } = await supabase.from("courses").select("id, slug, title, summary, cover_url, published").order("created_at");
  const list = (data as (C & { published: boolean })[] | null) ?? [];
  return (
    <SectionCard title="Your trainings (instructor)" action={<Link href="/admin/courses" className="text-sm font-semibold text-royal">All courses</Link>}>
      <p className="-mt-2 text-sm text-muted">As the instructor you can open every course without requesting access. Preview shows exactly what your students see.</p>
      <div className="grid gap-4 md:grid-cols-2">
        {list.map((c) => (
          <div key={c.id} className="flex flex-col overflow-hidden rounded-2xl border border-line">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={c.cover_url || "/images/powerbi.jpg"} alt="" className="h-36 w-full object-cover" />
            <div className="flex flex-1 flex-col gap-3 p-5">
              <div className="flex items-start justify-between gap-3">
                <span className="font-display text-lg font-bold">{c.title}</span>
                <StatusPill status={c.published ? "active" : "pending"} label={c.published ? "Published" : "Draft"} />
              </div>
              {c.summary && <p className="line-clamp-2 text-sm text-muted">{c.summary}</p>}
              <div className="mt-auto flex flex-wrap gap-2">
                <Link href={`/portal/courses/${c.slug}`} className="btn-primary">Preview as student</Link>
                <Link href={`/admin/courses/${c.id}`} className="btn-outline">Manage lessons</Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </SectionCard>
  );
}
