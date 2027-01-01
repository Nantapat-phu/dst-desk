import { useEffect, useId, useRef, useSyncExternalStore, type ReactNode } from 'react';
import { analyse, count, isRight, isShown, questionsOf, type Kind, type Question, type Run } from '../lib/quiz';
import { get, initial, setInstant, setRun, subscribe } from '../lib/store';

export const useStore = () => useSyncExternalStore(subscribe, get, () => initial);

const Icon = ({ label, path, tone }: { label: string; path: string; tone?: string }) => (
  <svg className={tone} role="img" aria-label={label} width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d={path} /></svg>
);
const TICK = 'm4.5 12.5 5 5L20 6.5', CROSS = 'M6 6l12 12M18 6 6 18';
/** data-astro-reload lets the browser itself move to a topic on this page. */
const Read = ({ topic, url }: { topic: string; url: string }) => <a className="link" href={url} data-astro-reload={url.startsWith('#') || undefined}>Read: {topic}</a>;

/** Markup from question-pictures.ts, never from a visitor. */
const Drawing = ({ markup }: { markup?: string }) => markup && <div className="picture" lang="th" dangerouslySetInnerHTML={{ __html: markup }} />;

export function AnswerMode() {
  const { instant } = useStore(), id = useId();
  return (
    <aside className="mode">
      <h2 className="heading-small" id={id}>Show answers</h2>
      <div role="group" aria-labelledby={id}>
        <button type="button" className="key" aria-pressed={instant} onClick={() => setInstant(true)}>After each question</button>
        <button type="button" className="key" aria-pressed={!instant} onClick={() => setInstant(false)}>All at the end</button>
      </div>
      <p className="tip">Press A to D to answer, arrow keys to move</p>
    </aside>
  );
}

/** Number keys for every question. The colour tells answered, right and wrong, and so does the label. */
export function Numbers({ name, run, all }: { name: string; run: Run; all: Question[] }) {
  const { instant } = useStore(), list = questionsOf(run, all), left = list.filter((x) => run.answers[x.id] === undefined).length;
  return (
    <div>
      <h2 className="heading-small">{left ? `${count(left, 'question')} left` : 'All answered'}</h2>
      <div className="numbers">
        {list.map((x, i) => {
          const state = isShown(run, x.id, instant) ? (isRight(run, x) ? 'correct' : 'wrong') : run.answers[x.id] !== undefined ? 'answered' : 'not answered';
          return <button key={x.id} type="button" className={`key ${state === 'not answered' ? '' : state}`} aria-label={`Question ${i + 1}, ${state}`} aria-current={i === run.at ? 'step' : undefined} onClick={() => setRun(name, { ...run, at: i })}>{i + 1}</button>;
        })}
      </div>
    </div>
  );
}

export function Ask({ name, run, all, send, onSend }: { name: string; run: Run; all: Question[]; send?: string; onSend: () => void }) {
  const { instant } = useStore(), box = useRef<HTMLElement>(null);
  const list = questionsOf(run, all), x = list[run.at], shown = isShown(run, x.id, instant), mine = run.answers[x.id], last = run.at === list.length - 1;
  const go = (at: number) => { if (list[at]) setRun(name, { ...run, at }); };
  const answer = (i: number) => { if (!shown && i < x.options.length) setRun(name, { ...run, answers: { ...run.answers, [x.id]: i } }); };

  useEffect(() => {
    const press = (e: KeyboardEvent) => {
      // a chapter holds two quizzes and only one of them is on show
      if (e.metaKey || e.ctrlKey || e.altKey || !box.current?.getClientRects().length || document.querySelector('dialog[open]') || (e.target as Element).closest?.('input, textarea')) return;
      const letter = ['KeyA', 'KeyB', 'KeyC', 'KeyD'].indexOf(e.code); // the place on the keyboard, so a Thai layout works too
      if (letter >= 0) answer(letter);
      else if (e.key === 'ArrowRight') go(run.at + 1);
      else if (e.key === 'ArrowLeft') go(run.at - 1);
    };
    addEventListener('keydown', press);
    return () => removeEventListener('keydown', press);
  });

  return (
    <section className="quiz-body" ref={box}>
      <div className="count">
        <p>Question {run.at + 1} of {list.length}</p>
        <p role="status">{shown && (mine === x.answer ? <b className="good">Correct</b> : <b className="bad">Not quite, it is {'ABCD'[x.answer]}</b>)}</p>
      </div>
      <h2 className="question" lang="th">{x.q}</h2>
      <Drawing markup={x.picture} />
      <div className="options" lang="th">
        {x.options.map((text, i) => {
          const right = shown && i === x.answer, wrong = shown && i === mine && !right;
          return (
            <button key={i} type="button" className={`option ${right ? 'right' : wrong ? 'wrong' : shown ? 'dim' : ''}`} aria-pressed={i === mine} aria-disabled={shown} onClick={() => answer(i)}>
              <kbd>{'ABCD'[i]}</kbd>
              <span>{text}{right && <small>{x.why}</small>}</span>
              {right && <Icon label="Right answer" path={TICK} />}
              {wrong && <Icon label="Your answer, wrong" path={CROSS} />}
            </button>
          );
        })}
      </div>
      <div className="buttons">
        <button type="button" className="key" disabled={run.at === 0} onClick={() => go(run.at - 1)}>Previous</button>
        <button type="button" className="button" onClick={() => (last ? onSend() : go(run.at + 1))}>{last ? send ?? (instant ? 'See results' : 'Check answers') : 'Next question'}</button>
        {shown && <Read topic={x.topic} url={x.read} />}
      </div>
    </section>
  );
}

const verdict = { Solid: 'good', 'Almost there': 'fair', 'Read again': 'bad' };

export function Result({ run, all, kind, extra, retry, children }: { run: Run; all: Question[]; kind: Kind; extra?: Parameters<typeof analyse>[3]; retry: (ids: string[]) => void; children?: ReactNode }) {
  const list = questionsOf(run, all), missed = list.filter((x) => !isRight(run, x)), { rows, facts } = analyse(run, all, kind, extra), top = useRef<HTMLHeadingElement>(null);
  const handedIn = useRef(false);
  useEffect(() => { if (!handedIn.current && top.current?.getClientRects().length) { handedIn.current = true; scrollTo({ top: 0, behavior: 'instant' }); top.current.focus({ preventScroll: true }); } }, []);
  const advice = kind === 'pre'
    ? missed.length ? 'หัวข้อที่พลาดมีเครื่องหมายไว้ในสารบัญของสรุปแล้ว อ่านตรงนั้นให้ละเอียดหน่อย' : 'รู้อยู่แล้วทุกข้อ จะอ่านผ่าน ๆ หรือข้ามไป Post-test เลยก็ได้'
    : missed.length ? 'อ่านหัวข้อที่พลาดอีกรอบ แล้วกลับมาทำเฉพาะข้อที่ผิด' : 'ถูกครบทุกข้อ';
  return (
    <section className="quiz-body result">
      <h2 className="score-line" ref={top} tabIndex={-1}><b>{run.result!.right}</b> <span>of {list.length} correct</span></h2>
      <p className="advice" lang="th">{advice}</p>
      <div className="buttons">
        {kind === 'pre' && <a className="button" href="#summary" data-astro-reload>Read the summary</a>}
        {kind !== 'pre' && missed.length > 0 && <button type="button" className="button" onClick={() => retry(missed.map((x) => x.id))}>Retry {missed.length} missed</button>}
        {children}
      </div>

      <section className="analysis">
        <h2>Analysis</h2>
        <dl lang="th">{facts.map(([label, values]) => <div key={label}><dt>{label}</dt><dd>{values.map((v, i) => <span key={i}>{v}</span>)}</dd></div>)}</dl>
        <ul>
          {rows.map((r, n) => (
            <li key={n}>
              <div className="topic">
                <b>{r.title}</b>{r.course && <small>{r.course}</small>}
                {r.read.length > 0 && <span className="reads">{r.read.map((x) => <Read key={x.url} {...x} />)}</span>}
              </div>
              <span className="cells" aria-hidden="true">{r.cells.map((c, i) => <i key={i} className={c} />)}</span>
              <span className="tally"><b>{r.right} of {r.cells.length}</b>{r.before && <small>Pre-test {r.before[0]} of {r.before[1]}</small>}</span>
              <span className={`verdict ${verdict[r.state]}`}>{r.state}</span>
            </li>
          ))}
        </ul>
      </section>

      <h2>All answers</h2>
      <ol className="review">
        {list.map((x) => {
          const good = isRight(run, x), mine = run.answers[x.id];
          return (
            <li key={x.id}>
              {good ? <Icon label="Correct" path={TICK} tone="good" /> : <Icon label="Wrong" path={CROSS} tone="bad" />}
              <div>
                <h3 lang="th">{x.q}</h3>
                <Drawing markup={x.picture} />
                <dl>{!good && <><dt>Your answer</dt><dd lang="th">{x.options[mine] ?? 'Not answered'}</dd></>}<dt>Answer</dt><dd lang="th"><b>{x.options[x.answer]}</b></dd></dl>
                <p lang="th">{x.why}</p>
                {!good && <Read topic={x.topic} url={x.read} />}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
