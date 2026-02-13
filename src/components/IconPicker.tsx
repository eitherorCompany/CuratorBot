import {
  Feather, Home, Briefcase, Globe, Music, Camera, BookOpen, Coffee,
  Zap, Heart, Star, Target, ShoppingBag, Mic, Film, Palette,
} from 'lucide-react';
import type { LucideProps } from 'lucide-react';
import type { ComponentType } from 'react';

const ICON_MAP: Record<string, ComponentType<LucideProps>> = {
  feather: Feather, home: Home, briefcase: Briefcase, globe: Globe,
  music: Music, camera: Camera, 'book-open': BookOpen, coffee: Coffee,
  zap: Zap, heart: Heart, star: Star, target: Target,
  'shopping-bag': ShoppingBag, mic: Mic, film: Film, palette: Palette,
};

export const ICON_NAMES = Object.keys(ICON_MAP);

export function DynamicIcon({ name, ...props }: { name: string } & LucideProps) {
  const Icon = ICON_MAP[name] ?? Feather;
  return <Icon {...props} />;
}

export function IconPicker({ value, onChange }: { value: string; onChange: (icon: string) => void }) {
  return (
    <div className="grid grid-cols-4 sm:grid-cols-8 gap-1">
      {ICON_NAMES.map((name) => (
        <button
          key={name}
          type="button"
          onClick={() => onChange(name)}
          className={`p-2 rounded-md transition-all ${
            value === name
              ? 'bg-accent-soft ring-2 ring-accent text-accent'
              : 'hover:bg-surface-tertiary text-text-tertiary'
          }`}
        >
          <DynamicIcon name={name} size={16} />
        </button>
      ))}
    </div>
  );
}
