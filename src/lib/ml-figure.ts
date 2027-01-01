import { away, curve, middle, nearest, side, tally, train, type Line, type Point } from './fit';
import { along, axes, belt, BOT, CENTRES, crate, day, DAYS, FIRST_GUESS, floor, FRUIT, GOOD, mango, marks, OLD, orchard, ROTTEN, SHOPS, soft, sure, sweet, truck, turned, yellow } from './ml-drawing';
import { figures, find, key, keys, lay, mix, number, play, press, say, set } from './figure';

/* 1. A line learns to part ripe from green fruit. */
const COMING: [x: number, y: number, ripe: 0 | 1][] = [[.84, .28, 1], [.24, .74, 0], [.7, .7, 1], [.3, .46, 0]];
function learn(box: HTMLElement) {
  const points = FRUIT.map(([x, y]): Point => [x, y]), labels = FRUIT.map((f) => !!f[2]);
  const lines = train(points, labels, FIRST_GUESS, 7), done = lines.length - 1;
  let round = 0, next = 0, line: Line = lines[0], busy = false;
  lay(box, {
    label: 'มะม่วง 20 ผลวางตามความนิ่มและความเหลือง มีเส้นแบ่งฝั่งสุกกับฝั่งดิบ', height: 236,
    drawing: `${orchard('learn-clip')}<g class="coming"></g>`,
    numbers: number('round', 'ฝึกไปแล้ว') + number('wrong', 'ทายผิด'),
    controls: key('once', 'ฝึก 1 รอบ') + key('all', 'ฝึกจนจบ') + key('new', 'ทายผลใหม่') + key('again', 'เริ่มใหม่'),
  }, async (act) => {
    if (act === 'again') { busy = false; round = 0; next = 0; find(box, '.coming').innerHTML = ''; await play(box, 300, () => {}); draw(lines[0]); tell(); return; }
    if (busy) return;
    busy = true;
    if (act === 'new') await guess();
    else if (round < done) { find(box, '.coming').innerHTML = ''; do { const from = line; if (!await play(box, 650, (t) => draw(from.map((v, i) => mix(v, lines[round + 1][i], t)) as Line))) return; round++; tell(); } while (act === 'all' && round < done); }
    busy = false;
  });
  const misses = box.querySelectorAll('.miss');
  function draw(l: Line) {
    line = l;
    find(box, '.halves').setAttribute('transform', turned(l));
    points.forEach((point, i) => misses[i].classList.toggle('on', side(l, point) !== labels[i]));
  }
  function tell() {
    const wrong = points.filter((p, i) => side(line, p) !== labels[i]).length;
    set(box, 'round', `${round} รอบ`); set(box, 'wrong', `${wrong} จาก 20`);
    say(box, round === 0 ? 'เส้นเริ่มจากการเดา วงแดงคือผลที่ทายผิด ลองกดฝึก' : round < done ? 'เส้นขยับไปทางที่ทำให้ผิดน้อยลง' : 'เส้นแทบไม่ขยับแล้ว เส้นนี้คือโมเดล ลองให้มันทายผลใหม่');
  }
  async function guess() {
    const [x, y, ripe] = COMING[next++ % COMING.length], at = find<SVGGElement>(box, '.coming'), yes = side(line, [x, y]);
    at.innerHTML = mango(0, 0, 'unknown', 1.25);
    if (!await play(box, 700, (t) => at.setAttribute('transform', `translate(${soft(x)} ${mix(-20, yellow(y), t)})`))) return;
    at.innerHTML = mango(0, 0, yes ? 'ripe' : 'green', 1.25);
    say(box, `ผลใหม่ตกฝั่ง${yes ? 'สุก' : 'ดิบ'} โมเดลจึงทายว่า${yes ? 'สุก' : 'ดิบ'} ${yes === !!ripe ? 'ผ่าดูแล้วถูก' : 'ผ่าดูแล้วผิด'}`);
  }
  draw(line); tell();
}

/* 2. Tilt a line until it sits as close to the prices as it can. */
const PRICES: Point[] = [[210, 19], [250, 27], [290, 26], [320, 35], [360, 34], [400, 43], [440, 44], [480, 53]];
function price(box: HTMLElement) {
  const X = (g: number) => 40 + (g - 180) * 1.02, Y = (b: number) => 206 - (b - 5) * 3.4, mx = PRICES.reduce((s, p) => s + p[0], 0) / 8, my = PRICES.reduce((s, p) => s + p[1], 0) / 8;
  const at = (tilt: number) => (g: number) => my + (tilt / 1000) * (g - mx), best = Array.from({ length: 301 }, (_, i) => i - 60).reduce((m, t) => (away(PRICES, at(t)) < away(PRICES, at(m)) ? t : m));
  lay(box, {
    label: 'น้ำหนักกับราคามะม่วง 8 ผล และเส้นทายราคา', height: 236,
    drawing: `${axes('หนักขึ้น', 'แพงขึ้น', 210)}<path class="gaps"/><path class="border"/>${PRICES.map(([g, b]) => mango(X(g), Y(b), 'ripe', .9)).join('')}`,
    numbers: number('off', 'ทายพลาดเฉลี่ย') + number('guess', 'ผลหนัก 450 กรัม'),
    controls: `<label class="slide"><span>หมุนเส้น</span><input type="range" min="-60" max="240" value="-20"></label>${key('best', 'ให้เครื่องหา')}`,
  }, async () => { const from = Number(slide.value); if (await play(box, 1400, (t) => draw(mix(from, best, t)))) say(box, 'เครื่องลองขยับเส้นแล้วเก็บเส้นที่พลาดน้อยที่สุด นี่คือสิ่งที่เรียกว่าการฝึก'); });
  const slide = find<HTMLInputElement>(box, 'input');
  slide.oninput = () => { const v = Number(slide.value); void play(box, 1, () => draw(v)); say(box, Math.abs(v - best) < 8 ? 'ใกล้ที่สุดแล้ว ขยับต่อจะพลาดมากขึ้น' : 'เส้นประคือระยะที่ทายพลาด หมุนให้เส้นประสั้นที่สุด'); };
  function draw(tilt: number) {
    const y = at(tilt);
    slide.value = String(tilt);
    find(box, '.border').setAttribute('d', `M${X(185)} ${Y(y(185))}L${X(515)} ${Y(y(515))}`);
    find(box, '.gaps').setAttribute('d', PRICES.map(([g, b]) => `M${X(g)} ${Y(b)}V${Y(y(g))}`).join(''));
    set(box, 'off', `${away(PRICES, y).toFixed(1)} บาท`); set(box, 'guess', `ทายว่า ${y(450).toFixed(0)} บาท`);
  }
  draw(-20); say(box, 'เส้นประคือระยะที่ทายพลาด หมุนให้เส้นประสั้นที่สุด');
}

/* 3. Shops fall into groups without anybody naming them. */
function group(box: HTMLElement) {
  let centres = CENTRES, owner: number[] = [], moving = false, round = 0;
  lay(box, {
    label: 'ร้านค้า 18 ร้านวางตามปริมาณที่ซื้อและความบ่อย', height: 236,
    drawing: `${axes('ซื้อทีละมาก', 'ซื้อบ่อย', 210)}<g class="ties"></g><g class="shops"></g><g class="centres"></g>`,
    controls: key('next', 'ขั้นต่อไป') + key('again', 'เริ่มใหม่'),
  }, async (act) => {
    if (act === 'again') { centres = CENTRES; owner = []; moving = false; round = 0; await play(box, 1, () => {}); draw(centres); say(box, 'ไม่มีใครบอกว่าร้านไหนอยู่กลุ่มไหน วงใหญ่สามวงเริ่มจากการเดา'); return; }
    if (!moving) {
      const now = nearest(SHOPS, centres), same = now.join() === owner.join();
      owner = now; moving = !same; draw(centres);
      say(box, same ? 'ไม่มีร้านไหนย้ายกลุ่มแล้ว จบ ส่วนแต่ละกลุ่มคือลูกค้าแบบไหน คนต้องดูแล้วตั้งชื่อเอง' : 'ทุกร้านเข้ากลุ่มกับวงใหญ่ที่ใกล้ที่สุด');
      return;
    }
    const from = centres, to = middle(SHOPS, owner, centres);
    moving = false; centres = to; round++;
    say(box, `วงใหญ่ย้ายไปอยู่กลางกลุ่มของตัวเอง (รอบที่ ${round})`);
    await play(box, 800, (t) => draw(from.map(([x, y], i): Point => [mix(x, to[i][0], t), mix(y, to[i][1], t)])));
  });
  function draw(c: Point[]) {
    find(box, '.ties').innerHTML = owner.map((o, i) => `<path class="group-${o}" d="M${SHOPS[i]}L${c[o]}"/>`).join('');
    find(box, '.shops').innerHTML = marks(SHOPS, owner);
    find(box, '.centres').innerHTML = marks(c, [0, 1, 2], 1.9);
  }
  draw(centres); say(box, 'ไม่มีใครบอกว่าร้านไหนอยู่กลุ่มไหน วงใหญ่สามวงเริ่มจากการเดา');
}

/* 4. A robot finds out which way pays best. */
const WAYS = { short: [[0, 2], [1, 2], [2, 2], [3, 2], [4, 2], [5, 2]], long: [[0, 2], [0, 1], [0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0], [5, 1], [5, 2]] } satisfies Record<string, Point[]>;
function robot(box: HTMLElement) {
  const at = ([c, r]: Point): Point => [52 + c * 59, 42 + r * 59], boxes = ['2,2', '4,2'];
  let fine = 4, scores: Partial<Record<'short' | 'long', number>> = {};
  lay(box, {
    label: 'หุ่นยนต์เดินบนตารางไปที่รถ ทางตรงมีลังขวางสองใบ ทางอ้อมไม่มี', height: 212,
    drawing: `${floor(6, 3, at)}<path class="trail"/>${truck(at([5, 2]))}${crate(at([2, 2]))}${crate(at([4, 2]))}<g class="robot">${BOT}<text class="float" y="-22" text-anchor="middle"></text></g>`,
    numbers: number('now', 'คะแนนตอนนี้') + number('short', 'ทางตรง') + number('long', 'ทางอ้อม'),
    controls: keys('เลือกทาง', [['go-short', 'เดินทางตรง'], ['go-long', 'เดินทางอ้อม']]) + keys('ชนลังเสียกี่คะแนน', [['fine-4', 'ชนเสีย 4'], ['fine-1', 'ชนเสีย 1']]),
  }, async (act) => {
    if (act.startsWith('fine')) { fine = Number(act.at(-1)); scores = {}; await play(box, 1, () => {}); reset(); return; }
    const name = act === 'go-short' ? 'short' : 'long', way = WAYS[name];
    let score = 0, hits = 0;
    press(box, ['go-short', 'go-long'], act); find(box, '.trail').setAttribute('d', ''); say(box, 'เดินเสียก้าวละ 1 คะแนน');
    for (let i = 1; i < way.length; i++) {
      const [x, y] = at(way[i - 1]), [u, v] = at(way[i]), hit = boxes.includes(way[i].join());
      float.textContent = '';
      if (!await play(box, 330, (t) => bot.setAttribute('transform', `translate(${mix(x, u, t) + (hit && t > .5 && t < 1 ? Math.sin(t * 40) * 4 : 0)} ${mix(y, v, t) - (i === way.length - 1 ? 20 * t : 0)})`))) return;
      hits += Number(hit); score -= 1 + (hit ? fine : 0); set(box, 'now', String(score)); float.textContent = hit ? `−${1 + fine}` : '−1';
      find(box, '.trail').setAttribute('d', `M${way.slice(0, i + 1).map(at).join('L')}`);
    }
    score += 20; scores[name] = score; float.textContent = '+20'; set(box, 'now', String(score)); show();
    const sum = `20 − ${way.length - 1}${hits ? ` − ${hits * fine}` : ''} = ${score}`;
    say(box, scores.short === undefined || scores.long === undefined ? `ถึงรถแล้วได้ 20 รวม ${sum} ลองอีกทางแล้วเทียบกัน` : `รวม ${sum} ครั้งต่อไปหุ่นยนต์จะเลือก${scores.short > scores.long ? 'ทางตรง' : 'ทางอ้อม'} เพราะได้คะแนนรวมมากกว่า`);
  });
  const bot = find<SVGGElement>(box, '.robot'), float = find<SVGTextElement>(box, '.float');
  const show = () => { for (const n of ['short', 'long'] as const) set(box, n, scores[n] === undefined ? '?' : String(scores[n])); };
  function reset() {
    press(box, ['fine-4', 'fine-1'], `fine-${fine}`); press(box, ['go-short', 'go-long'], ''); bot.setAttribute('transform', `translate(${at([0, 2])})`); float.textContent = ''; find(box, '.trail').setAttribute('d', ''); set(box, 'now', '0'); show();
    say(box, 'หุ่นยนต์ยังไม่รู้ว่าทางไหนดี ต้องลองเดินก่อน');
  }
  reset();
}

/* 5. The same fruit drawn with a curve that is too plain, about right, and too clever. */
const FRESH: Point[] = [[-.86, 2.7], [-.57, 4.6], [-.28, 5.5], [.28, 7.6], [.57, 7.3], [.87, 6.9]];
function bend(box: HTMLElement) {
  const shapes = { plain: curve(OLD, 1), right: curve(OLD, 2), clever: curve(OLD, 7) };
  let name: keyof typeof shapes = 'plain', now = DAYS.map(shapes.plain), fresh = false;
  const words = { plain: 'เส้นตรงงอไม่ได้ เลยพลาดทั้งผลเก่าและผลใหม่', right: 'เส้นโค้งไม่ผ่านทุกผล แต่จับเรื่องหลักได้ว่าหวานขึ้นแล้วค่อยลดลง', clever: 'เส้นผ่านผลเก่าครบทุกผล แต่เหวี่ยงไปมาระหว่างผล พอเจอผลใหม่จึงพลาด' };
  lay(box, {
    label: 'ความหวานตามจำนวนวันหลังเก็บ พร้อมเส้นที่โมเดลเรียนได้', height: 236,
    drawing: `<clipPath id="bend-clip"><path d="M36 4H396V210H36Z"/></clipPath>${axes('วันหลังเก็บ', 'หวานขึ้น', 210)}<g clip-path="url(#bend-clip)"><path class="gaps"/><path class="border"/></g>${OLD.map(([x, y]) => mango(day(x), sweet(y), 'ripe', .82)).join('')}<g class="fresh">${FRESH.map(([x, y]) => mango(day(x), sweet(y), 'unknown', .82)).join('')}</g>`,
    numbers: number('old', 'พลาดกับผลที่ใช้ฝึก') + number('new', 'พลาดกับผลใหม่'),
    controls: keys('ความซับซ้อนของโมเดล', [['plain', 'ง่ายไป'], ['right', 'พอดี'], ['clever', 'ซับซ้อนไป']]) + key('fresh', 'ลองกับผลใหม่'),
  }, async (act) => {
    if (act === 'fresh') { fresh = !fresh; draw(); return; }
    name = act as typeof name;
    const from = now, to = DAYS.map(shapes[name]);
    draw();
    await play(box, 900, (t) => { now = from.map((v, i) => mix(v, to[i], t)); line(); });
  });
  function line() { find(box, '.border').setAttribute('d', along(now)); }
  function draw() {
    press(box, ['plain', 'right', 'clever'], name); find(box, '[data-act=fresh]').setAttribute('aria-pressed', String(fresh)); find(box, '.fresh').classList.toggle('on', fresh);
    find(box, '.gaps').setAttribute('d', (fresh ? FRESH : OLD).map(([x, y]) => `M${day(x)} ${sweet(y)}V${sweet(shapes[name](x))}`).join(''));
    set(box, 'old', away(OLD, shapes[name]).toFixed(1)); set(box, 'new', fresh ? away(FRESH, shapes[name]).toFixed(1) : '?');
    say(box, fresh ? words[name] : name === 'clever' ? 'พลาดเป็นศูนย์ ดูเหมือนเก่งที่สุด ลองกดดูกับผลใหม่' : 'ตัวเลขนี้มาจากผลที่ใช้ฝึก ยังไม่ได้ลองกับผลใหม่');
  }
  line(); draw();
}

/* 6. Each part takes its turn as the check. */
function folds(box: HTMLElement) {
  const scores = [80, 84, 78, 86], X = (i: number) => 12 + i * 74;
  let round = 0;
  lay(box, {
    label: 'ข้อมูลสี่ส่วนสลับกันเป็นชุดตรวจ และ test set ที่แยกไว้ต่างหาก', height: 184,
    drawing: `<path class="tray" d="M4 96H304V160H4Z"/><text x="154" y="178" text-anchor="middle">ช่องตรวจ</text>${scores.map((_, i) => `<g class="part" transform="translate(${X(i)} 14)"><rect width="66" height="52" rx="8"/><text x="33" y="32" text-anchor="middle">ส่วน ${i + 1}</text></g>`).join('')}<g class="locked" transform="translate(322 14)"><rect width="70" height="146" rx="8"/><path d="M27 62V54a8 8 0 0 1 16 0V62M23 62H47V80H23Z"/><text x="35" y="102" text-anchor="middle">Test</text><text x="35" y="122" text-anchor="middle">ห้ามเปิด</text></g>`,
    numbers: scores.map((_, i) => number(`r${i}`, `รอบ ${i + 1}`)).join('') + number('mean', 'เฉลี่ย'),
    controls: key('next', 'รอบต่อไป') + key('again', 'เริ่มใหม่'),
  }, async (act) => {
    const before = round;
    if (act === 'again') round = 0; else if (round < 4) round++; else return;
    for (let i = 0; i < 4; i++) set(box, `r${i}`, i < round ? `${scores[i]}%` : '–');
    set(box, 'mean', round === 4 ? '82%' : '–');
    say(box, round === 0 ? start : round === 4 ? 'ทุกส่วนได้เป็นชุดตรวจครบแล้ว เฉลี่ยได้ 82% เชื่อได้มากกว่าดูแค่รอบเดียว' : `รอบนี้ฝึกใหม่ด้วยสามส่วนบน แล้วตรวจกับส่วนที่ ${round}`);
    await play(box, 600, (t) => parts.forEach((p, i) => { const was = i === before - 1 ? 1 : 0, is = i === round - 1 ? 1 : 0; p.setAttribute('transform', `translate(${X(i)} ${14 + 88 * mix(was, is, t)})`); p.classList.toggle('on', !!is); }));
  });
  const parts = box.querySelectorAll('.part'), start = 'แบ่งข้อมูลที่ใช้พัฒนาเป็นสี่ส่วน ส่วน test แยกไว้ต่างหากตั้งแต่แรก';
  for (let i = 0; i < 4; i++) set(box, `r${i}`, '–');
  set(box, 'mean', '–'); say(box, start);
}

/* 7. Move the limit and watch the two kinds of mistake trade places. */
function limit(box: HTMLElement) {
  const percent = (a: number, b: number) => (b ? `${Math.round(a / b * 100)}%` : 'ไม่มีให้คิด');
  lay(box, {
    label: 'มะม่วง 20 ผลเรียงตามความมั่นใจของโมเดลว่าเน่า มีเส้นเกณฑ์คัดออก', height: 206,
    drawing: `<rect class="out" y="8" height="170" rx="6"/>${belt}`,
    numbers: number('tp', 'เน่า คัดออก (TP)') + number('fn', 'เน่า หลุดไป (FN)') + number('fp', 'ดี โดนคัด (FP)') + number('tn', 'ดี ผ่าน (TN)') + number('precision', 'Precision') + number('recall', 'Recall') + number('accuracy', 'Accuracy'),
    controls: '<label class="slide"><span>เกณฑ์คัดออก</span><input type="range" min="2" max="96" value="50"></label>',
  }, () => {});
  const slide = find<HTMLInputElement>(box, 'input');
  slide.oninput = draw;
  function draw() {
    const v = Number(slide.value), { tp, fn, fp, tn } = tally(ROTTEN, GOOD, v);
    find(box, '.border').setAttribute('d', `M${sure(v)} 8V178`);
    const out = find(box, '.out'); out.setAttribute('x', String(sure(v))); out.setAttribute('width', String(Math.max(0, 394 - sure(v))));
    for (const m of box.querySelectorAll<SVGElement>('.mango')) m.classList.toggle('miss-fruit', (Number(m.dataset.v) >= v) !== m.classList.contains('rotten'));
    for (const [name, n] of Object.entries({ tp, fn, fp, tn })) set(box, name, String(n));
    set(box, 'precision', percent(tp, tp + fp)); set(box, 'recall', percent(tp, tp + fn)); set(box, 'accuracy', percent(tp + tn, 20));
    say(box, v <= 27 ? 'เกณฑ์ต่ำ คัดออกง่าย จับเน่าได้ครบ แต่ทิ้งผลดีไปด้วย' : v > 63 ? 'เกณฑ์สูง คัดเฉพาะที่มั่นใจมาก ไม่ทิ้งผลดีเลย แต่ผลเน่าหลุดไปหลายผล' : 'ผลที่มีวงคือทายผิด ลองเลื่อนไปซ้ายสุดและขวาสุดแล้วดูสองค่านี้สวนทางกัน');
  }
  draw();
}

/* 8. Round the loop until the model is good enough to use. */
const STOPS = { ready: [64, 74], fit: [200, 74], check: [336, 74], test: [336, 176], use: [200, 176] } satisfies Record<string, Point>;
const TRIP: [stop: keyof typeof STOPS, text: string][] = [
  ['ready', 'เก็บรูปและข้อมูลมะม่วง ลบผลที่จดผิด แล้วแบ่งเป็นสามชุด'], ['fit', 'รอบแรก ฝึกด้วย training set'], ['check', 'ลองกับ validation set ถูก 82% ตั้งเกณฑ์ไว้ 90% จึงยังไม่ผ่าน'],
  ['fit', 'ดูผลที่ทายผิด พบว่าผิดกับรูปที่ถ่ายตอนเย็น เลยเพิ่มรูปแบบนั้นแล้วฝึกใหม่'], ['check', 'ลองอีกรอบ ถูก 93% ผ่านเกณฑ์แล้ว'], ['test', 'เปิด test set ครั้งเดียว ถูก 91% ใกล้กับที่คาดไว้'],
  ['use', 'เอาไปใช้ที่สายพานจริง เรียกว่า deployment แต่ละผลที่ทายเรียกว่า inference'], ['ready', 'สวนเริ่มปลูกพันธุ์ใหม่ ทายผิดบ่อยขึ้น จึงเก็บข้อมูลเพิ่มแล้ววนใหม่'],
];
function loop(box: HTMLElement) {
  const names = { ready: 'เตรียมข้อมูล', fit: 'ฝึก', check: 'ตรวจ', test: 'วัดจริง', use: 'ใช้งาน' };
  let at = 0;
  lay(box, {
    label: 'วงจรเตรียมข้อมูล ฝึก ตรวจ วัดจริง และใช้งาน', height: 216,
    drawing: `<path class="road" d="M64 74H336V176H200M200 176H64V74M336 50C310 6 226 6 204 46"/><path class="heads" d="m128 68 8 6-8 6M264 68l8 6-8 6M330 120l6 8 6-8M272 170l-8 6 8 6M58 130l6-8 6 8M203 36v11l9-6"/><text x="284" y="38" text-anchor="middle" class="back">ฝึกใหม่</text>${Object.entries(STOPS).map(([id, [x, y]]) => `<g class="stop" data-stop="${id}" transform="translate(${x} ${y})"><rect x="-50" y="-19" width="100" height="38" rx="9"/><text y="6" text-anchor="middle">${names[id as keyof typeof names]}</text></g>`).join('')}<g class="token">${mango(0, 0, 'ripe', 1.1)}</g>`,
    controls: key('next', 'ขั้นต่อไป') + key('again', 'เริ่มใหม่'),
  }, async (act) => {
    const from = at;
    at = act === 'again' ? 0 : (at + 1) % TRIP.length;
    show();
    const [x, y] = STOPS[TRIP[from][0]], [u, v] = STOPS[TRIP[at][0]], back = TRIP[from][0] === 'check' && TRIP[at][0] === 'fit', corner = TRIP[from][0] === 'use';
    await play(box, 850, (t) => token.setAttribute('transform', corner && act !== 'again' ? `translate(${mix(x, u, Math.min(1, t * 2))} ${mix(y, v, Math.max(0, t * 2 - 1)) - 30})` : `translate(${mix(x, u, t)} ${mix(y, v, t) - 30 - (back ? Math.sin(t * Math.PI) * 30 : 0)})`));
  });
  const token = find<SVGGElement>(box, '.token');
  function show() {
    for (const s of box.querySelectorAll<SVGElement>('.stop')) s.classList.toggle('on', s.dataset.stop === TRIP[at][0]);
    find(box, '.back').classList.toggle('on', at === 3);
    say(box, TRIP[at][1]);
  }
  show(); token.setAttribute('transform', 'translate(64 44)');
}

figures('ml-figure', { learn, price, group, robot, bend, folds, limit, loop });
