import ReactMark from "@icons-pack/react-simple-icons/icons/SiReact";
import Router from "@icons-pack/react-simple-icons/icons/SiReactrouter";
import Sentry from "@icons-pack/react-simple-icons/icons/SiSentry";
import Tailwind from "@icons-pack/react-simple-icons/icons/SiTailwindcss";
import TypeScript from "@icons-pack/react-simple-icons/icons/SiTypescript";
import Vite from "@icons-pack/react-simple-icons/icons/SiVite";
import {
  AppWindow,
  ArrowUpRight,
  Barbell,
  CalendarDots,
  Car,
  ChatCircleDots,
  Code,
  Compass,
  Envelope,
  GithubLogo,
  Globe,
  GraduationCap,
  House,
  InstagramLogo,
  Lightning,
  LinkedinLogo,
  Link as LinkIcon,
  MapPin,
  MoonStars,
  PuzzlePiece,
  QrCode,
  Sparkle,
  StarFour,
  TiktokLogo,
  User,
  Users,
  XLogo,
  YoutubeLogo,
} from "@phosphor-icons/react";
import type { Entry } from "@/data/portfolio";

const marks = {
  react: ReactMark,
  typescript: TypeScript,
  router: Router,
  sentry: Sentry,
  tailwind: Tailwind,
  vite: Vite,
  github: GithubLogo,
  linkedin: LinkedinLogo,
  instagram: InstagramLogo,
  youtube: YoutubeLogo,
  tiktok: TiktokLogo,
  x: XLogo,
  projects: AppWindow,
  skills: Lightning,
  contacts: Envelope,
  services: PuzzlePiece,
  socials: Users,
  about: User,
  help: GraduationCap,
  code: Code,
  globe: Globe,
  fitness: Barbell,
  car: Car,
  moon: MoonStars,
  calendar: CalendarDots,
  link: LinkIcon,
  qr: QrCode,
  trip: MapPin,
  home: House,
  brief: ChatCircleDots,
  surprise: Sparkle,
  agent: StarFour,
  explore: Compass,
  external: ArrowUpRight,
};
const availableIcons = Object.keys(marks);

export function Mark({ name, size = 18 }: { name: string; size?: number }) {
  const Icon = availableIcons.includes(name) ? marks[name as keyof typeof marks] : AppWindow;
  return <Icon size={size} aria-hidden="true" />;
}

export function Tile({ item }: { item: Entry }) {
  return (
    <span className="tile" data-symbol={item.icon}>
      {item.image && /^(https:\/\/|\/(?!\/)|data:image\/webp;base64,)/.test(item.image) ? (
        <img src={item.image} alt="" loading="lazy" referrerPolicy="no-referrer" />
      ) : (
        <Mark name={item.icon} size={26} />
      )}
    </span>
  );
}
