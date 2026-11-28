"use client";
import { useState } from "react";

export default function CopyBox({ text, label = "Copy message" }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex flex-col gap-2">
      <textarea readOnly value={text} rows={Math.min(10, text.split("\n").length + 1)} className="input bg-white text-sm text-navy" aria-label="Message to copy" />
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={async () => { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000); }} className="btn-dark">{copied ? "Copied ✓" : label}</button>
        <a href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noreferrer" className="inline-flex items-center rounded-full bg-[#25D366] px-5 py-2.5 text-sm font-bold text-white">Open in WhatsApp</a>
      </div>
    </div>
  );
}
