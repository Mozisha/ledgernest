import {
  Archive,
  BookOpen,
  Briefcase,
  Building2,
  Calculator,
  CalendarDays,
  Camera,
  ChartColumn,
  CircleCheck,
  FileText,
  Globe,
  Presentation,
  ReceiptText,
  RefreshCw,
  ArrowLeftRight,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  TrendingUp,
  User,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import type { IconName } from "@/lib/services";

const icons: Record<IconName, LucideIcon> = {
  book: BookOpen,
  calculator: Calculator,
  receipt: ReceiptText,
  chart: ChartColumn,
  check: CircleCheck,
  refresh: RefreshCw,
  camera: Camera,
  document: FileText,
  switch: ArrowLeftRight,
  archive: Archive,
  globe: Globe,
  shield: ShieldCheck,
  trending: TrendingUp,
  cash: Wallet,
  calendar: CalendarDays,
  users: Users,
  user: User,
  building: Building2,
  cart: ShoppingCart,
  sparkles: Sparkles,
  briefcase: Briefcase,
  presentation: Presentation,
};

export function Icon({ name, className = "h-5 w-5" }: { name: IconName; className?: string }) {
  const Component = icons[name];
  return <Component className={className} strokeWidth={1.5} aria-hidden />;
}
