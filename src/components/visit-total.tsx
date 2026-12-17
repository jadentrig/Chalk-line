"use client";

import { useEffect, useState } from "react";
import { counterGetUrl } from "@/lib/site";

export function VisitTotal() {
  const [value, setValue] = useState<number | null>(null);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    void fetch(counterGetUrl(), { signal: controller.signal })
      .then(async (response) => {
        if (response.status === 404) {
          setMissing(true);
          setValue(0);
          return;
        }
        if (!response.ok) return;
        const body = (await response.json()) as { value?: number };
        if (typeof body.value === "number") setValue(body.value);
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);

  return (
    <p className="visit-total" aria-live="polite">
      {value == null ? "The tally is loading." : missing ? "No visits recorded yet." : `${value.toLocaleString("en-US")} page loads so far.`}
    </p>
  );
}
