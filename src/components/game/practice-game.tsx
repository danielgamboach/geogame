"use client";

import { useRouter } from "next/navigation";
import type { ComponentProps } from "react";
import { Game } from "./game";

/** Práctica: al terminar, "Otro top" pide uno nuevo al azar (sin repetir el actual). */
export function PracticeGame(props: Omit<ComponentProps<typeof Game>, "onNext" | "mode">) {
  const router = useRouter();
  return (
    <Game
      key={props.top.slug}
      {...props}
      mode="practice"
      onNext={() => router.push(`/practice?prev=${props.top.slug}&n=${Date.now()}`)}
    />
  );
}
