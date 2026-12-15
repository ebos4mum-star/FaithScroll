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
} as const;
export type IconName = keyof typeof MAP;

/** One consistent line-icon family (Lucide, 1.75px stroke). Decorative by default; pair with a labelled parent. */
export function Icon({ name, size = 22, color, filled = false, strokeWidth = 1.75 }: { name: IconName; size?: number; color?: string; filled?: boolean; strokeWidth?: number }) {
  const C = MAP[name];
  const c = color ?? colors.text;
  return <C size={size} color={c} strokeWidth={strokeWidth} fill={filled ? c : 'none'} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" />;
}
