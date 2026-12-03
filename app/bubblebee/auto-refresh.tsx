"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

// A <meta refresh> timer survives client navigation and would pull admins back here from other pages.
export function AutoRefresh({ seconds }: { seconds: number }) {
  const router = useRouter();
  useEffect(() => {
    const id = setInterval(() => router.refresh(), seconds * 1000);
    return () => clearInterval(id);
  }, [router, seconds]);
  return null;
}
