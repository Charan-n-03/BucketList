import React from 'react';
import {
  Anchor,
  Award,
  BookOpen,
  Camera,
  Code,
  Coffee,
  Compass,
  Cpu,
  Film,
  Flame,
  Globe,
  GraduationCap,
  Heart,
  MapPin,
  Mountain,
  Music,
  Palette,
  Plane,
  Rocket,
  Sparkles,
  Star,
  Sun,
  Target,
  Tv,
} from 'lucide-react';

const ICON_MAP = {
  Film,
  Tv,
  GraduationCap,
  MapPin,
  Compass,
  Target,
  Sparkles,
  BookOpen,
  Cpu,
  Palette,
  Music,
  Camera,
  Plane,
  Heart,
  Award,
  Flame,
  Globe,
  Mountain,
  Coffee,
  Code,
  Rocket,
  Star,
  Sun,
  Anchor,
};

export function IconRenderer({ name, size = 18, color, className = '', strokeWidth = 2 }) {
  const IconComp = ICON_MAP[name] || Star;
  return <IconComp size={size} color={color} className={className} strokeWidth={strokeWidth} />;
}

