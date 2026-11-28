import { NextResponse, type NextRequest } from "next/server";
import { getSession } from "@/lib/auth";

const cell = (v: unknown) => {
  const s = v == null ? "" : String(v);
  return /[",\n]/.test(s) || /^[=+\-@]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export async function GET(req: NextRequest) {
  const { supabase, profile } = await getSession();
  if (profile?.role !== "admin") return NextResponse.json({ error: "Not allowed" }, { status: 403 });
  const type = req.nextUrl.searchParams.get("type");
  let q = supabase.from("subscribers").select("name,email,phone,source,created_at,unsubscribed_at").order("created_at");
  if (type === "whatsapp") q = q.not("phone", "is", null).is("unsubscribed_at", null);
  const { data } = await q;
  const rows = data ?? [];
  const csv = type === "whatsapp"
    ? ["Name,Phone", ...rows.map((r) => [r.name, r.phone].map(cell).join(","))].join("\n")
    : ["Name,Email,Phone,Source,Joined,Unsubscribed", ...rows.map((r) => [r.name, r.email, r.phone, r.source, r.created_at, r.unsubscribed_at].map(cell).join(","))].join("\n");
  return new NextResponse("﻿" + csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="psalmtech-${type === "whatsapp" ? "whatsapp" : "subscribers"}-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}
