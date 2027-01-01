/** Pictures inside a chapter that move when pressed, such as <ml-figure name="learn"></ml-figure>. */
export function figures(tag: string, all: Record<string, (box: HTMLElement) => void>): void {
  if (customElements.get(tag)) return;
  customElements.define(tag, class extends HTMLElement {
    connectedCallback() { if (!this.childElementCount) all[this.getAttribute('name') ?? '']?.(this); }
  });
}

export const find = <T extends Element = HTMLElement>(box: Element, css: string) => box.querySelector<T>(css)!;
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const key = (act: string, text: string) => `<button type="button" class="key" data-act="${act}">${text}</button>`;
export const keys = (label: string, list: [act: string, text: string][]) => `<div class="keys" role="group" aria-label="${label}">${list.map(([act, text]) => key(act, text)).join('')}</div>`;
export const number = (name: string, label: string) => `<div><dt>${label}</dt><dd data-number="${name}"></dd></div>`;

interface Parts { label: string; height: number; drawing: string; controls: string; numbers?: string }
/** A drawing 400 wide, a line that says what just happened, and the keys. */
export function lay(box: HTMLElement, { label, height, drawing, controls, numbers }: Parts, act: (name: string) => void) {
  box.innerHTML = `<svg viewBox="0 0 400 ${height}" role="img" aria-label="${label}">${drawing}</svg>${numbers ? `<dl class="numbers-row">${numbers}</dl>` : ''}<p class="say" aria-live="polite"></p><div class="controls">${controls}</div>`;
  box.addEventListener('click', (e) => {
    const name = (e.target as Element).closest<HTMLElement>('[data-act]')?.dataset.act;
    if (name) act(name);
  });
}
export const say = (box: HTMLElement, text: string) => { find(box, '.say').textContent = text; };
export const set = (box: HTMLElement, name: string, value: string) => { find(box, `[data-number="${name}"]`).textContent = value; };
/** Marks the chosen keys of a group. */
export function press(box: HTMLElement, group: string[], chosen: string) {
  for (const name of group) find(box, `[data-act="${name}"]`).setAttribute('aria-pressed', String(name === chosen));
}

const turns = new WeakMap<HTMLElement, number>();
/** Calls step with 0 to 1 over the time given. Resolves to false when a newer play on the same box took over. Less motion asked for: straight to the end. */
export function play(box: HTMLElement, ms: number, step: (t: number) => void): Promise<boolean> {
  const turn = (turns.get(box) ?? 0) + 1;
  turns.set(box, turn);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { step(1); return Promise.resolve(true); }
  return new Promise((done) => {
    const from = performance.now();
    const frame = (now: number) => {
      if (turns.get(box) !== turn) return done(false);
      const t = Math.min(1, Math.max(0, (now - from) / ms));
      step(t * t * (3 - 2 * t));
      if (t < 1) requestAnimationFrame(frame); else done(true);
    };
    requestAnimationFrame(frame);
  });
}
