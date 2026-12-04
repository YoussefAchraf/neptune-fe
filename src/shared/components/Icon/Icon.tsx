/**
 * LAYER    shared/components
 * ROLE     Semantic icon set (UI-DESIGN 5): features write <Icon name="pollution" />, never raw lucide imports,
 *          so the visual language stays consistent. The map lives in code (not .data.json) to keep
 *          tree-shaking: only the icons listed here reach the bundle.
 * A11Y     Decorative by default (aria-hidden). Pass `label` when the icon stands alone.
 */
import {
  Activity, ArrowLeft, ArrowRight, Calendar, Check, ChevronDown, ChevronLeft, ChevronRight, CircleAlert, CircleCheck,
  Clock, CloudOff, Compass, Contrast, Download, Droplets, Eye, EyeOff, FileDown, Fish, Flag, Inbox, Info, Languages,
  LifeBuoy, List, LocateFixed, Lock, LogOut, Mail, Map as MapIcon, MapPin, Menu, MessageCircle, Minus, Monitor, Moon, Mountain,
  Navigation, PanelLeftClose, PanelLeftOpen, Pencil, Plus, RefreshCw, Sailboat, Search, SendHorizontal, Settings, Shield, Ship,
  Sparkles, Sun, Thermometer, Timer, TriangleAlert, User, Users, Waves, Wind, X, ZoomIn, ZoomOut,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { ReactElement } from 'react';
import styles from './Icon.module.css';

const ICONS = {
  activity: Activity,
  admin: Shield,
  arrowLeft: ArrowLeft,
  arrowRight: ArrowRight,
  assistant: MessageCircle,
  sparkles: Sparkles,
  back: ChevronLeft,
  calendar: Calendar,
  check: Check,
  chevronDown: ChevronDown,
  chevronRight: ChevronRight,
  clock: Clock,
  close: X,
  compass: Compass,
  contrast: Contrast,
  crowd: Users,
  dark: Moon,
  direction: Navigation,
  download: Download,
  duration: Timer,
  edit: Pencil,
  error: CircleAlert,
  export: FileDown,
  fishingBoat: Fish,
  flag: Flag,
  inbox: Inbox,
  info: Info,
  language: Languages,
  leisureBoat: Ship,
  light: Sun,
  list: List,
  locate: LocateFixed,
  lock: Lock,
  logout: LogOut,
  mail: Mail,
  map: MapIcon,
  menu: Menu,
  minus: Minus,
  offline: CloudOff,
  plus: Plus,
  pollution: Droplets,
  products: Sparkles,
  refresh: RefreshCw,
  rock: Mountain,
  sailingBoat: Sailboat,
  search: Search,
  send: SendHorizontal,
  sessions: Waves,
  settings: Settings,
  show: Eye,
  hide: EyeOff,
  spot: MapPin,
  success: CircleCheck,
  support: LifeBuoy,
  system: Monitor,
  temperature: Thermometer,
  user: User,
  warning: TriangleAlert,
  wind: Wind,
  zoomIn: ZoomIn,
  zoomOut: ZoomOut,
  collapse: PanelLeftClose,
  expand: PanelLeftOpen,
} satisfies Record<string, LucideIcon>;

export type IconName = keyof typeof ICONS;

export interface IIconProps {
  name: IconName;
  size?: 'sm' | 'md' | 'lg';
  /** Accessible name when the icon carries meaning on its own. */
  label?: string;
  className?: string;
}

export function Icon({ name, size = 'md', label, className }: IIconProps): ReactElement {
  const Component = ICONS[name];
  return (
    <Component
      className={[styles.icon, styles[size], className].filter(Boolean).join(' ')}
      strokeWidth={1.75}
      aria-hidden={label ? undefined : true}
      aria-label={label}
      role={label ? 'img' : undefined}
      focusable="false"
    />
  );
}
