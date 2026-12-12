import {
  Globe,
  Instagram,
  Github,
  Twitter,
  Linkedin,
  Youtube,
  Facebook,
  Music2,
  Gamepad2,
  MessageCircle,
  Headphones,
  Smartphone,
  Search,
  Mail,
  Phone,
  Star,
  Heart,
  User,
  Briefcase,
  Camera,
  Music,
  Video,
  Book,
  Coffee,
  Rocket,
  ShoppingBag,
  MapPin,
  Calendar,
  ExternalLink,
} from 'lucide-react'

interface LinkIconProps {
  icon?: string
  className?: string
}

const iconMap = {
  globe: Globe,
  instagram: Instagram,
  github: Github,
  twitter: Twitter,
  linkedin: Linkedin,
  youtube: Youtube,
  facebook: Facebook,
  tiktok: Music2, // TikTok não tem ícone específico, usando Music2
  twitch: Gamepad2, // Usando Gamepad2 para Twitch
  discord: MessageCircle,
  spotify: Headphones,
  apple: Smartphone,
  google: Search,
  mail: Mail,
  phone: Phone,
  star: Star,
  heart: Heart,
  user: User,
  briefcase: Briefcase,
  camera: Camera,
  music: Music,
  video: Video,
  book: Book,
  coffee: Coffee,
  rocket: Rocket,
  gamepad: Gamepad2,
  'shopping-bag': ShoppingBag,
  'map-pin': MapPin,
  calendar: Calendar,
}

const LinkIcon = ({ icon, className = "w-6 h-6" }: LinkIconProps) => {
  const IconComponent = icon && iconMap[icon as keyof typeof iconMap]
    ? iconMap[icon as keyof typeof iconMap]
    : ExternalLink

  return <IconComponent className={className} />
}

export default LinkIcon