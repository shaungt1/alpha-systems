import {
  Activity, AudioLines, Bell, BookOpen, Box, Boxes, BrainCircuit, BriefcaseBusiness, Building2, Calculator, Camera,
  CalendarDays, ChartNoAxesCombined, CheckCheck, CircleHelp, CircuitBoard, ClipboardCheck, ClipboardList, Cloud,
  Code2, Coins, Cpu, CreditCard, Database, FileChartColumn, Files, FileText, FlaskConical, Gauge, GitBranch, Globe,
  Handshake, Headset, Layers, LayoutDashboard, LifeBuoy, Lightbulb, ListChecks, LockKeyhole, MapPin, Megaphone,
  MessageSquare, MessagesSquare, Microscope, MinusCircle, Monitor, Network, Package, PanelsTopLeft, Pencil,
  PencilRuler, Plug, RadioTower, Search, Server, ShieldCheck, Smartphone, Sparkles, TrendingUp, UserRound, Users,
  UsersRound, Video, Watch, Wifi, Workflow, Zap, type LucideIcon,
} from "lucide-react"

const icons: Record<string, LucideIcon> = {
  Activity, AudioLines, Bell, BookOpen, Box, Boxes, BrainCircuit, BriefcaseBusiness, Building2, Calculator, Camera,
  CalendarDays, ChartNoAxesCombined, CheckCheck, CircleHelp, CircuitBoard, ClipboardCheck, ClipboardList, Cloud,
  Code2, Coins, Cpu, CreditCard, Database, FileChartColumn, Files, FileText, FlaskConical, Gauge, GitBranch, Globe,
  Handshake, Headset, Layers, LayoutDashboard, LifeBuoy, Lightbulb, ListChecks, LockKeyhole, MapPin, Megaphone,
  MessageSquare, MessagesSquare, Microscope, MinusCircle, Monitor, Network, Package, PanelsTopLeft, Pencil,
  PencilRuler, Plug, RadioTower, Search, Server, ShieldCheck, Smartphone, Sparkles, TrendingUp, UserRound, Users,
  UsersRound, Video, Watch, Wifi, Workflow, Zap,
}

export function BuilderIcon({ name, size = 19 }: { name: string; size?: number }) {
  const Icon = icons[name] ?? Layers
  return <Icon size={size} aria-hidden="true" />
}
