"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

// Pesanan baru muncul sendiri tanpa reload manual
export default function AutoRefresh({ seconds = 15 }) {
  const router = useRouter();
  useEffect(() => {
    const timer = setInterval(() => {
      if (!document.hidden) router.refresh();
    }, seconds * 1000);
    return () => clearInterval(timer);
  }, [router, seconds]);
  return null;
}
