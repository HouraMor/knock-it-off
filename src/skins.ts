import type { LevelDef } from './levels';
import type { Progress } from './storage';

export type Pattern = 'tabby' | 'tuxedo' | 'plain' | 'points' | 'calico' | 'wrinkles' | 'stars';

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
