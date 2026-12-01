"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { Dict } from "@/lib/i18n/dict";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function ProfileForm({ t, userId, username }: { t: Dict; userId: string; username: string }) {
  const [value, setValue] = useState(username);
  const router = useRouter();
  return (
    <form
      className="flex gap-2"
      onSubmit={async (e) => {
        e.preventDefault();
        const { error } = await createClient().from("profiles").update({ username: value }).eq("id", userId);
        if (error) toast.error(error.code === "23505" ? "Ese nombre ya existe / Username taken" : "3-20: a-z 0-9 _");
        else {
          toast.success("✓");
          router.refresh();
        }
      }}
    >
      <Input placeholder={t.username} value={value} onChange={(e) => setValue(e.target.value)} pattern="[a-zA-Z0-9_]{3,20}" />
      <Button type="submit">{t.save}</Button>
    </form>
  );
}
