import {
  Activity,
  BrainCircuit,
  ClipboardList,
  SlidersHorizontal,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  href: string;
  labelKey: string;
  icon: LucideIcon;
}

// Architecture 4 couches -> 4 surfaces du poste de conduite.
export const MAIN_NAV: NavItem[] = [
  { href: "/supervision", labelKey: "supervision", icon: Activity },
  { href: "/oracle", labelKey: "oracle", icon: BrainCircuit },
  { href: "/prescriptions", labelKey: "prescriptions", icon: ClipboardList },
  { href: "/simulateur", labelKey: "simulator", icon: SlidersHorizontal },
];
