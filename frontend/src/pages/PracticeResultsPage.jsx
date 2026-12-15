import { useNavigate, useParams, Link } from 'react-router-dom';
import { RotateCcw, Repeat, LayoutGrid, Home, Bot, Check, X } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { MODE_LABEL } from './TrainYourBrainPage.jsx';
import { ProgressBar, EmptyState } from '../components/UI.jsx';
import { fmtDate } from '../utils/format.js';

export default function PracticeResultsPage() {
  const { id } = useParams();
  const { history, openChat } = useApp();
  const navigate = useNavigate();
  const h = history.find((x) => x.id === id);
  if (!h) return <EmptyState icon={X} title="Session not found" text="It may have been cleared."><Link className="btn primary" to="/practice">Back to Train Your Brain</Link></EmptyState>;
  const acc = Math.round((h.correct / h.total) * 100);
  const wrong = h.answers.filter((a) => !a.correct);
  const mins = Math.floor(h.seconds / 60), secs = h.seconds % 60;
  const next = acc >= 80 ? 'Strong result. Try a harder level or another mode to lock it in.' : acc >= 50 ? 'Good start. Retry the missed items, then run the session again.' : 'Review the topics below with flashcards, then try again.';
  const sourceId = h.upload || (h.resource ? 'r:' + h.resource : ''); // where this session came from
  // Library items need their notes loaded first, so "again" goes back to Train Your Brain with the item selected.
  const again = () => (h.resource ? navigate('/practice?source=' + sourceId) : navigate('/practice/session', { state: { sourceId, mode: h.mode, ...h.config } }));
  return (
    <>
      <div className="muted small">{h.sourceTitle} · {MODE_LABEL[h.mode]} · {fmtDate(h.date)}</div>
      <h1>{acc >= 80 ? 'Great work.' : acc >= 50 ? 'Nice progress.' : 'Keep going.'} You scored {h.correct}/{h.total}.</h1>
      <div className="stats s4">
        <div className="card stat"><strong>{h.total}</strong><span className="muted small">Attempted</span></div>
        <div className="card stat"><strong>{h.correct} / {h.total - h.correct}</strong><span className="muted small">Correct / incorrect</span></div>
        <div className="card stat"><strong>{acc}%</strong><span className="muted small">Accuracy</span></div>
        <div className="card stat"><strong>{mins}m {secs}s</strong><span className="muted small">Time taken</span></div>
      </div>
      <div className="card mt"><ProgressBar value={acc} /><p className="small mt-s"><b>Suggested next step:</b> {next}</p>
        {h.topics?.length > 0 && <p className="small"><b>Topics to revise:</b> {h.topics.join(', ')}</p>}
</div>
      <div className="row gap wrap mt">
        {wrong.length > 0 && sourceId && <button className="btn primary" onClick={() => navigate('/practice/session', { state: { sourceId, mode: h.mode, retry: wrong.map((w) => w.q) } })}><RotateCcw size={16} /> Retry Incorrect Questions</button>}
        {sourceId && <button className="btn ghost" onClick={again}><Repeat size={16} /> Practice Again</button>}
        <button className="btn ghost" onClick={() => navigate(sourceId ? '/practice?source=' + sourceId : '/practice')}><LayoutGrid size={16} /> Change Practice Mode</button>
        <button className="btn ghost" onClick={() => navigate('/dashboard')}><Home size={16} /> Return to Dashboard</button>
        <button className="btn sage" onClick={() => openChat(h.upload || '')}><Bot size={16} /> Ask Study Assistant About Mistakes</button>
      </div>
      {wrong.length > 0 && <><div className="sec-head"><h2>Questions to review</h2></div><div className="stack">{wrong.map((a, i) => <div key={i} className="card"><div className="row gap"><X size={16} className="error" /><div><strong className="small">{a.prompt}</strong><p className="small muted">Your answer: {String(a.user) || 'No answer'}</p><p className="small">{a.explanation}</p></div></div></div>)}</div></>}
      {h.answers.length > wrong.length && <><div className="sec-head"><h2>Answered correctly</h2></div><div className="card list">{h.answers.filter((a) => a.correct).map((a, i) => <div key={i} className="list-row"><Check size={16} /><span className="small">{a.term}</span></div>)}</div></>}
    </>
  );
}
