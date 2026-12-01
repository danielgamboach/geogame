"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { KeyRound, Mail } from "lucide-react";
import { toast } from "sonner";
import type { Dict } from "@/lib/i18n/dict";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type Method = "password" | "magic";

export function LoginForm({ t }: { t: Dict }) {
  const router = useRouter();
  const [method, setMethod] = useState<Method>("password");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  function friendly(message: string) {
    if (/rate limit/i.test(message)) return t.rateLimited;
    if (/invalid login/i.test(message)) return t.invalidLogin;
    return message;
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const supabase = createClient();
    if (method === "password") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      setLoading(false);
      if (error) return toast.error(friendly(error.message));
      const next = new URLSearchParams(location.search).get("next");
      router.push(next?.startsWith("/") && !next.startsWith("//") ? next : "/");
      router.refresh();
      return;
    }
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${location.origin}/auth/callback?next=${encodeURIComponent(new URLSearchParams(location.search).get("next") ?? "/")}` },
    });
    setLoading(false);
    if (error) toast.error(friendly(error.message));
    else setSent(true);
  }

  if (sent) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-xl border border-success/40 bg-success/10 p-6 text-center animate-pop">
        <Mail className="size-8 text-success" />
        <p className="font-semibold">{t.checkEmail}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-1 rounded-lg bg-secondary p-1">
        {(["password", "magic"] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMethod(m)}
            className={cn(
              "flex items-center justify-center gap-2 rounded-md py-2 text-sm font-semibold transition-colors",
              method === m ? "bg-background text-foreground shadow" : "text-muted-foreground"
            )}
          >
            {m === "password" ? <KeyRound className="size-4" /> : <Mail className="size-4" />}
            {m === "password" ? t.withPassword : t.withMagicLink}
          </button>
        ))}
      </div>
      <form onSubmit={onSubmit} className="flex flex-col gap-3">
        <Input type="email" required autoComplete="email" placeholder={t.email} value={email} onChange={(e) => setEmail(e.target.value)} className="h-12" />
        {method === "password" && (
          <Input
            type="password"
            required
            minLength={8}
            autoComplete="current-password"
            placeholder={t.password}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="h-12"
          />
        )}
        <Button size="lg" disabled={loading}>{method === "password" ? t.signIn : t.sendLink}</Button>
      </form>
    </div>
  );
}
