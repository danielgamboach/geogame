"use client";

import { useState } from "react";
import { Mail } from "lucide-react";
import { toast } from "sonner";
import type { Dict } from "@/lib/i18n/dict";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function LoginForm({ t }: { t: Dict }) {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const { error } = await createClient().auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${location.origin}/auth/callback` },
    });
    setLoading(false);
    if (error) toast.error(error.message);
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
    <form onSubmit={onSubmit} className="flex flex-col gap-3">
      <Input type="email" required placeholder={t.email} value={email} onChange={(e) => setEmail(e.target.value)} className="h-12" />
      <Button size="lg" disabled={loading}>{t.sendLink}</Button>
    </form>
  );
}
