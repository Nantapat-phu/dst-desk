/** Answers and exam settings. They live in memory: links keep them, a refresh clears them. */
import { fresh, isShown, mark, pick, type Question, type Run } from './quiz';

interface State {
  /** Show each answer right after it is given, instead of all at the end. */
  instant: boolean;
  runs: Record<string, Run>;
  exam: { open: boolean; courses?: string[]; size: number; minutes: number; startedAt: number; /** Seconds, once handed in. */ used: number };
}
export const initial: State = { instant: false, runs: {}, exam: { open: false, size: 10, minutes: 10, startedAt: 0, used: 0 } };

let state = initial;
const listeners = new Set<() => void>();
export const get = () => state;
export const subscribe = (run: () => void) => { listeners.add(run); return () => { listeners.delete(run); }; };
const set = (change: Partial<State>) => { state = { ...state, ...change }; listeners.forEach((run) => run()); };

export const setRun = (key: string, run: Run) => set({ runs: { ...state.runs, [key]: run } });
export const setExam = (change: Partial<State['exam']>) => set({ exam: { ...state.exam, ...change } });

export function setInstant(instant: boolean) {
  // what has been shown stays shown
  const runs = Object.fromEntries(Object.entries(state.runs).map(([key, run]) => [key, { ...run, shown: Object.fromEntries(run.ids.filter((id) => isShown(run, id, state.instant)).map((id) => [id, true as const])) }]));
  set({ instant, runs });
}

export const secondsUsed = () => Math.floor((Date.now() - state.exam.startedAt) / 1000);
export function startExam(ids: string[], size = ids.length) {
  setRun('exam', fresh(pick(ids, size)));
  setExam({ open: true, startedAt: Date.now(), used: 0 });
}
export function finishExam(all: Question[]) {
  const limit = state.exam.minutes * 60, used = secondsUsed();
  setExam({ used: limit ? Math.min(used, limit) : used });
  setRun('exam', mark(state.runs.exam, all));
}
