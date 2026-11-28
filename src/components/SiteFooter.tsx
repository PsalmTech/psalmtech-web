import Link from "next/link";
import { CONTACT } from "@/lib/format";
import { Icon, Logo } from "./icons";
import FooterSubscribe from "./FooterSubscribe";
import NewsletterPopup from "./NewsletterPopup";

export default function SiteFooter() {
  return (
    <footer className="bg-navy text-soft">
      <div className="border-b border-[#2a3350]">
        <div className="mx-auto grid max-w-[1200px] gap-10 px-6 py-12 lg:grid-cols-[1fr_1.2fr] lg:items-center">
          <div className="flex flex-col gap-4">
            <Logo dark />
            <p className="max-w-md text-[15px] leading-relaxed">Data analytics, machine learning, cybersecurity research and publication support you can trust.</p>
            <div className="flex gap-3">
              <a href={CONTACT.whatsappLink} aria-label="WhatsApp" className="flex h-11 w-11 items-center justify-center rounded-full border border-[#2a3350] hover:border-cyan hover:text-white"><Icon name="chat" size={19} /></a>
              <a href={CONTACT.linkedin} aria-label="LinkedIn" className="flex h-11 w-11 items-center justify-center rounded-full border border-[#2a3350] font-bold hover:border-cyan hover:text-white">in</a>
              <a href={CONTACT.github} aria-label="GitHub" className="flex h-11 w-11 items-center justify-center rounded-full border border-[#2a3350] hover:border-cyan hover:text-white"><Icon name="code" size={19} /></a>
              <a href={`mailto:${CONTACT.email}`} aria-label="Email" className="flex h-11 w-11 items-center justify-center rounded-full border border-[#2a3350] hover:border-cyan hover:text-white"><Icon name="mail" size={19} /></a>
            </div>
          </div>
          <FooterSubscribe />
        </div>
      </div>

      <div className="mx-auto grid max-w-[1200px] grid-cols-2 gap-8 px-6 py-12 lg:grid-cols-4">
        <div className="flex flex-col gap-2.5 text-[15px]">
          <span className="font-display font-bold text-white">Services</span>
          <Link href="/quote?service=Research%20%26%20Publication" className="hover:text-white">Research &amp; Publication</Link>
          <Link href="/quote?service=Data%20Analytics%20%26%20Power%20BI" className="hover:text-white">Data Analytics &amp; Power BI</Link>
          <Link href="/quote?service=Machine%20Learning%20%26%20Python" className="hover:text-white">Machine Learning &amp; Python</Link>
          <Link href="/quote?service=Cybersecurity%20Research" className="hover:text-white">Cybersecurity Research</Link>
        </div>
        <div className="flex flex-col gap-2.5 text-[15px]">
          <span className="font-display font-bold text-white">Academy</span>
          <Link href="/courses" className="hover:text-white">All trainings</Link>
          <Link href="/login" className="hover:text-white">Student login</Link>
          <Link href="/signup" className="hover:text-white">Create account</Link>
        </div>
        <div className="flex flex-col gap-2.5 text-[15px]">
          <span className="font-display font-bold text-white">Company</span>
          <Link href="/#about" className="hover:text-white">About us</Link>
          <Link href="/#services" className="hover:text-white">What we do</Link>
          <Link href="/quote" className="hover:text-white">Request a quote</Link>
        </div>
        <div className="col-span-2 flex flex-col gap-2.5 text-[15px] lg:col-span-1">
          <span className="font-display font-bold text-white">Contact</span>
          <a href={CONTACT.whatsappLink} className="flex items-center gap-2 hover:text-white"><Icon name="chat" size={16} className="shrink-0 text-cyan" />{CONTACT.whatsapp}</a>
          <a href={`tel:${CONTACT.phone.replace(/\s/g, "")}`} className="flex items-center gap-2 hover:text-white"><Icon name="phone" size={16} className="shrink-0 text-cyan" />{CONTACT.phone}</a>
          <a href={`mailto:${CONTACT.email}`} className="flex items-center gap-2 hover:text-white"><Icon name="mail" size={16} className="shrink-0 text-cyan" />{CONTACT.email}</a>
        </div>
      </div>

      <div className="border-t border-[#2a3350]">
        <div className="mx-auto flex max-w-[1200px] flex-wrap justify-between gap-2 px-6 py-5 pr-24 text-sm">
          <span>© {new Date().getFullYear()} PsalmTech Solutions. All rights reserved.</span>
          <span>Nigeria · Serving clients everywhere</span>
        </div>
      </div>

      <a href={CONTACT.whatsappLink} aria-label="Chat with us on WhatsApp"
        className="fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xl transition hover:scale-105">
        <svg aria-hidden="true" width="30" height="30" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.7.3-.2.3-.9.9-.9 2.2s.9 2.5 1 2.7c.1.2 1.8 2.8 4.4 3.9 1.7.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z" /></svg>
      </a>
      <NewsletterPopup />
    </footer>
  );
}
