"use client";

import { useRouter } from "next/navigation";
import type { Locale } from "@/data/types";
import { Button } from "@/components/ui/button";

export function LocaleToggle({ locale }: { locale: Locale }) {
  const router = useRouter();
  const next = locale === "es" ? "en" : "es";
  return (
    <Button
      variant="ghost"
      size="sm"
      className="font-mono uppercase"
      onClick={() => {
        document.cookie = `locale=${next}; path=/; max-age=31536000; samesite=lax`;
        router.refresh();
      }}
    >
      {next}
    </Button>
  );
}
