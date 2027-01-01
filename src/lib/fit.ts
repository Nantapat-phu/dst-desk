/** The sums behind the machine learning pictures. Everything shown there is worked out here, not typed in. */
export type Point = [x: number, y: number];
export type Line = [a: number, b: number, c: number];

export const side = ([a, b, c]: Line, [x, y]: Point) => a * x + b * y + c > 0;

/** Logistic regression by gradient descent. Returns the line after every round. */
export function train(points: Point[], labels: boolean[], start: Line, rounds: number, steps = 12, rate = 1.6): Line[] {
  const lines = [start];
  for (let r = 0; r < rounds; r++) {
    let [a, b, c] = lines[r];
    for (let s = 0; s < steps; s++) {
      let da = 0, db = 0, dc = 0;
      points.forEach(([x, y], i) => {
        const miss = 1 / (1 + Math.exp(-(a * x + b * y + c))) - Number(labels[i]);
        da += miss * x; db += miss * y; dc += miss;
      });
      const k = rate / points.length;
      a -= da * k; b -= db * k; c -= dc * k;
    }
    lines.push([a, b, c]);
  }
  return lines;
}

/** Least squares curve of the given degree, for x from -1 to 1. */
export function curve(points: Point[], degree: number): (x: number) => number {
  const n = degree + 1, rows = Array.from({ length: n }, (_, i) => [...Array.from({ length: n }, (_, j) => points.reduce((s, [x]) => s + x ** (i + j), 0)), points.reduce((s, [x, y]) => s + y * x ** i, 0)]);
  for (let i = 0; i < n; i++) {
    const best = rows.slice(i).reduce((m, row, k) => (Math.abs(row[i]) > Math.abs(rows[m][i]) ? k + i : m), i);
    [rows[i], rows[best]] = [rows[best], rows[i]];
    for (let j = 0; j < n; j++) if (j !== i) { const k = rows[j][i] / rows[i][i]; rows[j] = rows[j].map((v, c) => v - k * rows[i][c]); }
  }
  const w = rows.map((row, i) => row[n] / row[i]);
  return (x) => w.reduceRight((s, v) => s * x + v, 0);
}
export const away = (points: Point[], at: (x: number) => number) => points.reduce((s, [x, y]) => s + Math.abs(at(x) - y), 0) / points.length;

/** The centre nearest to each point. */
export const nearest = (points: Point[], centres: Point[]) => points.map(([x, y]) => centres.reduce((best, [cx, cy], i) => (Math.hypot(x - cx, y - cy) < Math.hypot(x - centres[best][0], y - centres[best][1]) ? i : best), 0));
/** Every centre moved to the middle of its own points. */
export const middle = (points: Point[], owner: number[], centres: Point[]) => centres.map((c, i): Point => {
  const own = points.filter((_, p) => owner[p] === i);
  return own.length ? [own.reduce((s, p) => s + p[0], 0) / own.length, own.reduce((s, p) => s + p[1], 0) / own.length] : c;
});

export interface Tally { tp: number; fn: number; fp: number; tn: number }
/** Counts for "positive when the score reaches the limit". */
export const tally = (yes: number[], no: number[], limit: number): Tally => {
  const tp = yes.filter((v) => v >= limit).length, fp = no.filter((v) => v >= limit).length;
  return { tp, fn: yes.length - tp, fp, tn: no.length - fp };
};
