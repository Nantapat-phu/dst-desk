/** Pictures for questions, chosen by name: `picture: robot-ways`. They are written into the page while the site is built. */
import { curve, middle, nearest, side, train, type Point } from './fit';
import { along, axes, belt, BOT, CENTRES, crate, DAYS, day, FIRST_GUESS, floor, FRUIT, mango, marks, OLD, orchard, SHOPS, sure, sweet, truck, turned } from './ml-drawing';

/** `label` says what the picture shows to someone who cannot see it, without giving the answer away. */
const drawing = (height: number, label: string, inside: string) => `<svg viewBox="0 0 400 ${height}" role="img" aria-label="${label}">${inside}</svg>`;

const bars = (label: string, list: [name: string, percent: number][]) => drawing(186, `${label} ${list.map(([name, v]) => `${name} ${v}%`).join(' ')}`,
  `<path class="axis" d="M60 156H340"/>${list.map(([name, v], i) => { const x = 60 + 280 * (i + .5) / list.length, h = v * 1.25; return `<path class="bar" d="M${x - 30} 156V${162 - h}q0-6 6-6h48q6 0 6 6V156Z"/><text class="value" x="${x}" y="${148 - h}" text-anchor="middle">${v}%</text><text x="${x}" y="177" text-anchor="middle">${name}</text>`; }).join('')}`);

const row = (cells: (string | number)[], name = '') => `<tr>${name && `<th scope="row">${name}</th>`}${cells.map((v) => `<td>${v}</td>`).join('')}</tr>`;
const table = (columns: string[], rows: string[], kind = '') => `<table class="${kind}"><thead><tr>${kind && '<td></td>'}${columns.map((c) => `<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table>`;
/** What is true in the rows, what the model said in the columns. */
const outcomes = (says: string[], truth: string[], cells: (string | number)[][]) => table(says, cells.map((c, i) => row(c, truth[i])), 'outcomes');

function sorting() {
  const line = train(FRUIT.map(([x, y]): Point => [x, y]), FRUIT.map((f) => !!f[2]), FIRST_GUESS, 1)[1];
  return drawing(236, 'มะม่วงวางตามความนิ่มและความเหลือง มีเส้นแบ่งฝั่งสุกกับฝั่งดิบ บางผลอยู่ผิดฝั่งและมีวงแดงรอบ', orchard('ask-sorting', turned(line), (i) => side(line, [FRUIT[i][0], FRUIT[i][1]]) !== !!FRUIT[i][2]));
}

function groups() {
  let centres = CENTRES, owner: number[] = [];
  for (let i = 0; i < 10; i++) { owner = nearest(SHOPS, centres); centres = middle(SHOPS, owner, centres); }
  return drawing(236, 'ร้านค้าสามกลุ่ม วงกลมซื้อบ่อยทีละน้อย สี่เหลี่ยมและสามเหลี่ยมอยู่คนละมุม', `${axes('ซื้อทีละมาก', 'ซื้อบ่อย', 210)}<g class="shops">${marks(SHOPS, owner)}</g>`);
}

function ways() {
  const at = ([c, r]: Point): Point => [32 + c * 56, 52 + r * 58], path = (way: Point[]) => `<path class="trail" d="M${way.map(at).join('L')}"/>`;
  return drawing(174, 'หุ่นยนต์อยู่ซ้ายสุด รถอยู่ขวาสุด ทาง ก เดินตรง 6 ก้าว มีลังขวาง 1 ใบ ทาง ข ขึ้นไปแถวบนแล้ววนลงมา 8 ก้าว ไม่มีลัง',
    `${floor(7, 2, at)}${path([[0, 1], [6, 1]])}${path([[0, 1], [0, 0], [6, 0], [6, 1]])}<text class="value" x="200" y="18" text-anchor="middle">ทาง ข</text><text class="value" x="200" y="162" text-anchor="middle">ทาง ก</text>${crate(at([3, 1]))}${truck(at([6, 1]))}<g transform="translate(${at([0, 1])})">${BOT}</g>`);
}

const spot = (n: number, x: number, y: number) => `<g class="spot" transform="translate(${x} ${y})"><circle r="13"/><text y="5" text-anchor="middle">${n}</text></g>`;
const ring = (x: number, y: number, rx: number, ry: number, name: string, top: number) => `<ellipse class="ring" cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"/><text class="value" x="${x}" y="${top}" text-anchor="middle">${name}</text>`;

export const pictures: Record<string, string> = {
  rooms: table(['ขนาด (ตร.ม.)', 'ระยะทาง (กม.)', 'ชั้น', 'ค่าเช่า (บาท)'], [row([24, 0.8, 3, '4,500']), row([32, 0.5, 2, '6,200']), row([28, 2.5, 5, '4,800']), row([30, 1.2, 4, '5,300'])]),
  'scores-97-65': bars('กราฟแท่งของสัดส่วนที่ทายถูก', [['ข้อมูลฝึก', 97], ['ข้อมูลใหม่', 65]]),
  'patient-outcomes': outcomes(['เครื่องบอกว่าป่วย', 'เครื่องบอกว่าไม่ป่วย'], ['ป่วยจริง', 'ไม่ป่วยจริง'], [['', '<b>?</b>'], ['', '']]),
  'mango-line': sorting(),
  'ai-rings': drawing(214, 'วงใหญ่สุดคือ AI ข้างในมีวง machine learning และข้างในอีกชั้นมีวง deep learning จุด 1 อยู่ใน AI แต่นอก machine learning จุด 2 อยู่ใน machine learning แต่นอก deep learning จุด 3 อยู่ใน deep learning จุด 4 อยู่นอกทุกวง',
    `${ring(172, 107, 164, 100, 'AI', 30)}${ring(206, 122, 112, 74, 'Machine learning', 72)}${ring(232, 138, 72, 42, 'Deep learning', 126)}${spot(1, 50, 112)}${spot(2, 126, 130)}${spot(3, 232, 152)}${spot(4, 370, 107)}`),
  'shop-groups': groups(),
  'robot-ways': ways(),
  'scores-58-56': bars('กราฟแท่งของสัดส่วนที่ทายถูก', [['ชุดฝึก', 58], ['ชุดตรวจ', 56]]),
  'curve-through-all': drawing(236, 'ความหวานของมะม่วงตามวันหลังเก็บ เส้นโค้งเหวี่ยงขึ้นลงและผ่านทุกผลที่ใช้ฝึก',
    `<clipPath id="ask-curve"><path d="M36 4H396V210H36Z"/></clipPath>${axes('วันหลังเก็บ', 'หวานขึ้น', 210)}<g clip-path="url(#ask-curve)"><path class="border" d="${along(DAYS.map(curve(OLD, 7)))}"/></g>${OLD.map(([x, y]) => mango(day(x), sweet(y), 'ripe', .82)).join('')}`),
  'spam-outcomes': outcomes(['ทักว่าสแปม', 'ปล่อยผ่าน'], ['สแปมจริง', 'เมลดี'], [[6, 4], [2, 88]]),
  'mango-limit': drawing(206, 'มะม่วงเรียงตามความมั่นใจว่าเน่า แถวบนเน่าจริง 6 ผล แถวล่างดีจริง 14 ผล เกณฑ์เดิมอยู่ตรงกลาง มีเน่าจริงอยู่ขวาเส้น 4 ผล ดีจริง 1 ผล ลูกศรชี้ว่าเลื่อนเกณฑ์ไปทางซ้าย เส้นใหม่มีเน่าจริงอยู่ขวาเส้น 6 ผล ดีจริง 5 ผล',
    `<rect class="out" x="${sure(50)}" y="8" width="${394 - sure(50)}" height="170" rx="6"/>${belt.replace('<path class="border"/>', `<path class="border" d="M${sure(50)} 8V178"/><path class="border next" d="M${sure(25.5)} 8V178"/><path class="arrow" d="M${sure(48)} 20H${sure(28)}m8-6-8 6 8 6"/>`)}`),
  'fraud-outcomes': outcomes(['โมเดลบอกว่าโกง', 'โมเดลบอกว่าปกติ'], ['โกงจริง', 'ปกติจริง'], [[0, 10], [0, 990]]),
  'scores-by-time': bars('กราฟแท่งของสัดส่วนที่ทายถูกตามเวลาที่ถ่ายรูป', [['เช้า', 95], ['กลางวัน', 94], ['เย็น', 61]]),
};
