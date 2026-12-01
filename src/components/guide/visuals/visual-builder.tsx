"use client";

import { DEFAULTS, type BollardVisual, type LineStyle, type PedestrianVisual, type Reflector, type RoadVisual, type Visual } from "./types";
import { ClueVisual } from "./visual";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Toggle as UIToggle } from "@/components/ui/toggle";
import { Label } from "@/components/ui/label";

const PANELS: [string, string][] = [["blue", "Azul"], ["blue-dark", "Azul oscuro"], ["blue-bright", "Azul eléctrico"], ["blue-light", "Celeste"]];
const LINE_STYLES: [LineStyle, string][] = [["solid", "Continua"], ["dashed", "Discontinua"], ["double", "Doble"], ["solid-dashed", "Mixta"], ["none", "Sin línea"]];
const REFL_COLORS: [string, string][] = [["white", "Blanco"], ["red", "Rojo"], ["orange", "Naranja"], ["yellow", "Amarillo"]];
const REFL_SHAPES: [Reflector["shape"], string][] = [["rect", "Rectángulo"], ["circle", "Círculo"], ["dots", "Dos puntos"], ["strip", "Franja"]];


/** Editor de recetas visuales con vista previa en vivo. */
export function VisualBuilder({ value, onChange }: { value: Visual | null; onChange: (v: Visual | null) => void }) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border bg-secondary/30 p-3">
      <Chips
        value={value?.type ?? "none"}
        onChange={(t) => onChange(t === "none" ? null : DEFAULTS[t as Visual["type"]])}
        options={[["none", "Sin dibujo"], ["pedestrian", "Señal peatonal"], ["road", "Líneas"], ["bollard", "Bolardo"]]}
      />
      {value && (
        <div className="grid gap-3 sm:grid-cols-[1fr_160px]">
          <div className="flex flex-col gap-3">
            {value.type === "pedestrian" && <PedestrianControls v={value} set={onChange} />}
            {value.type === "road" && <RoadControls v={value} set={onChange} />}
            {value.type === "bollard" && <BollardControls v={value} set={onChange} />}
          </div>
          <div className="grid place-items-center rounded-lg bg-background/60 p-3">
            <ClueVisual v={value} className="h-36 w-auto max-w-full" />
          </div>
        </div>
      )}
    </div>
  );
}

function PedestrianControls({ v, set }: { v: PedestrianVisual; set: (v: Visual) => void }) {
  const u = (p: Partial<PedestrianVisual>) => set({ ...v, ...p });
  const kind = v.crossing.kind;
  const count = "count" in v.crossing ? v.crossing.count : 5;
  return (
    <>
      <Row label="Panel"><Chips value={v.panel} onChange={(panel) => u({ panel })} options={PANELS} /></Row>
      <Row label="Triángulo"><Chips value={v.triangle ?? "white"} onChange={(t) => u({ triangle: t as "white" | "yellow" })} options={[["white", "Blanco"], ["yellow", "Amarillo"]]} /></Row>
      <Row label="Paso">
        <Chips
          value={kind}
          onChange={(k) => u({ crossing: k === "dashed" ? { kind: "dashed" } : { kind: k as "stripes" | "solid", count: k === "solid" ? 1 : count } })}
          options={[["stripes", "Franjas"], ["dashed", "Punteado"], ["solid", "Líneas"]]}
        />
      </Row>
      {kind !== "dashed" && (
        <Row label={kind === "stripes" ? `Franjas: ${count}` : `Líneas: ${count}`}>
          <input type="range" min={1} max={9} value={count} onChange={(e) => u({ crossing: { kind: kind as "stripes" | "solid", count: Number(e.target.value) } })} className="w-full accent-[var(--primary)]" />
        </Row>
      )}
      <Row label="Extras">
        <div className="flex flex-wrap gap-1.5">
          <Toggle on={!!v.hat} onClick={() => u({ hat: !v.hat })}>Sombrero</Toggle>
          <Toggle on={!!v.tall} onClick={() => u({ tall: !v.tall })}>Alargada</Toggle>
          <Toggle on={!!v.baseLine} onClick={() => u({ baseLine: !v.baseLine })}>Línea base</Toggle>
          <Toggle on={!!v.backing} onClick={() => u({ backing: v.backing ? undefined : "yellow" })}>Marco amarillo</Toggle>
        </div>
      </Row>
    </>
  );
}

function RoadControls({ v, set }: { v: RoadVisual; set: (v: Visual) => void }) {
  return (
    <>
      <Row label="Centro: color"><Chips value={v.center.color} onChange={(color) => set({ ...v, center: { ...v.center, color: color as "white" | "yellow" } })} options={[["white", "Blanca"], ["yellow", "Amarilla"]]} /></Row>
      <Row label="Centro: tipo"><Chips value={v.center.style} onChange={(style) => set({ ...v, center: { ...v.center, style: style as LineStyle } })} options={LINE_STYLES} /></Row>
      <Row label="Bordes: color"><Chips value={v.edges.color} onChange={(color) => set({ ...v, edges: { ...v.edges, color: color as "white" | "yellow" } })} options={[["white", "Blanca"], ["yellow", "Amarilla"]]} /></Row>
      <Row label="Bordes: tipo"><Chips value={v.edges.style} onChange={(style) => set({ ...v, edges: { ...v.edges, style: style as LineStyle } })} options={LINE_STYLES} /></Row>
    </>
  );
}

function BollardControls({ v, set }: { v: BollardVisual; set: (v: Visual) => void }) {
  const left = v.left ?? v.right;
  return (
    <>
      <Row label="Remate"><Chips value={v.cap} onChange={(cap) => set({ ...v, cap })} options={[["black", "Negro"], ["red", "Rojo"], ["orange", "Naranja"], ["yellow", "Amarillo"]]} /></Row>
      <Row label="Forma"><Chips value={v.capShape ?? "slant"} onChange={(s) => set({ ...v, capShape: s as BollardVisual["capShape"] })} options={[["slant", "Inclinado"], ["flat", "Recto"], ["band", "Franja"]]} /></Row>
      <Row label="Reflector derecho"><Chips value={v.right.color} onChange={(color) => set({ ...v, right: { ...v.right, color } })} options={REFL_COLORS} /></Row>
      <Row label=""><Chips value={v.right.shape} onChange={(shape) => set({ ...v, right: { ...v.right, shape: shape as Reflector["shape"] } })} options={REFL_SHAPES} /></Row>
      <Row label="Reflector izquierdo"><Chips value={left.color} onChange={(color) => set({ ...v, left: { ...left, color } })} options={REFL_COLORS} /></Row>
      <Row label=""><Chips value={left.shape} onChange={(shape) => set({ ...v, left: { ...left, shape: shape as Reflector["shape"] } })} options={REFL_SHAPES} /></Row>
    </>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      {label && <Label className="text-xs text-muted-foreground">{label}</Label>}
      {children}
    </div>
  );
}

function Chips<T extends string>({ value, onChange, options }: { value: T | string; onChange: (v: T) => void; options: [T, string][] }) {
  return (
    <ToggleGroup
      type="single"
      value={value}
      onValueChange={(v) => v && onChange(v as T)}
      variant="outline"
      size="sm"
      className="flex flex-wrap justify-start gap-1 *:data-[slot=toggle-group-item]:rounded-md! *:data-[slot=toggle-group-item]:border-l!"
    >
      {options.map(([k, l]) => (
        <ToggleGroupItem key={k} value={k} className="h-7 flex-none px-2 text-xs data-[state=on]:bg-primary data-[state=on]:text-primary-foreground">
          {l}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}

function Toggle({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <UIToggle pressed={on} onPressedChange={onClick} variant="outline" size="sm" className="h-7 px-2 text-xs data-[state=on]:bg-primary data-[state=on]:text-primary-foreground">
      {children}
    </UIToggle>
  );
}
