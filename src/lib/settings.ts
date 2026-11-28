import { createClient } from "@/lib/supabase/server";

export type Banner = { text: string; link: string; offer: string };
const FALLBACK: Banner = {
  text: "Data Analytics with Power BI: hands-on training",
  link: "/courses/data-analytics-power-bi",
  offer: "20% off for students & researchers",
};

/** The scrolling announcement banner, editable in Admin → Updates. */
export async function getBanner(): Promise<Banner> {
  try {
    const supabase = await createClient();
    const { data } = await supabase.from("site_settings").select("key,value").in("key", ["banner_text", "banner_link", "banner_offer"]);
    const m = Object.fromEntries((data ?? []).map((r) => [r.key, r.value]));
    return { text: m.banner_text || FALLBACK.text, link: m.banner_link || FALLBACK.link, offer: m.banner_offer ?? FALLBACK.offer };
  } catch {
    return FALLBACK;
  }
}
