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
  {
    id: 'pantry',
    name: 'The Pantry',
    hint: 'Go up one shelf at a time, or take a big run at the top.',
    wall: ['#3d3a24', '#6b6238'],
    pounces: 4,
    seconds: 50,
    stars: [500, 1400, 2600],
    catX: 560,
    platforms: [
      { x: 60, y: 520, w: 260, style: 'shelf' },
      { x: 60, y: 370, w: 260, style: 'shelf' },
      { x: 60, y: 220, w: 260, style: 'shelf' },
      { x: 780, y: 520, w: 260, style: 'shelf' },
      { x: 780, y: 370, w: 260, style: 'shelf' },
      { x: 780, y: 220, w: 260, style: 'shelf' },
    ],
    items: [
      ...row('mug', 0, 100, 160, 220, 285),
      ...row('vase', 1, 110, 190, 270),
      ...row('pot', 2, 110),
      ...row('mug', 2, 180, 235, 290),
      ...row('mug', 3, 815, 880, 940, 1000),
      ...row('vase', 4, 830, 910, 990),
      ...row('mug', 5, 810, 865, 920),
      ...row('pot', 5, 990),
    ],
  },
  {
    id: 'study',
    name: 'The Study',
    hint: 'A long row of books is a fuse. Light one end.',
    wall: ['#24382f', '#41604c'],
    pounces: 4,
    seconds: 50,
    stars: [300, 800, 1400],
    catX: 90,
    platforms: [
      { x: 260, y: 480, w: 700, style: 'table' },
      { x: 180, y: 300, w: 400, style: 'shelf' },
      { x: 700, y: 300, w: 400, style: 'shelf' },
      { x: 460, y: 140, w: 360, style: 'shelf' },
    ],
    items: [
      ...row('book', 0, 300, 345, 390, 435, 480, 525, 570, 615, 660, 705, 750, 795),
      ...row('vase', 0, 845, 930),
      ...row('mug', 1, 210, 550),
      ...row('book', 1, 270, 315, 360, 405, 450, 495),
      ...row('book', 2, 790, 835, 880, 925, 970, 1015),
      ...row('mug', 2, 730, 1070),
      ...row('pot', 3, 500, 780),
      ...row('vase', 3, 600, 680),
    ],
  },
  {
    id: 'greenhouse',
    name: 'The Greenhouse',
    hint: 'Everything up there is heavy. Everything down here is not.',
    wall: ['#1c4a44', '#3f7f68'],
    pounces: 4,
    seconds: 50,
    stars: [700, 1700, 3000],
    catX: 640,
    platforms: [
      { x: 150, y: 510, w: 330, style: 'counter' },
      { x: 760, y: 510, w: 300, style: 'counter' },
      { x: 60, y: 310, w: 260, style: 'shelf' },
      { x: 420, y: 330, w: 420, style: 'shelf' },
      { x: 930, y: 300, w: 270, style: 'shelf' },
      { x: 470, y: 150, w: 320, style: 'shelf' },
    ],
    items: [
      ...row('vase', 0, 180, 260, 340, 440),
      ...row('mug', 1, 790, 850, 1030),
      ...row('vase', 1, 940),
      ...row('pot', 2, 110, 200, 285),
      ...row('pot', 3, 460, 800),
      ...row('yarn', 3, 560, 630, 700),
      ...row('pot', 4, 970, 1060, 1160),
      ...row('pot', 5, 510, 750),
      ...row('mug', 5, 600, 660),
    ],
  },
  {
    id: 'aquarium',
    name: 'The Aquarium',
    hint: 'Five fish. Be very, very careful.',
    wall: ['#152f52', '#27648a'],
    pounces: 5,
    seconds: 60,
    stars: [250, 600, 1100],
    catX: 640,
    platforms: [
      { x: 80, y: 480, w: 380, style: 'table' },
      { x: 800, y: 480, w: 260, style: 'table' },
      { x: 120, y: 280, w: 260, style: 'shelf' },
      { x: 500, y: 270, w: 280, style: 'shelf' },
      { x: 890, y: 260, w: 310, style: 'shelf' },
    ],
    items: [
      ...row('bowl', 0, 130),
      ...row('mug', 0, 210, 270, 330),
      ...row('vase', 0, 430),
      ...row('mug', 1, 830, 890, 950),
      ...row('bowl', 1, 1020),
      ...row('vase', 2, 240, 300, 355),
      ...row('bowl', 2, 165),
      ...row('mug', 3, 530, 750),
      ...row('bowl', 3, 640),
      ...row('pot', 4, 930, 1010),
      ...row('vase', 4, 1080),
      ...row('bowl', 4, 1155),
    ],
  },
  {
    id: 'grandma',
    name: "Grandma's Cabinet",
    hint: 'A hundred years without a scratch. Until tonight.',
    wall: ['#4b2230', '#8a4650'],
    pounces: 5,
    seconds: 45,
    stars: [900, 2200, 4000],
    catX: 80,
    platforms: [
      { x: 330, y: 520, w: 640, style: 'counter' },
      { x: 330, y: 390, w: 290, style: 'shelf' },
      { x: 680, y: 390, w: 290, style: 'shelf' },
      { x: 330, y: 260, w: 290, style: 'shelf' },
      { x: 680, y: 260, w: 290, style: 'shelf' },
      { x: 400, y: 130, w: 500, style: 'shelf' },
      { x: 60, y: 330, w: 170, style: 'shelf' },
      { x: 1040, y: 230, w: 180, style: 'shelf' },
    ],
    items: [
      ...row('mug', 0, 370, 430, 560, 740, 870, 930),
      ...row('bowl', 0, 650),
      ...row('vase', 1, 360, 440, 520, 595),
      ...row('mug', 2, 710, 770, 830, 890, 945),
      ...row('book', 3, 360, 405, 450, 495, 540),
      ...row('mug', 3, 590),
      ...row('vase', 4, 710, 790, 870, 945),
      ...row('pot', 5, 440, 860),
      ...row('yarn', 5, 540, 760),
      ...row('vase', 5, 650),
      ...row('pot', 6, 100, 190),
      ...row('pot', 7, 1080, 1180),
    ],
  },
];
