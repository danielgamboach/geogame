import Link from "next/link";
import { BookOpen, Globe2, LogIn, Shield, UserRound } from "lucide-react";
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
    <header className="sticky top-0 z-40 flex h-14 w-full items-center justify-between gap-2 border-b bg-background/80 px-4 backdrop-blur-md md:px-6">
      <Link href="/" className="group flex items-center gap-2 text-lg font-black tracking-tight">
        <span className="grid size-8 sm:size-9 place-items-center rounded-lg bg-primary text-primary-foreground transition-transform group-hover:rotate-12">
          <Globe2 className="size-5" />
        </span>
        <span className="hidden min-[360px]:inline">GeoGame</span>
      </Link>
      <div className="flex items-center gap-1 sm:gap-2">
        <SoundToggle label={t.sound} />
        <LocaleToggle locale={locale} />
        <Button asChild variant="ghost" size="sm">
          <Link href="/guia" aria-label="Guía"><BookOpen /> <span className="hidden sm:inline">Guía</span></Link>
        </Button>
        {isAdmin && (
          <Button asChild variant="ghost" size="sm">
            <Link href="/admin" aria-label={t.admin}><Shield /> <span className="hidden sm:inline">{t.admin}</span></Link>
          </Button>
        )}
        {user ? (
          <Button asChild variant="secondary" size="sm">
            <Link href="/me" aria-label={t.profile}><UserRound /> <span className="hidden sm:inline">{t.profile}</span></Link>
          </Button>
        ) : (
          <Button asChild size="sm">
            <Link href="/login" aria-label={t.signIn}><LogIn className="sm:hidden" /><span className="hidden sm:inline">{t.signIn}</span></Link>
          </Button>
        )}
      </div>
    </header>
  );
}
