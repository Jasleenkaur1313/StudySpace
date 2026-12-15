import { useMemo, useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Brain, Flame, Target, Trophy, FileText, BookOpen, UploadCloud, AlertCircle } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { MODES } from '../data/data.js';
import { parseFacts } from '../services/practiceService.js';
import { PracticeModeCard } from '../components/PracticeBits.jsx';
import { PageHeader, EmptyState } from '../components/UI.jsx';
import { fmtDate, isoDay } from '../utils/format.js';
import { api } from '../services/api.js';
import useResources from '../hooks/useResources.js';

export const MODE_LABEL = Object.fromEntries(Object.entries(MODES).map(([k, v]) => [k, v.label]));

function streakOf(history) {
  const days = new Set(history.map((h) => h.date)); let n = 0;
  for (let i = 0; i < 60; i++) { if (days.has(isoDay(-i))) n++; else if (i > 0) break; }
  return n;
}

export default function TrainYourBrainPage() {
  const { sources, history, saved } = useApp();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [tab, setTab] = useState('all'); // all | uploads | library | saved
  const { list: library } = useResources({}); // all library resources from MongoDB
  const [lib, setLib] = useState({ id: '', text: '', error: '', loading: false }); // AI notes for the chosen library item
  const [sel, setSel] = useState(params.get('source') || '');
  const [mode, setMode] = useState('quiz');
  const [cfg, setCfg] = useState({ count: 8, difficulty: 'Medium', time: 0 });
  useEffect(() => { const s = params.get('source'); if (s) setSel(s); }, [params]);

  // Everything the student can practice from. Library items have the id 'r:...' so we can tell them from uploads.
  const items = [
    ...sources.map((u) => ({ ...u, group: 'uploads' })),
    ...library.map((r) => ({ id: 'r:' + r.id, title: r.title, subjectName: r.subject?.name, kind: r.type, status: 'ready', group: 'library', isSaved: saved.includes(r.id) })),
  ];
  const shown = items.filter((i) => tab === 'all' || (tab === 'saved' ? i.isSaved : i.group === tab));
  const isLib = sel.startsWith('r:');

  // When a library item is chosen, ask the server for its practice notes (the AI writes them once, then they are saved).
  useEffect(() => {
    if (!isLib) return;
    setLib({ id: sel, text: '', error: '', loading: true });
    api(`/resources/${sel.slice(2)}/notes`, 'POST')
      .then((d) => setLib({ id: sel, text: d.text, error: '', loading: false }))
      .catch((e) => setLib({ id: sel, text: '', error: e.message, loading: false }));
  }, [sel]); // eslint-disable-line

  const item = items.find((i) => i.id === sel);
  const source = isLib ? item && { ...item, text: lib.id === sel ? lib.text : '', status: lib.text ? 'ready' : 'error' } : sources.find((s) => s.id === sel);
  const factCount = useMemo(() => (source ? parseFacts(source.text).length : 0), [source]);
  const usable = source && source.status === 'ready' && factCount > 0;
  const avg = history.length ? Math.round((history.reduce((a, h) => a + h.correct / h.total, 0) / history.length) * 100) : 0;

  const start = () => navigate('/practice/session', { state: { sourceId: sel, source: isLib ? source : undefined, mode, ...cfg } });
  const why = !source ? '' : source.status === 'no-text' ? 'No readable text was found in this file. It may be a scanned PDF.' : source.status === 'unsupported' ? 'This file type is saved as metadata only, so content-based practice isn’t possible.' : isLib ? lib.error || 'The notes for this resource could not be prepared.' : source.status === 'error' ? 'This file couldn’t be read.' : factCount === 0 ? 'Text was extracted, but no definition-style sentences were found for this simple generator to use.' : '';

  return (
    <>
      <PageHeader title="Ready to train your brain?" subtitle="Learn it. Test it. Master it. Turn your notes into active practice." />
      <div className="stats s3">
        <div className="card stat row gap center"><Flame size={20} /><div><strong>{streakOf(history)} day{streakOf(history) !== 1 && 's'}</strong><div className="muted small">Practice streak</div></div></div>
        <div className="card stat row gap center"><Trophy size={20} /><div><strong>{history.length}</strong><div className="muted small">Sessions completed</div></div></div>
        <div className="card stat row gap center"><Target size={20} /><div><strong>{avg}%</strong><div className="muted small">Average accuracy</div></div></div>
      </div>

      <div className="sec-head"><h2>1. Choose your material</h2></div>
      <div className="row gap wrap mt-s">{[['all', 'All'], ['uploads', 'My uploads'], ['library', 'Subject materials'], ['saved', 'Saved resources']].map(([k, label]) => (
        <button key={k} className={'chip' + (tab === k ? ' on' : '')} onClick={() => setTab(k)}>{label}</button>))}</div>
      {shown.length === 0 ? <EmptyState icon={UploadCloud} title={tab === 'saved' ? 'No saved resources yet' : 'Nothing here yet'} text={tab === 'saved' ? 'Save a resource in the Library and it will show here.' : 'Upload a PDF to practice from your own notes.'}><Link className="btn primary" to={tab === 'saved' ? '/library' : '/uploads'}>{tab === 'saved' ? 'Open the Library' : 'Upload a document'}</Link></EmptyState>
        : <div className="grid-3 mt">{shown.map((i) => (
          <button key={i.id} className={'card src' + (sel === i.id ? ' on' : '')} onClick={() => setSel(i.id)}>
            {i.group === 'library' ? <BookOpen size={20} /> : <FileText size={20} />}<strong>{i.title}</strong><span className="muted small">{i.subjectName} · {i.kind}</span>
            <span className={'badge ' + (i.group === 'library' ? 'sand' : i.status === 'ready' ? 'sage' : 'sand')}>{i.group === 'library' ? 'Library' : i.status === 'ready' ? 'Text ready' : 'Not usable yet'}</span></button>))}</div>}

      {source && (
        <div className="card mt">
          <div className="row between wrap gap"><div><strong>{source.title}</strong><div className="muted small">{source.subjectName} · {source.kind} · {usable ? `${factCount} concepts found` : isLib && lib.loading ? 'preparing notes' : 'content unavailable'}</div></div>
          </div>
          {isLib && lib.loading && <p className="muted small mt-s">Preparing practice notes for this resource…</p>}
          {!usable && !(isLib && lib.loading) && <div className="warn-box mt"><AlertCircle size={18} /><div><strong>Can’t practice from this document yet</strong><p className="small">{why}</p>
            <div className="row gap wrap mt-s"><Link className="btn ghost sm" to="/uploads">Retry or upload another file</Link></div></div></div>}
        </div>)}

      <div className="sec-head"><h2>2. Pick a practice mode</h2></div>
      <div className="grid-3">{Object.entries(MODES).map(([k, info]) => <PracticeModeCard key={k} mode={k} info={info} selected={mode === k} onSelect={setMode} />)}</div>

      <div className="sec-head"><h2>3. Customize</h2></div>
      <div className="card form-row">
        <label>Number of {mode === 'flash' || mode === 'quick' ? 'cards' : 'questions'}<select className="input" value={cfg.count} onChange={(e) => setCfg({ ...cfg, count: +e.target.value })}>{[5, 8, 10, 15].map((n) => <option key={n}>{n}</option>)}</select></label>
        <label>Difficulty<select className="input" value={cfg.difficulty} onChange={(e) => setCfg({ ...cfg, difficulty: e.target.value })}><option>Easy</option><option>Medium</option><option>Hard</option></select></label>
        <label>Time limit<select className="input" value={cfg.time} onChange={(e) => setCfg({ ...cfg, time: +e.target.value })}><option value={0}>No limit</option><option value={2}>2 minutes</option><option value={5}>5 minutes</option><option value={10}>10 minutes</option></select></label>
        <button className="btn primary start" disabled={!usable} onClick={start}><Brain size={16} /> Create a Practice Session</button>
      </div>
      <p className="muted small mt-s">Questions come from a simple rule-based generator that reads definition-style sentences. It isn’t AI, and it never invents facts that aren’t in the material. Difficulty changes which sentences are picked first.</p>

      <div className="sec-head"><h2>Practice history</h2></div>
      {history.length === 0 ? <EmptyState icon={Trophy} title="No sessions yet" text="Finish a session and it will appear here." /> : (
        <div className="card list">{history.slice(0, 8).map((h) => (
          <div key={h.id} className="list-row"><div className="grow"><strong className="small">{h.sourceTitle}</strong><div className="muted tiny">{MODE_LABEL[h.mode]} · {fmtDate(h.date)} · {h.total} questions</div></div>
            <strong>{h.correct}/{h.total}</strong><button className="btn ghost sm" onClick={() => navigate('/practice/results/' + h.id)}>Review</button></div>))}</div>)}
    </>
  );
}
