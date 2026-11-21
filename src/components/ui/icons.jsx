/**
 * Icon registry. Content files reference icons by string key (e.g. icon: 'trees'),
 * so non-developers can change icons without touching JSX. Only the icons listed
 * here are bundled (tree-shaken), keeping the JS small.
 */
import {
  Landmark,
  FileCheck2,
  ShieldCheck,
  Handshake,
  Car,
  Building2,
  MapPin,
  Plane,
  Hospital,
  School,
  Route,
  Droplets,
  Zap,
  Footprints,
  ToyBrick,
  Trees,
  Wrench,
  Users,
  Leaf,
  Wallet,
  CalendarDays,
  House,
  Armchair,
  BadgeIndianRupee,
  Waves,
  Flower2,
  Tent,
  CircleDot,
  Goal,
  ShoppingCart,
  Cylinder,
} from 'lucide-react'

const registry = {
  landmark: Landmark,
  fileCheck: FileCheck2,
  shieldCheck: ShieldCheck,
  handshake: Handshake,
  bank: BadgeIndianRupee,
  car: Car,
  building: Building2,
  mapPin: MapPin,
  plane: Plane,
  hospital: Hospital,
  school: School,
  route: Route,
  droplets: Droplets,
  zap: Zap,
  footprints: Footprints,
  kids: ToyBrick,
  trees: Trees,
  wrench: Wrench,
  users: Users,
  leaf: Leaf,
  wallet: Wallet,
  calendar: CalendarDays,
  home: House,
  clubhouse: Armchair,
  waves: Waves,
  flower: Flower2,
  gazebo: Tent,
  roundabout: CircleDot,
  turf: Goal,
  cart: ShoppingCart,
  tank: Cylinder,
}

/** <Icon name="trees" className="size-5" /> - decorative by default (aria-hidden). */
export function Icon({ name, className = 'size-5', strokeWidth = 1.5, ...rest }) {
  const Cmp = registry[name] || Leaf
  return <Cmp className={className} strokeWidth={strokeWidth} aria-hidden="true" {...rest} />
}
