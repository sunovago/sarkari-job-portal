import {
  Award,
  BookOpen,
  Briefcase,
  Building,
  Building2,
  Clock,
  Cpu,
  GraduationCap,
  Landmark,
  Layers,
  MapPin,
  Shield,
  ShieldAlert,
  Stethoscope,
  Train,
  UserCheck,
  Wrench,
} from "lucide-react";

const ICON_MAP = {
  Award,
  BookOpen,
  Briefcase,
  Building,
  Building2,
  Clock,
  Cpu,
  GraduationCap,
  Landmark,
  Layers,
  MapPin,
  Shield,
  ShieldAlert,
  Stethoscope,
  Train,
  UserCheck,
  Wrench,
} as const;

export function CategoryIcon({
  name,
  className = "h-5 w-5",
}: {
  name: string;
  className?: string;
}) {
  const Icon = ICON_MAP[name as keyof typeof ICON_MAP] ?? Layers;
  return <Icon className={className} aria-hidden="true" />;
}
