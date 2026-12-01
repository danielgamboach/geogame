import Link from "next/link";
import { Lock } from "lucide-react";
import type { Dict } from "@/lib/i18n/dict";
import { Button } from "@/components/ui/button";

export function Paywall({ t }: { t: Dict }) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-4 py-20 text-center">
      <Lock className="size-10 text-gold" />
      <p className="text-lg font-bold">{t.locked}</p>
      <Button asChild><Link href="/login">{t.signIn}</Link></Button>
    </div>
  );
}
