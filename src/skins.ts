import type { LevelDef } from './levels';
import type { Progress } from './storage';

export type Pattern = 'tabby' | 'tuxedo' | 'plain' | 'points' | 'calico' | 'wrinkles' | 'stars' | 'spots';
export type Outfit = 'gnome' | 'captain' | 'scarf' | 'bell' | 'pirate' | 'goggles' | 'puppy' | 'helmet';

/** How a cat looks. Skins never change how the game plays. */
export interface Skin {
  id: string;
  name: string;
  /** Total stars needed. */
  stars: number;
  pattern: Pattern;
  longHair: boolean;
  fur: string;
  mark: string; // stripes, patches or shading
  chest: string; // chest and muzzle
  paws: string;
  ears: string;
  tail: string;
  tailTip: string;
  eyes: string;
  /** Soft outline that keeps dark cats visible against the night. */
  rim?: string;
  wears?: Outfit;
}

export const SKINS: Skin[] = [
  {
    id: 'ginger', name: 'Ginger', stars: 0, pattern: 'tabby', longHair: false,
    fur: '#f2994a', mark: '#c96a22', chest: '#fff0da', paws: '#fff0da',
    ears: '#f2994a', tail: '#f2994a', tailTip: '#fff0da', eyes: '#d8f07a',
  },
  {
    id: 'tuxedo', name: 'Tuxedo', stars: 3, pattern: 'tuxedo', longHair: false,
    fur: '#35324a', mark: '#25233a', chest: '#ffffff', paws: '#ffffff',
    ears: '#35324a', tail: '#35324a', tailTip: '#ffffff', eyes: '#ffd75e', rim: '#c9d4ff',
  },
  {
    id: 'persian', name: 'Persian', stars: 6, pattern: 'plain', longHair: true,
    fur: '#f6efe6', mark: '#d8cabd', chest: '#ffffff', paws: '#ffffff',
    ears: '#f6efe6', tail: '#ece1d5', tailTip: '#ffffff', eyes: '#7cc4f2',
  },
  {
    id: 'siamese', name: 'Siamese', stars: 9, pattern: 'points', longHair: false,
    fur: '#f0dfc6', mark: '#6b4a3d', chest: '#fbf1e0', paws: '#6b4a3d',
    ears: '#6b4a3d', tail: '#6b4a3d', tailTip: '#6b4a3d', eyes: '#6cc3ff',
  },
  {
    id: 'mainecoon', name: 'Maine Coon', stars: 13, pattern: 'tabby', longHair: true,
    fur: '#a9744f', mark: '#5f3c2a', chest: '#f0d9b8', paws: '#f0d9b8',
    ears: '#a9744f', tail: '#8d5d3f', tailTip: '#5f3c2a', eyes: '#c8e86b',
  },
  {
    id: 'calico', name: 'Calico', stars: 17, pattern: 'calico', longHair: false,
    fur: '#fff6ea', mark: '#ee8f3f', chest: '#ffffff', paws: '#ffffff',
    ears: '#ee8f3f', tail: '#46394a', tailTip: '#46394a', eyes: '#a8dd76',
  },
  {
    id: 'sphynx', name: 'Sphynx', stars: 21, pattern: 'wrinkles', longHair: false,
    fur: '#e9b8a6', mark: '#c48d7e', chest: '#f3cbbb', paws: '#f3cbbb',
    ears: '#e9b8a6', tail: '#e0a998', tailTip: '#e0a998', eyes: '#7fe0d0',
  },
  {
    id: 'midnight', name: 'Midnight Angora', stars: 26, pattern: 'stars', longHair: true,
    fur: '#3a3f86', mark: '#ffe08a', chest: '#5d66b8', paws: '#5d66b8',
    ears: '#3a3f86', tail: '#4b3f94', tailTip: '#8f7be0', eyes: '#ffe08a', rim: '#a9b8ff',
  },
  {
    id: 'bengal', name: 'Bengal', stars: 34, pattern: 'spots', longHair: false,
    fur: '#e3a75c', mark: '#6b3f24', chest: '#fdeed3', paws: '#e3a75c',
    ears: '#e3a75c', tail: '#c98a45', tailTip: '#6b3f24', eyes: '#8fe07a',
  },
  {
    id: 'ragdoll', name: 'Ragdoll', stars: 45, pattern: 'points', longHair: true,
    fur: '#f3e9e2', mark: '#8d7f92', chest: '#ffffff', paws: '#ffffff',
    ears: '#8d7f92', tail: '#8d7f92', tailTip: '#75687c', eyes: '#5fb4ff',
  },
  {
    id: 'gnome', name: 'Garden Gnome', stars: 56, pattern: 'tabby', longHair: false, wears: 'gnome',
    fur: '#a3abb8', mark: '#6d7686', chest: '#ffffff', paws: '#ffffff',
    ears: '#a3abb8', tail: '#a3abb8', tailTip: '#ffffff', eyes: '#a8dd76',
  },
  {
    id: 'captain', name: 'The Captain', stars: 68, pattern: 'plain', longHair: false, wears: 'captain',
    fur: '#fbf6ee', mark: '#d8cabd', chest: '#ffffff', paws: '#f0dfc6',
    ears: '#fbf6ee', tail: '#efe4d6', tailTip: '#fbf6ee', eyes: '#58c4d8',
  },
  {
    id: 'forest', name: 'Snow Forest Cat', stars: 80, pattern: 'tabby', longHair: true, wears: 'scarf',
    fur: '#8b97ad', mark: '#56617a', chest: '#f4f8fc', paws: '#f4f8fc',
    ears: '#8b97ad', tail: '#76829a', tailTip: '#f4f8fc', eyes: '#ffd75e',
  },
  {
    id: 'lucky', name: 'Lucky Cat', stars: 95, pattern: 'plain', longHair: false, wears: 'bell',
    fur: '#f7c948', mark: '#d9a227', chest: '#fff0b8', paws: '#fff0b8',
    ears: '#f7c948', tail: '#eab72f', tailTip: '#fff0b8', eyes: '#7fe0a0',
  },
  {
    id: 'pirate', name: 'Harbour Pirate', stars: 109, pattern: 'tabby', longHair: false, wears: 'pirate',
    fur: '#c9825a', mark: '#8d5236', chest: '#f7e3cc', paws: '#f7e3cc',
    ears: '#c9825a', tail: '#c9825a', tailTip: '#8d5236', eyes: '#ffd75e',
  },
  {
    id: 'pilot', name: 'Kite Pilot', stars: 123, pattern: 'tuxedo', longHair: true, wears: 'goggles',
    fur: '#7d8fa3', mark: '#5f7085', chest: '#ffffff', paws: '#ffffff',
    ears: '#7d8fa3', tail: '#6d7f94', tailTip: '#ffffff', eyes: '#a8dd76',
  },
  {
    id: 'puppy', name: 'Undercover Dog', stars: 137, pattern: 'calico', longHair: false, wears: 'puppy',
    fur: '#fdf3e4', mark: '#c98a52', chest: '#ffffff', paws: '#ffffff',
    ears: '#fdf3e4', tail: '#a87048', tailTip: '#ffffff', eyes: '#6cc3ff',
  },
  {
    id: 'shadow', name: 'Shadow', stars: 151, pattern: 'plain', longHair: false,
    fur: '#1f1d2e', mark: '#1f1d2e', chest: '#2d2a42', paws: '#2d2a42',
    ears: '#1f1d2e', tail: '#1f1d2e', tailTip: '#1f1d2e', eyes: '#ffe94a', rim: '#ffe08a',
  },
  {
    id: 'astronaut', name: 'Astrocat', stars: 165, pattern: 'plain', longHair: false, wears: 'helmet',
    fur: '#f4f6ff', mark: '#c9cfe6', chest: '#f08a5c', paws: '#f08a5c',
    ears: '#f4f6ff', tail: '#e1e6f7', tailTip: '#f08a5c', eyes: '#5fd0ff',
  },
];

export function totalStars(progress: Progress, levels: readonly LevelDef[]): number {
  return levels.reduce((n, l) => n + (progress.best(l.id)?.stars ?? 0), 0);
}

/** The chosen skin, or the first one if the choice is unknown or not unlocked. */
export function skinFor(id: string, stars: number): Skin {
  return SKINS.find((s) => s.id === id && s.stars <= stars) ?? SKINS[0];
}

export function newlyUnlocked(before: number, after: number): Skin[] {
  return SKINS.filter((s) => s.stars > before && s.stars <= after);
}
