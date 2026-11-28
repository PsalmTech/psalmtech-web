import Link from "next/link";
import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/server";
import { Logo } from "@/components/icons";

export const metadata = { title: "Unsubscribe — PsalmTech Solutions", robots: { index: false } };
const UUID = /^[0-9a-f-]{36}$/i;

async function unsubscribe(f: FormData) {
  "use server";
  const t = String(f.get("t") || "");
  if (UUID.test(t)) await createAdminClient().from("subscribers").update({ unsubscribed_at: new Date().toISOString() }).eq("unsubscribe_token", t);
  redirect("/unsubscribe?done=1");
}

export default async function Unsubscribe({ searchParams }: { searchParams: Promise<{ t?: string; done?: string }> }) {
  const { t = "", done } = await searchParams;
  return (
    <main className="flex min-h-screen items-center justify-center bg-page p-6">
      <div className="card flex w-full max-w-md flex-col items-start gap-4 p-8">
        <Logo />
        {done ? (
          <><h1 className="font-display text-2xl font-extrabold">You&apos;ve been unsubscribed</h1><p className="text-muted">You won&apos;t receive any more update emails from us. Changed your mind? Sign up again anytime at the bottom of our website.</p><Link href="/" className="btn-primary">Back to website</Link></>
        ) : UUID.test(t) ? (
          <><h1 className="font-display text-2xl font-extrabold">Unsubscribe from updates?</h1><p className="text-muted">You&apos;ll stop receiving emails about new trainings, discounts and announcements.</p>
            <form action={unsubscribe} className="flex gap-3"><input type="hidden" name="t" value={t} /><button className="btn-dark">Yes, unsubscribe</button><Link href="/" className="btn-outline">Keep me subscribed</Link></form></>
        ) : (
          <><h1 className="font-display text-2xl font-extrabold">Link not valid</h1><p className="text-muted">Please use the unsubscribe link from the bottom of one of our emails.</p></>
        )}
      </div>
    </main>
  );
}
