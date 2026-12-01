import type { Visual } from "./types";
import { PedestrianSign } from "./pedestrian-sign";
import { Bollard } from "./bollard";
import { RoadLines } from "./road-lines";
import { Guardrail } from "./guardrail";

/** Dibuja cualquier receta visual de una pista. */
export function ClueVisual({ v, className }: { v: Visual; className?: string }) {
  switch (v.type) {
    case "pedestrian":
      return <PedestrianSign v={v} className={className} />;
    case "bollard":
      return <Bollard v={v} className={className} />;
    case "guardrail":
      return <Guardrail v={v} className={className} />;
    case "road":
      return <RoadLines v={v} className={className} />;
    default:
      return null;
  }
}
