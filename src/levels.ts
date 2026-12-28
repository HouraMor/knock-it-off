export type ItemKind = 'mug' | 'vase' | 'pot' | 'book' | 'yarn' | 'bowl';
export type PlatformStyle = 'shelf' | 'table' | 'counter';

export interface PlatformDef {
  x: number; // left edge
  y: number; // top surface
  w: number;
  style: PlatformStyle;
}

export interface ItemDef {
  kind: ItemKind;
  x: number; // centre
  on: number; // index into platforms
}

export interface LevelDef {
  id: string;
  name: string;
  hint: string;
  wall: [string, string]; // wall gradient, top to bottom
  pounces: number;
  seconds: number;
  stars: [number, number, number];
  catX: number;
  platforms: PlatformDef[];
  items: ItemDef[];
}

const row = (kind: ItemKind, on: number, ...xs: number[]): ItemDef[] =>
  xs.map((x) => ({ kind, on, x }));

export const LEVELS: LevelDef[] = [
  {
    id: 'kitchen',
    name: 'Kitchen Counter',
    hint: 'Drag back anywhere, then let go to pounce.',
    wall: ['#26345c', '#3d4f7d'],
    pounces: 4,
    seconds: 60,
    stars: [150, 400, 900],
    catX: 150,
    platforms: [
      { x: 430, y: 455, w: 520, style: 'counter' },
      { x: 600, y: 250, w: 330, style: 'shelf' },
    ],
    items: [...row('mug', 0, 500, 580, 720, 800, 900), ...row('mug', 1, 650, 720, 810, 890)],
  },
  {
    id: 'bookshelf',
    name: 'Bookshelf',
    hint: 'Books do not break, but they do fall over.',
    wall: ['#3a2b52', '#5b426f'],
    pounces: 4,
    seconds: 60,
    stars: [200, 600, 1400],
    catX: 130,
    platforms: [
      { x: 380, y: 500, w: 430, style: 'shelf' },
      { x: 480, y: 350, w: 430, style: 'shelf' },
      { x: 380, y: 200, w: 430, style: 'shelf' },
    ],
    items: [
      ...row('book', 0, 420, 465, 510, 555, 600, 645, 690),
      ...row('mug', 0, 735, 785),
      ...row('book', 1, 520, 565, 610, 655, 700, 745, 790),
      ...row('vase', 1, 835, 885),
      ...row('book', 2, 420, 465, 510, 555, 600, 645, 690),
      ...row('mug', 2, 735, 785),
    ],
  },
  {
    id: 'living-room',
    name: 'Living Room',
    hint: 'Plant pots are heavy. Drop them on things.',
    wall: ['#1f4152', '#386374'],
    pounces: 4,
    seconds: 55,
    stars: [400, 1100, 2200],
    catX: 620,
    platforms: [
      { x: 110, y: 480, w: 320, style: 'table' },
      { x: 60, y: 260, w: 300, style: 'shelf' },
      { x: 760, y: 500, w: 290, style: 'table' },
      { x: 800, y: 280, w: 380, style: 'shelf' },
      { x: 490, y: 190, w: 200, style: 'shelf' },
    ],
    items: [
      ...row('vase', 0, 160, 390),
      ...row('mug', 0, 230, 310),
      ...row('pot', 1, 120, 320),
      ...row('yarn', 1, 220),
      ...row('mug', 2, 800, 1010),
      ...row('vase', 2, 900),
      ...row('pot', 3, 850, 1130),
      ...row('yarn', 3, 960, 1040),
      ...row('vase', 4, 530, 650),
    ],
  },
  {
    id: 'fishbowl',
    name: 'Fishbowl',
    hint: 'The fish is your friend. Leave the bowls alone.',
    wall: ['#1d3a4a', '#2f6a6d'],
    pounces: 4,
    seconds: 50,
    stars: [250, 700, 1400],
    catX: 130,
    platforms: [
      { x: 360, y: 470, w: 300, style: 'table' },
      { x: 470, y: 250, w: 250, style: 'shelf' },
      { x: 790, y: 470, w: 270, style: 'table' },
      { x: 860, y: 240, w: 300, style: 'shelf' },
    ],
    items: [
      ...row('mug', 0, 390, 450, 630),
      ...row('bowl', 0, 540),
      ...row('vase', 1, 510, 590, 680),
      ...row('bowl', 2, 1010),
      ...row('mug', 2, 820, 890),
      ...row('pot', 3, 900, 1000),
      ...row('vase', 3, 1110),
    ],
  },
  {
    id: 'good-china',
    name: 'The Good China',
    hint: 'Everything. Except the fish.',
    wall: ['#4a2740', '#74405a'],
    pounces: 5,
    seconds: 50,
    stars: [500, 1300, 2800],
    catX: 90,
    platforms: [
      { x: 240, y: 490, w: 330, style: 'counter' },
      { x: 180, y: 270, w: 270, style: 'shelf' },
      { x: 540, y: 330, w: 260, style: 'shelf' },
      { x: 720, y: 500, w: 320, style: 'table' },
      { x: 560, y: 150, w: 230, style: 'shelf' },
      { x: 890, y: 260, w: 310, style: 'shelf' },
    ],
    items: [
      ...row('mug', 0, 270, 340, 540),
      ...row('vase', 0, 440),
      ...row('book', 1, 220, 265, 310, 355),
      ...row('vase', 1, 415),
      ...row('pot', 2, 580),
      ...row('yarn', 2, 660),
      ...row('mug', 2, 770),
      ...row('bowl', 3, 880),
      ...row('mug', 3, 750, 1010),
      ...row('vase', 4, 600, 750),
      ...row('mug', 4, 675),
      ...row('pot', 5, 930, 1160),
      ...row('vase', 5, 1010, 1085),
    ],
  },
];
