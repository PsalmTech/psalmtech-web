"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Icon } from "./icons";

/** "Log in" for visitors, "My dashboard" for anyone already signed in (keeps public pages fast/static). */
export function useSignedIn() {
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getSession().then(({ data }) => setSignedIn(Boolean(data.session)));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => setSignedIn(Boolean(session)));
    return () => sub.subscription.unsubscribe();
  }, []);
  return signedIn;
}

export default function AccountLink() {
  const signedIn = useSignedIn();
  return (
    <Link href={signedIn ? "/portal" : "/login"} className="flex items-center gap-2 rounded-full px-3 py-2.5 text-[15px] font-semibold hover:text-royal">
      <Icon name={signedIn ? "grid" : "user"} size={20} /><span className="hidden md:inline">{signedIn ? "My dashboard" : "Log in"}</span>
    </Link>
  );
}
