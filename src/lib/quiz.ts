/** Marking, picking and analysing questions. Nothing here touches the page, so it can be tested on its own. */
export interface Question {
  id: string;
  q: string;
  /** Markup of the picture that goes with it. */
  picture?: string;
  options: string[];
  /** Place of the right option, from 0. */
  answer: number;
  why: string;
  topic: string;
  /** Address of the topic in its summary. */
  read: string;
  chapter: string;
  course: string;
}
export interface Run {
  ids: string[];
  at: number;
  answers: Record<string, number>;
  /** Questions whose answer has been shown. They stay locked. */
  shown: Record<string, true>;
  /** Set once the run is handed in. */
  result?: { right: number; missed: string[] };
}

export const fresh = (ids: string[]): Run => ({ ids, at: 0, answers: {}, shown: {} });
export const count = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;
export const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
export const isShown = (run: Run, id: string, instant: boolean) => !!run.shown[id] || (instant && run.answers[id] !== undefined);
export const isRight = (run: Run, x: Question) => run.answers[x.id] === x.answer;

/** The questions of a run, in its order. */
export function questionsOf(run: Run, all: Question[]): Question[] {
  const byId = new Map(all.map((x) => [x.id, x]));
  return run.ids.flatMap((id) => byId.get(id) ?? []);
}

export function mark(run: Run, all: Question[]): Run {
  const asked = questionsOf(run, all), wrong = asked.filter((x) => !isRight(run, x));
  return { ...run, result: { right: asked.length - wrong.length, missed: [...new Set(wrong.map((x) => x.read))] } };
}

/** Up to `size` ids in random order, without repeats. */
export function pick(ids: string[], size: number, random = Math.random): string[] {
  const left = [...ids];
  for (let i = left.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [left[i], left[j]] = [left[j], left[i]];
  }
  return left.slice(0, size);
}

export type Kind = 'pre' | 'post' | 'exam';
export interface Row {
  title: string;
  course?: string;
  right: number;
  cells: ('right' | 'wrong' | 'none')[];
  /** Same topic in the pre-test, as [right, asked]. */
  before?: [number, number];
  state: 'Solid' | 'Almost there' | 'Read again';
  read: { topic: string; url: string }[];
}

const groupBy = (list: Question[], key: (x: Question) => string) => [...Map.groupBy(list, key).values()];
const chapterOf = (x: Question) => x.read.split('#')[0];

/** One row per topic, or per chapter for an exam, and the facts worth saying first. */
export function analyse(run: Run, all: Question[], kind: Kind, extra: { before?: [Run, Question[]]; seconds?: number; limit?: number } = {}) {
  const exam = kind === 'exam', ids = new Set(run.ids), asked = all.filter((x) => ids.has(x.id)); // in the order of the chapters
  const before = extra.before?.[0].result && { run: extra.before[0], list: questionsOf(...extra.before) };
  const rows = groupBy(asked, exam ? chapterOf : (x) => x.read).map((list): Row => {
    const wrong = list.filter((x) => !isRight(run, x)), right = list.length - wrong.length, was = before ? before.list.filter((x) => x.read === list[0].read) : [];
    return {
      title: exam ? list[0].chapter : list[0].topic, course: exam ? list[0].course : undefined, right,
      cells: list.map((x) => (isRight(run, x) ? 'right' : run.answers[x.id] === undefined ? 'none' : 'wrong')),
      before: before && was.length ? [was.filter((x) => isRight(before.run, x)).length, was.length] : undefined,
      state: !wrong.length ? 'Solid' : right * 2 >= list.length ? 'Almost there' : 'Read again',
      read: groupBy(wrong, (x) => x.read).map(([x]) => ({ topic: x.topic, url: x.read })),
    };
  });

  const facts: [label: string, values: string[]][] = [], say = (label: string, values: string[]) => { if (values.length) facts.push([label, values]); };
  const best = rows.toSorted((a, b) => b.right / b.cells.length - a.right / a.cells.length), top = best[0], low = best.at(-1)!;
  if (exam && top.right / top.cells.length > low.right / low.cells.length) {
    const line = (r: Row) => [`${r.title} ถูก ${r.right} จาก ${r.cells.length}`];
    say('แม่นที่สุด', line(top));
    say('ควรอ่านซ้ำก่อน', line(low));
  } else {
    const names = (good: boolean) => groupBy(asked, (x) => x.read).filter((list) => list.every((x) => isRight(run, x)) === good).map(([x]) => x.topic);
    say(kind === 'pre' ? 'รู้อยู่แล้ว' : 'แม่นแล้ว', names(true));
    say(kind === 'pre' ? 'ตั้งใจอ่านตรงนี้' : 'ควรอ่านซ้ำ', names(false));
  }
  if (before && before.list.length === asked.length) {
    const up = asked.filter((x) => isRight(run, x)).length - before.run.result!.right;
    say('เทียบกับ Pre-test', [up > 0 ? `ถูกเพิ่มขึ้น ${up} ข้อ` : up < 0 ? `ถูกน้อยลง ${-up} ข้อ` : 'ถูกเท่าเดิม']);
  }
  if (extra.seconds !== undefined) say('เวลาที่ใช้', [`${clock(extra.seconds)}${extra.limit ? ` จาก ${clock(extra.limit)}` : ''} นาที เฉลี่ยข้อละ ${Math.round(extra.seconds / asked.length)} วินาที`]);
  const skipped = asked.filter((x) => run.answers[x.id] === undefined).length;
  if (skipped) say('ไม่ได้ตอบ', [`${skipped} ข้อ`]);
  return { rows, facts };
}
