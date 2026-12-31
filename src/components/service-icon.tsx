import { Globe, ShoppingBag, Palette, Search, Megaphone, LifeBuoy, type LucideIcon } from "lucide-react";

const icons: Record<string, LucideIcon> = {
  web: Globe,
  ecommerce: ShoppingBag,
  branding: Palette,
  seo: Search,
  marketing: Megaphone,
  care: LifeBuoy,
};

export const serviceColors: Record<string, { bg: string; text: string; soft: string; border: string }> = {
  web: { bg: "bg-brand-600", text: "text-brand-700", soft: "bg-brand-50", border: "hover:border-brand-300" },
  ecommerce: { bg: "bg-sage-600", text: "text-sage-700", soft: "bg-sage-50", border: "hover:border-sage-300" },
  branding: { bg: "bg-amethyst-600", text: "text-amethyst-600", soft: "bg-amethyst-50", border: "hover:border-amethyst-200" },
  seo: { bg: "bg-cobalt-600", text: "text-cobalt-700", soft: "bg-cobalt-50", border: "hover:border-cobalt-200" },
  marketing: { bg: "bg-gold-500", text: "text-gold-600", soft: "bg-gold-50", border: "hover:border-gold-300" },
  care: { bg: "bg-rose-500", text: "text-rose-600", soft: "bg-rose-50", border: "hover:border-rose-200" },
};

export function ServiceIcon({ name, className = "h-6 w-6" }: { name: string; className?: string }) {
  const Icon = icons[name] ?? Globe;
  return <Icon className={className} aria-hidden="true" />;
}
