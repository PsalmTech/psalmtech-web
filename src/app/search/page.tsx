import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { Icon } from "@/components/icons";
import { getPublishedCourses } from "@/lib/courses";
import { naira } from "@/lib/format";

export const metadata = { title: "Search — PsalmTech Solutions" };

const SERVICES = [
  { title: "Research & Publication", icon: "book", text: "Research design, methodology, datasets, analysis, manuscript writing, journal formatting, thesis and dissertation support.", keys: "thesis dissertation project chapter 4 manuscript journal paper publication methodology literature review research data collection survey spss statistics analysis" },
  { title: "Data Analytics & Power BI", icon: "chart", text: "Power BI dashboards and reports, data cleaning, forecasting, Excel to Power BI, and team training.", keys: "power bi dashboard report excel analytics visualization kpi business intelligence fabric forecasting sql data cleaning" },
  { title: "Machine Learning & Python", icon: "cpu", text: "Feature engineering, model selection, training and evaluation, deep learning and Python coaching.", keys: "machine learning ml ai python deep learning model prediction classification regression neural network tensorflow scikit pandas data science" },
  { title: "Cybersecurity Research", icon: "shield", text: "Intrusion and anomaly detection, network and IoT simulation, security datasets and research design.", keys: "cybersecurity security intrusion detection ids network iot wsn simulation malware anomaly attack dataset" },
];
const PAGES = [
  { href: "/courses", title: "All trainings", text: "Browse PsalmTech Academy courses.", keys: "training course class academy learn enrol register" },
  { href: "/quote", title: "Request a quote", text: "Tell us about your project and get a clear plan and price.", keys: "quote price cost contact hire help project" },
  { href: "/#about", title: "About Samuel Ojeleke", text: "Data scientist, ML researcher and lecturer behind PsalmTech.", keys: "about samuel ojeleke founder lecturer microsoft certified dp-100 dp-600" },
  { href: "/login", title: "Student login", text: "Log in to your PsalmTech Academy dashboard.", keys: "login log in sign in student portal dashboard account" },
];

const match = (q: string, ...fields: (string | null | undefined)[]) => {
  const hay = fields.join(" ").toLowerCase();
  return q.toLowerCase().split(/\s+/).filter(Boolean).every((w) => hay.includes(w));
};

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = ((await searchParams).q ?? "").trim().slice(0, 80);
  const courses = await getPublishedCourses();
  const c = q ? courses.filter((x) => match(q, x.title, x.summary, x.description)) : [];
  const s = q ? SERVICES.filter((x) => match(q, x.title, x.text, x.keys)) : [];
  const p = q ? PAGES.filter((x) => match(q, x.title, x.text, x.keys)) : [];
  const total = c.length + s.length + p.length;

  return (
    <>
      <SiteHeader />
      <main className="bg-page">
        <div className="mx-auto flex max-w-[960px] flex-col gap-8 px-4 py-12 sm:px-6">
          <div className="flex flex-col gap-2">
            <p className="eyebrow">SEARCH</p>
            <h1 className="h2">{q ? <>Results for “{q}”</> : "What are you looking for?"}</h1>
            {q && <p className="text-muted">{total} result{total === 1 ? "" : "s"}</p>}
          </div>
          <form action="/search" role="search" className="flex gap-3">
            <label htmlFor="q2" className="sr-only">Search</label>
            <input id="q2" name="q" defaultValue={q} placeholder="e.g. Power BI, thesis, machine learning" className="input flex-1" />
            <button className="btn-primary">Search</button>
          </form>

          {!q && (
            <div className="flex flex-wrap gap-2">
              {["Power BI", "Thesis", "Machine learning", "Cybersecurity", "Python", "Dataset"].map((t) => (
                <Link key={t} href={`/search?q=${encodeURIComponent(t)}`} className="rounded-full border border-line bg-white px-4 py-2 text-sm font-semibold hover:border-cyan">{t}</Link>
              ))}
            </div>
          )}

          {c.length > 0 && (
            <section className="flex flex-col gap-3">
              <h2 className="font-display text-lg font-bold">Trainings</h2>
              {c.map((x) => (
                <Link key={x.id} href={`/courses/${x.slug}`} className="card flex flex-col gap-4 hover:border-cyan sm:flex-row sm:items-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={x.cover_url || "/images/powerbi.jpg"} alt="" className="h-28 w-full rounded-xl object-cover sm:w-44" />
                  <div className="flex flex-1 flex-col gap-1"><span className="font-display text-lg font-bold">{x.title}</span><span className="text-[15px] text-muted">{x.summary}</span>
                    <span className="text-sm font-semibold text-royal">{x.price_kobo == null ? "Fee announced soon" : x.price_kobo === 0 ? "Free" : naira(x.price_kobo)} · View course →</span></div>
                </Link>
              ))}
            </section>
          )}
          {s.length > 0 && (
            <section className="flex flex-col gap-3">
              <h2 className="font-display text-lg font-bold">Services</h2>
              {s.map((x) => (
                <Link key={x.title} href={`/quote?service=${encodeURIComponent(x.title)}`} className="card flex items-start gap-4 hover:border-cyan">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-ice text-royal"><Icon name={x.icon} size={24} /></span>
                  <span className="flex flex-col gap-1"><span className="font-display text-lg font-bold">{x.title}</span><span className="text-[15px] text-muted">{x.text}</span><span className="text-sm font-semibold text-royal">Get a quote →</span></span>
                </Link>
              ))}
            </section>
          )}
          {p.length > 0 && (
            <section className="flex flex-col gap-3">
              <h2 className="font-display text-lg font-bold">Pages</h2>
              {p.map((x) => <Link key={x.href} href={x.href} className="card flex flex-col gap-1 hover:border-cyan"><span className="font-semibold">{x.title}</span><span className="text-[15px] text-muted">{x.text}</span></Link>)}
            </section>
          )}
          {q && total === 0 && (
            <div className="card flex flex-col items-start gap-3">
              <p className="font-semibold">No matches for “{q}”.</p>
              <p className="text-muted">We probably still help with it. Tell us what you need and we&apos;ll reply within 24 hours.</p>
              <div className="flex flex-wrap gap-3"><Link href="/quote" className="btn-primary">Request a quote</Link><a href="https://wa.me/2349045204520" className="btn-outline">Ask on WhatsApp</a></div>
            </div>
          )}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
