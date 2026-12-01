"use client";

import { useEffect, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { isMuted, setMuted, sfx } from "@/lib/sound";
import { Button } from "@/components/ui/button";

export function SoundToggle({ label }: { label: string }) {
  const [muted, setM] = useState(false);
  useEffect(() => setM(isMuted()), []);
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={label}
      aria-pressed={!muted}
      onClick={() => {
        setMuted(!muted);
        setM(!muted);
        if (muted) sfx.pick();
      }}
    >
      {muted ? <VolumeX /> : <Volume2 />}
    </Button>
  );
}
