"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

export function ViewBeacon() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname || pathname.startsWith("/stats") || pathname.startsWith("/api")) return;
    const body = JSON.stringify({
      path: pathname,
      referrer: document.referrer || "",
    });
    const blob = new Blob([body], { type: "application/json" });
    if (typeof navigator.sendBeacon === "function" && navigator.sendBeacon("/api/collect", blob)) {
      return;
    }
    void fetch("/api/collect", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body,
      keepalive: true,
    });
  }, [pathname]);

  return null;
}
