import Link from "next/link";
import { Globe2, Shield, UserRound } from "lucide-react";
import { getDict } from "@/lib/i18n/server";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { LocaleToggle } from "./locale-toggle";
import { SoundToggle } from "./sound-toggle";

export async function Header() {
  const { locale, t } = await getDict();
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const isAdmin = user
    ? (await supabase.from("profiles").select("role").eq("id", user.id).single()).data?.role === "admin"
    : false;
  return (
    <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-4">
      <Link href="/" className="group flex items-center gap-2 text-lg font-black tracking-tight">
        <span className="grid size-9 place-items-center rounded-lg bg-primary text-primary-foreground transition-transform group-hover:rotate-12">
          <Globe2 className="size-5" />
        </span>
        GeoGame
      </Link>
      <div className="flex items-center gap-2">
        <SoundToggle label={t.sound} />
        <LocaleToggle locale={locale} />
        {isAdmin && (
          <Button asChild variant="ghost" size="sm">
            <Link href="/admin"><Shield /> {t.admin}</Link>
          </Button>
        )}
        {user ? (
          <Button asChild variant="secondary" size="sm">
            <Link href="/me"><UserRound /> {t.profile}</Link>
          </Button>
        ) : (
          <Button asChild size="sm">
            <Link href="/login">{t.signIn}</Link>
          </Button>
        )}
      </div>
    </header>
  );
}
