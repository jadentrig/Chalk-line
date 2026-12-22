"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { COUNTER_ALL_KEY, counterHitUrl, counterKeyForPath } from "@/lib/site";

function remember(key: string): boolean {
  const storageKey = `cl_hit_${key}`;
  try {
    if (sessionStorage.getItem(storageKey) === "1") return true;
    sessionStorage.setItem(storageKey, "1");
  } catch {
    return false;
  }
  return false;
}

export function ViewBeacon() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname) return;
    const host = window.location.hostname;
    if (host === "localhost" || host === "127.0.0.1") return;
    const key = counterKeyForPath(pathname);
    if (!key || key === "stats") return;
    if (remember(key)) return;
    const hit = (counterKey: string) => {
      void fetch(counterHitUrl(counterKey), { method: "GET", mode: "cors", keepalive: true }).catch(() => {});
    };
    hit(key);
    if (key !== COUNTER_ALL_KEY) hit(COUNTER_ALL_KEY);
  }, [pathname]);

  return null;
}
