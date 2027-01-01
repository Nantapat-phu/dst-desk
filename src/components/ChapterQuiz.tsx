import type { CSSProperties } from 'react';
import type { SpriteName } from '../lib/sprite';
import { fresh, mark, type Question } from '../lib/quiz';
import { setRun } from '../lib/store';
import { Picture } from './Picture';
import { AnswerMode, Ask, Numbers, Result, useStore } from './Quiz';

interface Props { chapter: string; kind: 'pre' | 'post'; course: SpriteName; theme: string; pretest: Question[]; posttest: Question[]; next?: { title: string; href: string } }

export default function ChapterQuiz({ chapter, kind, course, theme, pretest, posttest, next }: Props) {
  const { runs } = useStore(), name = `${chapter}#${kind}`, all = kind === 'pre' ? pretest : posttest;
  const run = runs[name] ?? fresh(all.map((x) => x.id)), total = run.ids.length, answered = Object.keys(run.answers).length, before = kind === 'post' ? runs[`${chapter}#pre`] : undefined;
  const start = (ids: string[]) => { setRun(name, fresh(ids)); scrollTo({ top: 0, behavior: 'instant' }); };
  return (
    <div className="columns">
      <aside className="side">
        <div className={`tile tile-side theme-${theme}`} style={{ viewTransitionName: `course-${course}`, viewTransitionClass: 'course' } as CSSProperties}>
          <span className="when"><span>{run.result ? 'Correct' : 'Answered'}</span><span>{run.result?.right ?? answered} of {total}</span></span>
          <Picture name={course} fit={[190, 158, 50, 26]} progress={(run.result?.right ?? answered) / total} />
        </div>
        {!run.result && <Numbers name={name} run={run} all={all} />}
      </aside>
      {run.result ? (
        <Result run={run} all={all} kind={kind} extra={{ before: before && [before, pretest] }} retry={start}>
          <button type="button" className="key" onClick={() => start(all.map((x) => x.id))}>Start over</button>
          {next && <a className="key two-lines" href={`${next.href}#pre`}><span>Next chapter</span><small>{next.title}</small></a>}
        </Result>
      ) : <>
        <Ask name={name} run={run} all={all} onSend={() => setRun(name, mark(run, all))} />
        <AnswerMode />
      </>}
    </div>
  );
}
