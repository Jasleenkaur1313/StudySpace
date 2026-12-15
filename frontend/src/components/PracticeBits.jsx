import { useState } from 'react';
import { List, Layers, Check, PenLine, AlignLeft, Zap, X } from 'lucide-react';
import { checkFill } from '../services/practiceService.js';
import { ProgressBar } from './UI.jsx';

const MODE_ICON = { list: List, layers: Layers, check: Check, pen: PenLine, text: AlignLeft, zap: Zap };

export function PracticeModeCard({ mode, info, selected, onSelect }) {
  const Icon = MODE_ICON[info.icon];
  return (
    <button type="button" className={'mode-card' + (selected ? ' on' : '')} onClick={() => onSelect(mode)} aria-pressed={selected}>
      <div className="mode-ic"><Icon size={20} /></div><strong>{info.label}</strong><span className="muted small">{info.desc}</span>
    </button>
  );
}

// Handles mcq, tf, fill and short questions. Remount per question (key) to reset.
export function QuizQuestion({ q, index, total, onAnswer, onNext, isLast }) {
  const [sel, setSel] = useState('');
  const [done, setDone] = useState(null); // { correct, user }
  const [selfMark, setSelfMark] = useState(null);
  const submit = (value) => {
    let correct;
    if (q.type === 'mcq') correct = value === q.answer;
    else if (q.type === 'tf') correct = value === q.answer;
    else if (q.type === 'fill') correct = checkFill(value, q.answer);
    else correct = null;
    setDone({ correct, user: value });
    if (q.type !== 'short') onAnswer({ correct, user: String(value) });
  };
  const hits = q.type === 'short' && done ? q.keywords.filter((k) => done.user.toLowerCase().includes(k)) : [];
  const finished = q.type === 'short' ? selfMark !== null : done;
  return (
    <div className="card q-card">
      <div className="row between small muted"><span>Question {index + 1} of {total}</span></div>
      <ProgressBar value={((index + (finished ? 1 : 0)) / total) * 100} />
      <h2 className="q-prompt">{q.type === 'fill' ? 'Fill in the blank' : q.type === 'tf' ? 'True or false?' : q.prompt}</h2>
      {(q.type === 'fill' || q.type === 'tf') && <p className="q-text">{q.prompt}</p>}

      {q.type === 'mcq' && <div className="opts">{q.options.map((o) => {
        const state = done ? (o === q.answer ? 'right' : o === sel ? 'wrong' : '') : sel === o ? 'sel' : '';
        return <button key={o} className={'opt ' + state} disabled={!!done} onClick={() => setSel(o)}>{o}</button>;
      })}</div>}
      {q.type === 'mcq' && !done && <button className="btn primary mt" disabled={!sel} onClick={() => submit(sel)}>Submit answer</button>}

      {q.type === 'tf' && <div className="row gap mt">{[true, false].map((v) => (
        <button key={String(v)} className={'opt grow ' + (done ? (v === q.answer ? 'right' : v === done.user ? 'wrong' : '') : '')} disabled={!!done} onClick={() => submit(v)}>{v ? 'True' : 'False'}</button>))}</div>}

      {q.type === 'fill' && !done && <form className="row gap mt" onSubmit={(e) => { e.preventDefault(); sel.trim() && submit(sel); }}>
        <input className="input" autoFocus value={sel} onChange={(e) => setSel(e.target.value)} placeholder="Type the missing term" aria-label="Missing term" />
        <button className="btn primary" disabled={!sel.trim()}>Check answer</button></form>}

      {q.type === 'short' && !done && <div className="mt"><textarea className="input" rows={4} value={sel} onChange={(e) => setSel(e.target.value)} placeholder="Write your answer…" />
        <button className="btn primary mt-s" disabled={!sel.trim()} onClick={() => submit(sel)}>Submit answer</button></div>}

      {done && q.type !== 'short' && (
        <div className={'feedback ' + (done.correct ? 'right' : 'wrong')}>
          <strong>{done.correct ? <><Check size={16} /> Correct</> : <><X size={16} /> Not quite</>}</strong>
          {!done.correct && q.type === 'fill' && <p>Answer: <b>{q.answer}</b></p>}
          <p>{q.explanation}</p>
        </div>)}

      {done && q.type === 'short' && (
        <div className="feedback neutral">
          <p><b>Sample answer:</b> {q.answer}</p>
          <p className="small">Keywords you used: {hits.length ? hits.join(', ') : 'none of the expected ones'} ({hits.length}/{q.keywords.length}). This is a simple keyword check, not AI grading. Judge your own answer:</p>
          {selfMark === null && <div className="row gap"><button className="btn sage" onClick={() => { setSelfMark(true); onAnswer({ correct: true, user: done.user }); }}>I got it</button>
            <button className="btn ghost" onClick={() => { setSelfMark(false); onAnswer({ correct: false, user: done.user }); }}>Needs work</button></div>}
        </div>)}

      {finished && <div className="row end mt"><button className="btn primary" onClick={onNext}>{isLast ? 'See results' : 'Next question'}</button></div>}
    </div>
  );
}

export function Flashcard({ card, flipped, onFlip, rapid }) {
  if (rapid) return (
    <div className="card rapid"><h2>{card.front}</h2>{flipped ? <p>{card.back}</p> : <button className="btn ghost" onClick={onFlip}>Reveal definition</button>}</div>
  );
  return (
    <button className={'flip' + (flipped ? ' on' : '')} onClick={onFlip} aria-label="Flip card">
      <div className="flip-in"><div className="face front"><span className="muted small">Concept</span><h2>{card.front}</h2><span className="muted small">Tap to flip</span></div>
        <div className="face back"><span className="muted small">Answer</span><p>{card.back}</p></div></div>
    </button>
  );
}
