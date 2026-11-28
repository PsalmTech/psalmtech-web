import Link from "next/link";
import { Icon, Logo } from "./icons";
import { CONTACT } from "@/lib/format";
import { getBanner } from "@/lib/settings";
import MobileNav from "./MobileNav";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/#services", label: "Services" },
  { href: "/courses", label: "Training" },
  { href: "/#about", label: "About" },
  { href: "/quote", label: "Contact" },
];

function SearchBox({ id, className = "" }: { id: string; className?: string }) {
  return (
    <form action="/search" role="search" className={`relative ${className}`}>
      <label htmlFor={id} className="sr-only">Search courses and services</label>
      <input id={id} name="q" type="search" placeholder="Search courses, services…" autoComplete="off"
        className="w-full rounded-full border border-transparent bg-[#f1f3f7] py-3 pl-5 pr-12 text-[15px] font-medium outline-none placeholder:text-[#6b7590] focus:border-cyan focus:bg-white" />
      <button aria-label="Search" className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-navy hover:bg-white">
        <Icon name="search" size={19} />
      </button>
    </form>
  );
}

export default async function SiteHeader() {
  const banner = await getBanner();
  return (
    <header>
      <Link href={banner.link} aria-label={`${banner.text}. ${banner.offer}`} className="block overflow-hidden whitespace-nowrap bg-cyan text-navy">
        <div className="marquee inline-flex py-2.5 font-display text-[13px] font-bold sm:text-sm">
          {[0, 1, 2, 3].map((i) => (
            <span key={i} aria-hidden={i > 0} className="inline-flex items-center gap-6 pr-6 sm:gap-7 sm:pr-7">
              <span className="rounded-full bg-navy px-2.5 py-0.5 text-[11px] tracking-[1.5px] text-white sm:text-xs">NOW ENROLLING</span>
              <span>{banner.text}</span><span aria-hidden>✦</span>
              {banner.offer && <><span>{banner.offer}</span><span aria-hidden>✦</span></>}
              <span>Register now and learn from your own dashboard →</span><span aria-hidden>✦</span>
            </span>
          ))}
        </div>
      </Link>

      <div className="hidden bg-navy text-sm text-soft md:block">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-x-6 gap-y-2 px-6 py-2.5">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
            <a href={CONTACT.whatsappLink} className="flex items-center gap-2 hover:text-white"><Icon name="chat" size={16} className="text-cyan" />{CONTACT.whatsapp}</a>
            <a href={`mailto:${CONTACT.email}`} className="flex items-center gap-2 hover:text-white"><Icon name="mail" size={16} className="text-cyan" />{CONTACT.email}</a>
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <a href={CONTACT.github} className="hover:text-white">GitHub</a>
            <a href={CONTACT.linkedin} className="hover:text-white">LinkedIn</a>
          </div>
        </div>
      </div>

      <div className="relative border-b border-line bg-white">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-x-6 gap-y-3 px-4 py-3.5 sm:px-6 lg:flex-nowrap lg:py-4">
          <Link href="/" aria-label="PsalmTech Solutions home" className="shrink-0"><Logo /></Link>
          <SearchBox id="site-search" className="order-3 w-full lg:order-none lg:mx-auto lg:max-w-[520px] lg:flex-1" />
          <div className="ml-auto flex items-center gap-1 sm:gap-3 lg:ml-0">
            <Link href="/login" className="flex items-center gap-2 rounded-full px-3 py-2.5 text-[15px] font-semibold hover:text-royal">
              <Icon name="user" size={20} /><span className="hidden md:inline">Log in</span>
            </Link>
            <Link href="/quote" className="btn-primary hidden whitespace-nowrap md:inline-flex">Request a Quote</Link>
            <MobileNav links={NAV} />
          </div>
        </div>
        <nav aria-label="Main" className="hidden border-t border-line lg:block">
          <div className="mx-auto flex max-w-[1200px] items-center gap-9 px-6 text-[15px] font-semibold">
            {NAV.map((n) => <Link key={n.href} href={n.href} className="border-b-2 border-transparent py-3 hover:border-cyan hover:text-royal">{n.label}</Link>)}
            <Link href="/courses/data-analytics-power-bi" className="ml-auto flex items-center gap-2 py-3 text-royal">
              <span className="h-2 w-2 rounded-full bg-cyan" />Data Analytics with Power BI →
            </Link>
          </div>
        </nav>
      </div>
    </header>
  );
}
