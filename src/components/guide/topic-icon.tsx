import { BookOpen, Car, Footprints, Milestone, Octagon, RectangleHorizontal, Route, Shield, TriangleAlert, Zap } from "lucide-react";

const ICONS = {
  footprints: Footprints,
  milestone: Milestone,
  zap: Zap,
  "triangle-alert": TriangleAlert,
  "rectangle-horizontal": RectangleHorizontal,
  route: Route,
  octagon: Octagon,
  car: Car,
  shield: Shield,
};

export function TopicIcon({ name, className = "size-5" }: { name: string | null; className?: string }) {
  const Icon = (name && ICONS[name as keyof typeof ICONS]) || BookOpen;
  return <Icon className={className} />;
}
