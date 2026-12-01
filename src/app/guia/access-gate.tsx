import Link from "next/link";
import { Clock, Lock, ShieldX } from "lucide-react";
import type { AccessStatus } from "@/lib/guide-server";
import { Button } from "@/components/ui/button";
import { RequestForm } from "./request-form";

/** Pantalla para quien todavía no puede leer la guía. */
export function AccessGate({ access }: { access: AccessStatus }) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-4 py-12 text-center">
      <span className="grid size-16 place-items-center rounded-2xl bg-secondary text-primary">
        {access === "pending" ? <Clock className="size-8" /> : access === "rejected" ? <ShieldX className="size-8" /> : <Lock className="size-8" />}
      </span>
      <h1 className="text-2xl font-black tracking-tight sm:text-3xl">Guía de GeoGuessr</h1>
      {access === "anon" && (
        <>
          <p className="text-muted-foreground">Una guía privada en español: cobertura, conducción, señales, bolardos y más. El acceso es solo por invitación.</p>
          <Button asChild size="lg"><Link href="/login?next=/guia">Inicia sesión para solicitar acceso</Link></Button>
        </>
      )}
      {access === "none" && (
        <>
          <p className="text-muted-foreground">El acceso es solo por invitación. Cuéntame quién eres y lo reviso.</p>
          <RequestForm />
        </>
      )}
      {access === "pending" && <p className="text-muted-foreground">Tu solicitud está en revisión. Te avisaremos cuando se apruebe.</p>}
      {access === "rejected" && <p className="text-muted-foreground">Tu solicitud no fue aprobada.</p>}
    </div>
  );
}
