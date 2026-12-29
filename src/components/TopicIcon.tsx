import React from 'react';
import {
  BookOpen,
  Feather,
  Flame,
  Home,
  LayoutTemplate,
  Newspaper,
  ScanEye,
  Sparkles,
  SpellCheck,
  Target,
  Telescope,
  Type,
} from 'lucide-react';

interface IconProps {
  name: string;
  size?: number;
}

export const TopicIcon: React.FC<IconProps> = ({ name, size = 20 }) => {
  switch (name) {
    case 'home':
      return <Home size={size} strokeWidth={1.9} />;
    case 'telescope':
      return <Telescope size={size} strokeWidth={1.9} />;
    case 'spell':
      return <SpellCheck size={size} strokeWidth={1.9} />;
    case 'sparkles':
      return <Sparkles size={size} strokeWidth={1.9} />;
    case 'type':
      return <Type size={size} strokeWidth={1.9} />;
    case 'book-open':
      return <BookOpen size={size} strokeWidth={1.9} />;
    case 'newspaper':
      return <Newspaper size={size} strokeWidth={1.9} />;
    case 'scan-eye':
      return <ScanEye size={size} strokeWidth={1.9} />;
    case 'layout-template':
      return <LayoutTemplate size={size} strokeWidth={1.9} />;
    case 'feather':
      return <Feather size={size} strokeWidth={1.9} />;
    case 'target':
      return <Target size={size} strokeWidth={1.9} />;
    case 'flame':
      return <Flame size={size} strokeWidth={1.9} />;
    default:
      return <Sparkles size={size} strokeWidth={1.9} />;
  }
};
