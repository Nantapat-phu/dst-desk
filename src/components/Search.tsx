import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { search, type Entry } from '../lib/search';
import { loadFrames } from '../lib/sprite';
import { url } from '../lib/url';

const MOST = 30;
let loading: Promise<Entry[]> | undefined; // once per visit, whatever page it is opened from
const load = () => (loading ??= fetch(url('search.json')).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); }).catch((e) => { loading = undefined; throw e; }));

/** The search button and its panel. The courses inside show until something is typed. */
export default function Search({ children }: { children?: ReactNode }) {
  const panel = useRef<HTMLDialogElement>(null), box = useRef<HTMLInputElement>(null), list = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState(''), [entries, setEntries] = useState<Entry[]>(), [failed, setFailed] = useState(false);
  const found = useMemo(() => (entries ? search(entries, query) : []), [entries, query]), typed = query.trim() !== '', close = () => panel.current!.close();

  const open = () => {
    if (panel.current!.open) return;
    if (innerWidth <= 600) box.current!.placeholder = 'Search'; // the rest would be cut off
    panel.current!.showModal();
    box.current!.focus();
    loadFrames();
    setFailed(false);
    load().then(setEntries, () => setFailed(true));
  };
  useEffect(() => { if (typed) loadFrames(); }, [found]);
  useEffect(() => {
    const press = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || (e.target as Element).closest?.('input:not([type=checkbox]), textarea, dialog')) return;
      if (e.key === '/' || (e.code === 'Slash' && e.key === 'ฝ')) { e.preventDefault(); open(); } // ฝ is the same key on a Thai layout
    };
    addEventListener('keydown', press);
    return () => removeEventListener('keydown', press);
  }, []);

  const message = failed ? 'Search did not load. Check your connection, then close this and open it again.' : entries && typed && !found.length ? 'No results. Try a course code or a shorter word.' : '';
  return <>
    <button type="button" className="key search" aria-haspopup="dialog" aria-keyshortcuts="/" onClick={open}>
      <i className="sprite sprite-search glass" aria-hidden="true" /><span>Search courses or topics</span><kbd aria-hidden="true">/</kbd>
    </button>
    <dialog className="search-panel" ref={panel} aria-label="Search" onClose={() => setQuery('')} onClick={(e) => { if (e.target === panel.current) close(); }}>
      <div className="inside">
        <div className="field">
          <i className="sprite sprite-search glass" aria-hidden="true" />
          <input ref={box} type="search" value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') list.current?.querySelector('a')?.click(); }}
            aria-label="Search courses, summaries and blog" placeholder="Search courses or topics" autoComplete="off" spellCheck={false} enterKeyHint="go" />
          <button type="button" className="key" onClick={close}>Close</button>
        </div>
        <div hidden={typed} onClick={(e) => { if ((e.target as Element).closest('a')) close(); }}>{children}</div>
        <div className="found" ref={list}>
          {typed && found.slice(0, MOST).map((x) => (
            // a place on this page is the browser's own move, so the tests and topics there open as they should
            <a key={x.url} href={x.url} data-astro-reload={(typeof location !== 'undefined' && x.url.includes('#') && x.url.split('#')[0] === location.pathname) || undefined} onClick={close}>
              <span className={`look theme-${x.theme}`}><i className={`sprite sprite-${x.picture}`} aria-hidden="true" /></span>
              <span className="words"><b>{x.title}</b><span lang="th">{x.about}</span></span>
            </a>
          ))}
        </div>
        {typed && found.length > MOST && <p className="rest">{found.length - MOST} more. Type a longer word to narrow it down.</p>}
        <p className={message ? 'empty' : 'unseen'} role="status">{message || (typed && entries ? `${found.length} found` : '')}</p>
      </div>
    </dialog>
  </>;
}
