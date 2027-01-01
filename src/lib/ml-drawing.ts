/** What the pictures in the summary and the pictures in the questions both draw. Plain text, so it also runs while the site is built. */
import type { Line, Point } from './fit';

export type Fruit = 'ripe' | 'green' | 'rotten' | 'unknown';
export const mango = (x: number, y: number, kind: Fruit, size = 1, more = '') => `<g class="mango ${kind}" transform="translate(${x} ${y}) scale(${size})" ${more}><path class="leaf" d="M6-10C6-16 11-19 17-17 16-12 11-9 6-10Z"/><path class="body" d="M7-10C14-9 15-1 10 5 4 12-6 14-12 11-15 9-14 5-11 1-7-5 0-11 7-10Z"/><path class="shine" d="M-5 2C-2-2 1-5 5-6"/><path class="spots" d="M1 1h.1M5-3h.1M-2 6h.1M5 4h.1"/></g>`;
export const axes = (x: string, y: string, bottom: number) => `<path class="axis" d="M36 12V${bottom}H390"/><text x="390" y="${bottom + 20}" text-anchor="end">${x}</text><text x="20" y="${bottom / 2}" text-anchor="middle" transform="rotate(-90 20 ${bottom / 2})">${y}</text>`;

/* ripe and green fruit by how soft and how yellow they are, with a line between them */
export const FRUIT: [x: number, y: number, ripe: 0 | 1][] = [[.1, .22, 0], [.18, .48, 0], [.22, .12, 0], [.27, .34, 0], [.33, .6, 0], [.36, .2, 0], [.42, .4, 0], [.47, .1, 0], [.5, .28, 0], [.58, .46, 0], [.4, .78, 1], [.5, .9, 1], [.55, .66, 1], [.62, .8, 1], [.66, .58, 1], [.72, .92, 1], [.76, .4, 1], [.8, .7, 1], [.88, .55, 1], [.92, .84, 1]];
export const FIRST_GUESS: Line = [3, -4, .6];
export const soft = (x: number) => 40 + x * 346, yellow = (y: number) => 206 - y * 188;
/** The two sides of the line and their fruit. `id` names the clip, one per page. */
export const orchard = (id: string, turn = '', missed: (i: number) => boolean = () => false) => `<clipPath id="${id}"><path d="M36 8H392V210H36Z"/></clipPath><g clip-path="url(#${id})"><g class="halves" transform="${turn}"><path class="half-ripe" d="M0-900H900V900H0Z"/><path class="half-green" d="M0-900H-900V900H0Z"/><path class="border" d="M0-900V900"/></g></g>${axes('นิ่มขึ้น', 'เหลืองขึ้น', 210)}${FRUIT.map(([x, y, ripe], i) => `<circle class="miss ${missed(i) ? 'on' : ''}" cx="${soft(x)}" cy="${yellow(y)}" r="16"/>${mango(soft(x), yellow(y), ripe ? 'ripe' : 'green', .82)}`).join('')}`;
/** Places the two sides so that their edge is the given line. */
export function turned([a, b, c]: Line) {
  const p = a / 346, q = -b / 188, r = c - 40 * p - 206 * q, far = p * 214 + q * 109 + r, size = p * p + q * q; // the same line in drawing units
  return `translate(${214 - p * far / size} ${109 - q * far / size}) rotate(${Math.atan2(q, p) * 180 / Math.PI})`;
}

/* shops by how much and how often they buy */
export const SHOPS: Point[] = [[60, 62], [84, 44], [98, 76], [70, 92], [112, 54], [122, 88], [180, 170], [206, 150], [214, 186], [236, 166], [190, 196], [244, 192], [306, 66], [330, 48], [350, 82], [318, 98], [366, 58], [342, 112]];
export const CENTRES: Point[] = [[90, 50], [120, 90], [200, 60]];
const MARKS = ['<circle r="8"/>', '<path d="M-8-8H8V8H-8Z"/>', '<path d="M0-10 10 8H-10Z"/>'];
/** One mark for each point. Without an owner they all look the same. */
export const marks = (points: Point[], owner: number[], size = 1) => points.map(([x, y], i) => `<g class="${owner.length ? `group-${owner[i]}` : ''}" transform="translate(${x} ${y}) scale(${size})">${MARKS[owner[i] ?? 0]}</g>`).join('');

/* a robot on a floor of squares */
export const floor = (columns: number, rows: number, at: (p: Point) => Point) => `<g class="cells-grid">${Array.from({ length: columns * rows }, (_, i) => { const [x, y] = at([i % columns, Math.floor(i / columns)]); return `<rect x="${x - 27}" y="${y - 27}" width="54" height="54" rx="7"/>`; }).join('')}</g>`;
export const truck = ([x, y]: Point) => `<g class="truck" transform="translate(${x} ${y})"><path d="M-20-12H6V12H-20ZM6-4H15L21 4V12H6Z"/><circle cx="-10" cy="13" r="5"/><circle cx="11" cy="13" r="5"/></g>`;
export const crate = ([x, y]: Point) => `<g class="crate" transform="translate(${x} ${y})"><path d="M-17-13H17V15H-17Z"/><path d="M-17 1H17M-6-13V15M6-13V15"/></g>`;
export const BOT = '<path class="bot" d="M-14-9Q-14-15-8-15H8Q14-15 14-9V9Q14 14 8 14H-8Q-14 14-14 9Z"/><path class="eyes" d="M-5-5V0M5-5V0"/>';

/* how sweet the fruit is, by days since picking */
export const OLD: Point[] = [[-1, 2.1], [-.72, 3.9], [-.42, 4.6], [-.14, 6.9], [.14, 6.6], [.42, 8.1], [.72, 6.7], [1, 6.2]];
export const day = (x: number) => 213 + x * 158, sweet = (y: number) => 206 - y * 20;
export const DAYS = Array.from({ length: 121 }, (_, i) => -1.06 + i * 2.12 / 120);
export const along = (values: number[]) => `M${values.map((y, i) => `${day(DAYS[i]).toFixed(1)} ${sweet(y).toFixed(1)}`).join('L')}`;

/* fruit in order of how sure the model is that it is rotten */
export const ROTTEN = [92, 81, 74, 58, 41, 27], GOOD = [63, 45, 38, 33, 30, 24, 21, 18, 15, 12, 9, 7, 5, 3];
export const sure = (v: number) => 14 + v * 3.72;
export const belt = `<text x="14" y="28">เน่าจริง</text><text x="14" y="112">ดีจริง</text><path class="axis" d="M14 92H386M14 178H386"/><path class="border"/>${ROTTEN.map((v) => mango(sure(v), 60, 'rotten', .95, `data-v="${v}"`)).join('')}${GOOD.map((v, i) => mango(sure(v), i % 2 ? 132 : 156, 'ripe', .95, `data-v="${v}"`)).join('')}<text x="14" y="199">มั่นใจว่าดี</text><text x="386" y="199" text-anchor="end">มั่นใจว่าเน่า</text>`;
