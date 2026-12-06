import {
  Boxes, Factory, Globe2, Handshake, Hospital, Send, Ship, Stethoscope, Store, Truck,
  Pill, Bug, Sprout, HeartPulse, Citrus, Package, type LucideIcon,
} from "lucide-react";

const map: Record<string, LucideIcon> = {
  ship: Ship, send: Send, stethoscope: Stethoscope, truck: Truck, boxes: Boxes, factory: Factory,
  hospital: Hospital, handshake: Handshake, store: Store, globe: Globe2,
  analgesics: Pill, antibiotics: Bug, antifungal: Sprout, cardiovascular: HeartPulse, multivitamins: Citrus, uncategorized: Package,
};

export function Icon({ name, className }: { name: string; className?: string }) {
  const Cmp = map[name] ?? Package;
  return <Cmp className={className} aria-hidden="true" />;
}
