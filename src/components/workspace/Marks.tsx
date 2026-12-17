import ReactMark from "@icons-pack/react-simple-icons/icons/SiReact";
import Router from "@icons-pack/react-simple-icons/icons/SiReactrouter";
import Sentry from "@icons-pack/react-simple-icons/icons/SiSentry";
import Tailwind from "@icons-pack/react-simple-icons/icons/SiTailwindcss";
import TypeScript from "@icons-pack/react-simple-icons/icons/SiTypescript";
import Vite from "@icons-pack/react-simple-icons/icons/SiVite";
import {
  AppWindow,
  ArrowUpRight,
  Calendar,
  Car,
  ChatBubbleEmpty,
  Code,
  Compass,
  Flash,
  Github,
  Globe,
  GraduationCap,
  Group,
  Gym,
  HomeSimple,
  Instagram,
  Linkedin,
  Link as LinkIcon,
  Mail,
  MoonSat,
  Pin,
  Puzzle,
  QrCode,
  Spark,
  Sparks,
  Tiktok,
  User,
  X,
  Youtube,
} from "iconoir-react";
import type { Entry } from "@/data/portfolio";

const technologyIcons = {
  react: ReactMark,
  typescript: TypeScript,
  router: Router,
  sentry: Sentry,
  tailwind: Tailwind,
  vite: Vite,
};
const marks = {
  github: Github,
  linkedin: Linkedin,
  instagram: Instagram,
  youtube: Youtube,
  tiktok: Tiktok,
  x: X,
  projects: AppWindow,
  skills: Flash,
  contacts: Mail,
  services: Puzzle,
  socials: Group,
  about: User,
  help: GraduationCap,
  code: Code,
  globe: Globe,
  fitness: Gym,
  car: Car,
  moon: MoonSat,
  calendar: Calendar,
  link: LinkIcon,
  qr: QrCode,
  trip: Pin,
  home: HomeSimple,
  brief: ChatBubbleEmpty,
  surprise: Sparks,
  agent: Spark,
  explore: Compass,
  external: ArrowUpRight,
};
const technologyNames = Object.keys(technologyIcons);
const availableIcons = Object.keys(marks);

export function Mark({ name, size = 18 }: { name: string; size?: number }) {
  const Icon = availableIcons.includes(name) ? marks[name as keyof typeof marks] : AppWindow;
  if (technologyNames.includes(name)) {
    const BrandIcon = technologyIcons[name as keyof typeof technologyIcons];
    return <BrandIcon size={size} aria-hidden="true" />;
  }
  return <Icon width={size} height={size} aria-hidden="true" />;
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
