import { ArrowRight, LayoutGrid, List, ArrowLeft, LogOut, Menu, UserRound, ArrowDown, ArrowUp, ChevronsUpDown, Pencil, Plus, Trash2, CircleCheck, Clock, MapPin, PanelLeftClose, PanelLeftOpen, CircleAlert, Info, LockKeyhole, Mail, ShieldCheck, Building2, ChartNoAxesColumn, DoorOpen, Eye, EyeOff, Globe, LayoutDashboard, LogIn, Search, X } from 'lucide-react'
import { cn } from '../../../lib/cn'

const icons = {
  alert: CircleAlert,
  building: Building2,
  chart: ChartNoAxesColumn,
  check: CircleCheck,
  clock: Clock,
  close: X,
  dashboard: LayoutDashboard,
  door: DoorOpen,
  eye: Eye,
  eyeOff: EyeOff,
  globe: Globe,
  grid: LayoutGrid,
  info: Info,
  left: ArrowLeft,
  list: List,
  location: MapPin,
  lock: LockKeyhole,
  logIn: LogIn,
  logOut: LogOut,
  mail: Mail,
  menu: Menu,
  panelClose: PanelLeftClose,
  panelOpen: PanelLeftOpen,
  pencil: Pencil,
  plus: Plus,
  right: ArrowRight,
  search: Search,
  sort: ChevronsUpDown,
  sortDown: ArrowDown,
  sortUp: ArrowUp,
  trash: Trash2,
  shield: ShieldCheck,
  user: UserRound,
}

export type IconName = keyof typeof icons

interface IconProps {
  name: IconName
  className?: string
}

export function Icon({ name, className }: IconProps) {
  const Glyph = icons[name]
  return <Glyph className={cn('ui-icon', className)} stroke="currentColor" fill="none" aria-hidden="true" focusable="false" />
}
