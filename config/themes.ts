import { InvitationDesign } from '@/types';

export interface DesignPreset {
  id: string;
  name: string;
  primaryColor: string;
  secondaryColor: string;
  backgroundColor: string;
  sectionBackground: string;
  accentColor: string;
  buttonStyle: InvitationDesign['buttonStyle'];
  borderRadius: InvitationDesign['borderRadius'];
  layoutStyle: InvitationDesign['layoutStyle'];
}

export const DESIGN_PRESETS: DesignPreset[] = [
  {
    id: 'pure-editorial',
    name: 'Pure Editorial',
    primaryColor: '#1C1917',
    secondaryColor: '#78716C',
    backgroundColor: '#FFFFFF',
    sectionBackground: '#F5F5F4',
    accentColor: '#8B6D52',
    buttonStyle: 'solid',
    borderRadius: 'sm',
    layoutStyle: 'editorial',
  },
  {
    id: 'stone-bronze',
    name: 'Stone Bronze',
    primaryColor: '#292524',
    secondaryColor: '#8A7F75',
    backgroundColor: '#F5F5F4',
    sectionBackground: '#E7E5E4',
    accentColor: '#8B6D52',
    buttonStyle: 'solid',
    borderRadius: 'none',
    layoutStyle: 'framed',
  },
  {
    id: 'charcoal-monolith',
    name: 'Charcoal Monolith',
    primaryColor: '#F5F5F4',
    secondaryColor: '#A8A29E',
    backgroundColor: '#1C1917',
    sectionBackground: '#262321',
    accentColor: '#A6866A',
    buttonStyle: 'outline',
    borderRadius: 'none',
    layoutStyle: 'monolith',
  },
  {
    id: 'warm-brown-atelier',
    name: 'Warm Atelier',
    primaryColor: '#4A3C31',
    secondaryColor: '#8A7F75',
    backgroundColor: '#FFFFFF',
    sectionBackground: '#F4F3F2',
    accentColor: '#B45F46',
    buttonStyle: 'solid',
    borderRadius: 'md',
    layoutStyle: 'split',
  },
  {
    id: 'taupe-minimal',
    name: 'Taupe Minimal',
    primaryColor: '#262321',
    secondaryColor: '#7A7067',
    backgroundColor: '#F2F0EE',
    sectionBackground: '#FFFFFF',
    accentColor: '#5C4B3E',
    buttonStyle: 'soft',
    borderRadius: 'lg',
    layoutStyle: 'centered',
  },
  {
    id: 'terracotta-accent',
    name: 'Terracotta Studio',
    primaryColor: '#1C1917',
    secondaryColor: '#6E655E',
    backgroundColor: '#FFFFFF',
    sectionBackground: '#EFECE9',
    accentColor: '#B45F46',
    buttonStyle: 'solid',
    borderRadius: 'sm',
    layoutStyle: 'asymmetric',
  },
];

export const COLOR_SWATCHES = [
  { name: 'Pure White', hex: '#FFFFFF' },
  { name: 'Soft Gray', hex: '#F5F5F4' },
  { name: 'Light Stone', hex: '#E7E5E4' },
  { name: 'Taupe', hex: '#8A7F75' },
  { name: 'Warm Brown', hex: '#5C4B3E' },
  { name: 'Dark Charcoal', hex: '#1C1917' },
  { name: 'Muted Bronze', hex: '#8B6D52' },
  { name: 'Terracotta', hex: '#B45F46' },
] as const;

export const MUSIC_PRESETS = [
  { key: 'minimal-piano' as const, title: 'Nocturne in Stone (Piano)', duration: '2:40' },
  { key: 'warm-harp' as const, title: 'Atelier Arpeggio (Harp)', duration: '3:05' },
  { key: 'editorial-strings' as const, title: 'Stillness Suite (Strings)', duration: '2:55' },
];
