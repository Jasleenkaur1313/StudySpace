import { useEffect, useMemo, useRef, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Shuffle, ChevronLeft, ChevronRight, Info } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { buildSession } from '../services/practiceService.js';
import { QuizQuestion, Flashcard } from '../components/PracticeBits.jsx';
import { ProgressBar, EmptyState } from '../components/UI.jsx';
import { api } from '../services/api.js';
import { isoDay } from '../utils/format.js';
import { MODE_LABEL } from './TrainYourBrainPage.jsx';

export default function PracticeSessionPage() {
  const { state } = useLocation();
  const { sources, setHistory, refreshSubjects, toast } = useApp();
  const navigate = useNavigate();
  const source = state?.source || sources.find((s) => s.id === state?.sourceId); // library items bring their notes in state.source
  const built = useMemo(() => (state?.retry ? { questions: state.retry, note: 'Retrying the questions you missed.', label: 'Retry session' } : source ? buildSession(source, state) : null), [state, source]);
  const [qs, setQs] = useState(built?.questions || []);
  const [idx, setIdx] = useState(0);
  const [flip, setFlip] = useState(false);
  const [answers, setAnswers] = useState({});
  const [left, setLeft] = useState(state?.time ? state.time * 60 : null);
  const t0 = useRef(Date.now());
  const finished = useRef(false);

  // Ends the session and saves the result in MongoDB.
  const finish = async (ans = answers) => {
    if (finished.current) return; finished.current = true;
    const rows = qs.map((q) => ({ term: q.term, prompt: q.prompt || q.front, explanation: q.explanation, correct: !!ans[q.id]?.correct, user: String(ans[q.id]?.user ?? ''), q }));
    try {
      const entry = await api('/sessions', 'POST', {
        ...(state.sourceId.startsWith('r:') ? { resource: state.sourceId.slice(2) } : { upload: state.sourceId }), mode: state.mode, date: isoDay(), total: rows.length, correct: rows.filter((r) => r.correct).length,
        seconds: Math.round((Date.now() - t0.current) / 1000), topics: [...new Set(rows.filter((r) => !r.correct).map((r) => r.term))],
        answers: rows, label: built.label, config: { count: state.count, difficulty: state.difficulty, time: state.time },
      });
      setHistory((h) => [entry, ...h]);
      refreshSubjects(); // progress on the subject cards changes
      navigate('/practice/results/' + entry.id, { replace: true });
    } catch (e) { finished.current = false; toast(e.message, 'warn'); }
  };

  useEffect(() => {
    if (left === null) return;
    if (left <= 0) { finish(); return; }
    const t = setTimeout(() => setLeft((l) => l - 1), 1000); return () => clearTimeout(t);
  }, [left]); // eslint-disable-line

  if (!state || (!source && !state.retry)) return <Navigate to="/practice" replace />;
  if (!qs.length) return <EmptyState icon={Info} title="Not enough content" text={built?.note || 'This material has too little content for that mode.'}><button className="btn primary" onClick={() => navigate('/practice')}>Choose another mode</button></EmptyState>;

  const q = qs[idx]; const isLast = idx === qs.length - 1;
  const record = (a) => setAnswers((p) => ({ ...p, [q.id]: a }));
  const next = (extra) => { if (isLast) finish(extra ? { ...answers, ...extra } : answers); else { setIdx(idx + 1); setFlip(false); } };
  const mark = (correct) => { const a = { ...answers, [q.id]: { correct, user: correct ? 'Know it' : 'Review again' } }; setAnswers(a); isLast ? finish(a) : (setIdx(idx + 1), setFlip(false)); };
  const card = q.type === 'card';
  const mm = left !== null ? `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : null;

  return (
    <div className="session">
      <div className="row between center"><div><h1 className="h-sm">{MODE_LABEL[state.mode]}</h1><div className="muted small">{source?.title}</div></div>
        <div className="row gap center">{mm && <span className="badge sand">Time left {mm}</span>}<button className="btn ghost sm" onClick={() => finish()}>End session</button></div></div>
      <div className="note-box mt-s">{built.label}{built.note ? ' · ' + built.note : ''}</div>
      <div className="mt">
        {card ? (
          <>
            <div className="row between small muted"><span>Card {idx + 1} of {qs.length}</span><span>{Object.values(answers).filter((a) => a.correct).length} known</span></div>
            <ProgressBar value={((idx + 1) / qs.length) * 100} />
            <Flashcard card={q} flipped={flip} onFlip={() => setFlip(!flip)} rapid={state.mode === 'quick'} />
            <div className="row between wrap gap mt">
              <div className="row gap"><button className="btn ghost sm" disabled={idx === 0} onClick={() => { setIdx(idx - 1); setFlip(false); }}><ChevronLeft size={16} /> Previous</button>
                <button className="btn ghost sm" onClick={() => { setQs([...qs].sort(() => Math.random() - 0.5)); setIdx(0); setFlip(false); }}><Shuffle size={14} /> Shuffle</button>
                <button className="btn ghost sm" disabled={isLast} onClick={() => { setIdx(idx + 1); setFlip(false); }}>Next <ChevronRight size={16} /></button></div>
              <div className="row gap"><button className="btn ghost" onClick={() => mark(false)}>Review Again</button><button className="btn sage" onClick={() => mark(true)}>Know It</button></div>
            </div>
          </>
        ) : <QuizQuestion key={q.id} q={q} index={idx} total={qs.length} isLast={isLast} onAnswer={record} onNext={() => next()} />}
      </div>
    </div>
  );
}
