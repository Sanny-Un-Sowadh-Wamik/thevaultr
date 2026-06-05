import {
  ShoppingCart, Car, Coffee, Tv, Zap, Wifi, Pizza, TrainFront, Banknote,
  Music2, Hammer, Pill, Plane, Laptop, Shirt, Store, UtensilsCrossed,
  Landmark, Gift, Crown, Coins, Play, Package, Fuel, HeartPulse,
  type LucideProps,
} from 'lucide-react';
import type { IconName } from '@/lib/types';

const MAP: Record<IconName, React.ComponentType<LucideProps>> = {
  cart: ShoppingCart,
  car: Car,
  coffee: Coffee,
  tv: Tv,
  bolt: Zap,
  wifi: Wifi,
  pizza: Pizza,
  train: TrainFront,
  cash: Banknote,
  music: Music2,
  tools: Hammer,
  pill: Pill,
  plane: Plane,
  laptop: Laptop,
  shirt: Shirt,
  store: Store,
  dining: UtensilsCrossed,
  bank: Landmark,
  gift: Gift,
  crown: Crown,
  coins: Coins,
  play: Play,
  amazon: Package,
  fuel: Fuel,
  heart: HeartPulse,
};

export function Icon({ name, ...props }: { name: IconName } & LucideProps) {
  const C = MAP[name] ?? ShoppingCart;
  return <C {...props} />;
}
