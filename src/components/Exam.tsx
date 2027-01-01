import { useEffect, useId, useState, type ReactNode } from 'react';
import type { Course } from '../data/courses';
import { clock, count, type Question } from '../lib/quiz';
import { finishExam, secondsUsed, setExam, setInstant, startExam } from '../lib/store';
import { Picture, Stopwatch } from './Picture';
import { AnswerMode, Ask, Numbers, Result, useStore } from './Quiz';

type Pool = (Pick<Course, 'slug' | 'name' | 'theme'> & { questions: Question[] })[];

function Choice<T>({ title, options, value, onPick }: { title: string; options: [T, string][]; value: T; onPick: (value: T) => void }) {
  const id = useId();
  return (
    <div role="group" aria-labelledby={id}>
      <h3 id={id}>{title}</h3>
      <div className="keys">{options.map(([v, text]) => <button key={text} type="button" className="key" aria-pressed={v === value} onClick={() => onPick(v)}>{text}</button>)}</div>
    </div>
  );
}

const Top = ({ title, children }: { title: string; children?: ReactNode }) => <div className="top"><h1>{title}</h1>{children}</div>;

export default function Exam({ pool }: { pool: Pool }) {
  const { exam, runs, instant } = useStore(), run = exam.open ? runs.exam : undefined, all = pool.flatMap((c) => c.questions), running = !!run && !run.result, limit = exam.minutes * 60;
  const [seconds, setSeconds] = useState(0);

  // the time comes from the clock of the computer, so it stays true in a hidden tab and on other pages
  useEffect(() => {
    if (!running) return;
    const look = () => { const used = secondsUsed(); if (limit && used >= limit) finishExam(all); else setSeconds(used); };
    look();
    const timer = setInterval(look, 250);
    return () => clearInterval(timer);
  }, [running, limit, exam.startedAt]);

  if (!run) {
    const chosen = exam.courses ?? pool.filter((c) => c.questions.length).slice(0, 1).map((c) => c.slug);
    const ids = pool.filter((c) => chosen.includes(c.slug)).flatMap((c) => c.questions.map((x) => x.id));
    const toggle = (slug: string) => setExam({ courses: chosen.includes(slug as never) ? chosen.filter((s) => s !== slug) : [...chosen, slug] });
    return <>
      <Top title="Practice Exam"><p className="about" lang="th">สุ่มข้อจากวิชาที่เลือก และไม่เก็บคะแนนไว้</p></Top>
      <div className="columns set-up">
        <section className="choose">
          <h2 className="heading">Choose courses</h2>
          <div className="picks">
            {pool.toSorted((a, b) => Number(!a.questions.length) - Number(!b.questions.length)).map((c) => (
              <button key={c.slug} type="button" className={`pick theme-${c.theme}`} disabled={!c.questions.length} aria-pressed={chosen.includes(c.slug)} onClick={() => toggle(c.slug)}>
                <Picture name={c.slug} fit={[150, 120, 50, 12]} /><b>{c.name}</b><small>{c.questions.length ? count(c.questions.length, 'question') : 'No questions yet'}</small>
              </button>
            ))}
          </div>
        </section>
        <section className="tile tile-set-up">
          <div className="text">
            <Choice title="Time" value={exam.minutes} options={[[0, 'No limit'], [5, '5 min'], [10, '10 min'], [20, '20 min']]} onPick={(minutes) => setExam({ minutes })} />
            <Choice title="Show answers" value={instant} options={[[false, 'All at the end'], [true, 'After each question']]} onPick={setInstant} />
            <Choice title="Questions" value={exam.size} options={[[5, '5'], [10, '10']]} onPick={(size) => setExam({ size })} />
          </div>
          <div className="start">
            {!ids.length && <p>{all.length ? 'Choose at least one course' : 'No questions yet'}</p>}
            <button type="button" className="button" disabled={!ids.length} onClick={() => { startExam(ids, exam.size); scrollTo({ top: 0, behavior: 'instant' }); }}>Start exam</button>
          </div>
          <Stopwatch fit={[200, 250, 80, 30]} minutes={exam.minutes} seconds={0} />
        </section>
      </div>
    </>;
  }

  const used = running ? seconds : exam.used;
  return <>
    <Top title={running ? 'Practice Exam' : 'Exam Results'}>{running && <button type="button" className="key" onClick={() => finishExam(all)}>Submit exam</button>}</Top>
    <div className="columns">
      <aside className="side">
        <div className="tile tile-side">
          {running
            ? <span className="when" role="timer"><span>{limit ? 'Time left' : 'Time'}</span><span>{clock(limit ? limit - used : used)}</span></span>
            : <span className="when"><span>Correct</span><span>{run.result!.right} of {run.ids.length}</span></span>}
          {/* one second ahead while running, because the hand takes that second to get there */}
          <Stopwatch fit={[180, 190, 50, 12]} minutes={exam.minutes} seconds={running ? used + 1 : used} />
        </div>
        {running && <Numbers name="exam" run={run} all={all} />}
      </aside>
      {running ? <><Ask name="exam" run={run} all={all} send="Submit exam" onSend={() => finishExam(all)} /><AnswerMode /></> : (
        <Result run={run} all={all} kind="exam" extra={{ seconds: exam.used, limit }} retry={(ids) => { startExam(ids); scrollTo({ top: 0, behavior: 'instant' }); }}>
          <button type="button" className="key" onClick={() => { setExam({ open: false }); scrollTo({ top: 0, behavior: 'instant' }); }}>New exam</button>
        </Result>
      )}
    </div>
  </>;
}
