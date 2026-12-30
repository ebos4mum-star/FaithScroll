import React from 'react';
import { colors } from '../theme';
import Bell from 'lucide-react-native/icons/bell';
import BookOpen from 'lucide-react-native/icons/book-open';
import Bookmark from 'lucide-react-native/icons/bookmark';
import Check from 'lucide-react-native/icons/check';
import ChevronLeft from 'lucide-react-native/icons/chevron-left';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import CircleHelp from 'lucide-react-native/icons/circle-help';
import Compass from 'lucide-react-native/icons/compass';
import Download from 'lucide-react-native/icons/download';
import ExternalLink from 'lucide-react-native/icons/external-link';
import GraduationCap from 'lucide-react-native/icons/graduation-cap';
import Globe from 'lucide-react-native/icons/globe';
import HandHeart from 'lucide-react-native/icons/hand-heart';
import HandHelping from 'lucide-react-native/icons/hand-helping';
import Heart from 'lucide-react-native/icons/heart';
import History from 'lucide-react-native/icons/history';
import House from 'lucide-react-native/icons/house';
import Landmark from 'lucide-react-native/icons/landmark';
import Ellipsis from 'lucide-react-native/icons/ellipsis';
import MapPin from 'lucide-react-native/icons/map-pin';
import MessageCircle from 'lucide-react-native/icons/message-circle';
import Moon from 'lucide-react-native/icons/moon';
import NotebookPen from 'lucide-react-native/icons/notebook-pen';
import PenLine from 'lucide-react-native/icons/pen-line';
import Pencil from 'lucide-react-native/icons/pencil';
import Play from 'lucide-react-native/icons/play';
import Plus from 'lucide-react-native/icons/plus';
import Search from 'lucide-react-native/icons/search';
import Settings from 'lucide-react-native/icons/settings';
import Share2 from 'lucide-react-native/icons/share-2';
import Sparkles from 'lucide-react-native/icons/sparkles';
import Sun from 'lucide-react-native/icons/sun';
import Sunrise from 'lucide-react-native/icons/sunrise';
import Trash2 from 'lucide-react-native/icons/trash-2';
import User from 'lucide-react-native/icons/user';
import Volume2 from 'lucide-react-native/icons/volume-2';
import VolumeX from 'lucide-react-native/icons/volume-x';
import X from 'lucide-react-native/icons/x';
import Shield from 'lucide-react-native/icons/shield';
import Wind from 'lucide-react-native/icons/wind';
import Users from 'lucide-react-native/icons/users';
import UsersRound from 'lucide-react-native/icons/users-round';
import CloudRain from 'lucide-react-native/icons/cloud-rain';
import CloudLightning from 'lucide-react-native/icons/cloud-lightning';
import HeartCrack from 'lucide-react-native/icons/heart-crack';
import DoorClosed from 'lucide-react-native/icons/door-closed';
import CloudDrizzle from 'lucide-react-native/icons/cloud-drizzle';
import Leaf from 'lucide-react-native/icons/leaf';
import Footprints from 'lucide-react-native/icons/footprints';
import Hourglass from 'lucide-react-native/icons/hourglass';
import Lightbulb from 'lucide-react-native/icons/lightbulb';
import Target from 'lucide-react-native/icons/target';
import Star from 'lucide-react-native/icons/star';
import RouteIcon from 'lucide-react-native/icons/route';
import Infinity_ from 'lucide-react-native/icons/infinity';
import Handshake from 'lucide-react-native/icons/handshake';
import HeartHandshake from 'lucide-react-native/icons/heart-handshake';
import Sprout from 'lucide-react-native/icons/sprout';
import Scale from 'lucide-react-native/icons/scale';
import Anchor from 'lucide-react-native/icons/anchor';
import RefreshCw from 'lucide-react-native/icons/refresh-cw';
import Droplet from 'lucide-react-native/icons/droplet';
import Briefcase from 'lucide-react-native/icons/briefcase';
import Coins from 'lucide-react-native/icons/coins';
import Signpost from 'lucide-react-native/icons/signpost';
import AlertCircle from 'lucide-react-native/icons/alert-circle';
import Feather from 'lucide-react-native/icons/feather';
import CloudSun from 'lucide-react-native/icons/cloud-sun';
import Umbrella from 'lucide-react-native/icons/umbrella';
import Mountain from 'lucide-react-native/icons/mountain';
import Link2 from 'lucide-react-native/icons/link-2';
import Maximize2 from 'lucide-react-native/icons/maximize-2';
import StampIcon from 'lucide-react-native/icons/stamp';
import Award from 'lucide-react-native/icons/award';
import LibraryIcon from 'lucide-react-native/icons/library';
import Mail from 'lucide-react-native/icons/mail';
import MailOpen from 'lucide-react-native/icons/mail-open';
import Highlighter from 'lucide-react-native/icons/highlighter';
import Gem from 'lucide-react-native/icons/gem';
import Crown from 'lucide-react-native/icons/crown';
import SunMoon from 'lucide-react-native/icons/sun-moon';

const MAP = {
  home: House,
  discover: Compass,
  prayer: HandHeart,
  daily: Sunrise,
  profile: User,
  like: Heart,
  comment: MessageCircle,
  save: Bookmark,
  share: Share2,
  note: PenLine,
  heritage: Landmark,
  scripture: BookOpen,
  soundOn: Volume2,
  soundOff: VolumeX,
  back: ChevronLeft,
  next: ChevronRight,
  notes: NotebookPen,
  history: History,
  settings: Settings,
  check: Check,
  search: Search,
  play: Play,
  sparkle: Sparkles,
  trash: Trash2,
  bell: Bell,
  external: ExternalLink,
  export: Download,
  edit: Pencil,
  close: X,
  plus: Plus,
  pin: MapPin,
  more: Ellipsis,
  help: CircleHelp,
  pray: HandHelping,
  reflect: PenLine,
  watch: Play,
  teaching: GraduationCap,
  sun: Sun,
  moon: Moon,
  // For Your Heart — topic illustrations (one consistent line-icon family, no separate asset pipeline)
  shield: Shield,
  wind: Wind,
  users: Users,
  usersRound: UsersRound,
  cloudRain: CloudRain,
  cloudLightning: CloudLightning,
  heartCrack: HeartCrack,
  doorClosed: DoorClosed,
  cloudDrizzle: CloudDrizzle,
  leaf: Leaf,
  footprints: Footprints,
  hourglass: Hourglass,
  lightbulb: Lightbulb,
  target: Target,
  star: Star,
  route: RouteIcon,
  infinity: Infinity_,
  handshake: Handshake,
  heartHandshake: HeartHandshake,
  sprout: Sprout,
  scale: Scale,
  anchor: Anchor,
  refresh: RefreshCw,
  droplet: Droplet,
  briefcase: Briefcase,
  coins: Coins,
  signpost: Signpost,
  alert: AlertCircle,
  feather: Feather,
  cloudSun: CloudSun,
  umbrella: Umbrella,
  mountain: Mountain,
  link2: Link2,
  globe: Globe,
  expand: Maximize2,
  stamp: StampIcon,
  award: Award,
  library: LibraryIcon,
  mail: Mail,
  mailOpen: MailOpen,
  highlight: Highlighter,
  gem: Gem,
  crown: Crown,
  sunMoon: SunMoon,
} as const;
export type IconName = keyof typeof MAP;

/** One consistent line-icon family (Lucide, 1.75px stroke). Decorative by default; pair with a labelled parent. */
export function Icon({ name, size = 22, color, filled = false, strokeWidth = 1.75 }: { name: IconName; size?: number; color?: string; filled?: boolean; strokeWidth?: number }) {
  const C = MAP[name];
  const c = color ?? colors.text;
  return <C size={size} color={c} strokeWidth={strokeWidth} fill={filled ? c : 'none'} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" />;
}
