import { useState } from 'react';
import { Plus, CalendarDays, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { PageHeader, EmptyState, Modal } from '../components/UI.jsx';
import { api } from '../services/api.js';
import { fmtDate, isoDay } from '../utils/format.js';

export default function StudyPlannerPage() {
  const { tasks, setTasks, toast } = useApp();
  const [show, setShow] = useState(false);
  const [kind, setKind] = useState('all');
  const [f, setF] = useState({ title: '', kind: 'Assignment', due: isoDay(3), priority: 'Medium' });
  const [err, setErr] = useState('');
  const list = tasks.filter((t) => kind === 'all' || t.kind === kind).sort((a, b) => a.done - b.done || a.due.localeCompare(b.due));
  const fail = (e) => toast(e.message, 'warn');
  const add = async (e) => {
    e.preventDefault();
    if (!f.title.trim()) return setErr('Give the task a name.');
    try { const t = await api('/tasks', 'POST', f); setTasks([...tasks, t]); setShow(false); setErr(''); setF({ ...f, title: '' }); toast('Task added'); }
    catch (er) { setErr(er.message); }
  };
  const toggle = (t) => api('/tasks/' + t.id, 'PUT', { done: !t.done }).then((n) => setTasks(tasks.map((x) => (x.id === n.id ? n : x)))).catch(fail);
  const remove = (t) => api('/tasks/' + t.id, 'DELETE').then(() => setTasks(tasks.filter((x) => x.id !== t.id))).catch(fail);
  const today = isoDay();
  return (
    <>
      <PageHeader title="Study Planner" subtitle="Plan your study schedule and stay on track."><button className="btn primary" onClick={() => setShow(true)}><Plus size={16} /> Add Task</button></PageHeader>
      <div className="row gap wrap">{['all', 'Exam', 'Assignment', 'Revision'].map((k) => <button key={k} className={'chip' + (kind === k ? ' on' : '')} onClick={() => setKind(k)}>{k === 'all' ? 'All' : k}</button>)}</div>
      {list.length === 0 ? <EmptyState icon={CalendarDays} title="Nothing planned" text="Add an exam, assignment or revision task."><button className="btn primary" onClick={() => setShow(true)}>Add a task</button></EmptyState> : (
        <div className="card list mt">{list.map((t) => (
          <div key={t.id} className={'list-row' + (t.done ? ' done' : '')}>
            <input type="checkbox" checked={t.done} onChange={() => toggle(t)} aria-label={'Mark ' + t.title + ' complete'} />
            <i className={'prio ' + t.priority} title={t.priority + ' priority'} />
            <div className="grow"><strong>{t.title}</strong><div className="muted tiny">{t.kind} · {t.priority} priority</div></div>
            <span className={'small ' + (!t.done && t.due < today ? 'error' : 'muted')}>{!t.done && t.due < today ? 'Overdue · ' : ''}{fmtDate(t.due)}</span>
            <button className="icon-btn" aria-label="Delete task" onClick={() => remove(t)}><Trash2 size={16} /></button>
          </div>))}</div>)}
      {show && <Modal title="Add a task" onClose={() => setShow(false)}>
        <form className="form" onSubmit={add}>
          <label>Task<input className="input" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} placeholder="e.g. Revise normalization" autoFocus /></label>
          <div className="grid-3"><label>Type<select className="input" value={f.kind} onChange={(e) => setF({ ...f, kind: e.target.value })}><option>Exam</option><option>Assignment</option><option>Revision</option></select></label>
            <label>Due date<input type="date" className="input" value={f.due} onChange={(e) => setF({ ...f, due: e.target.value })} /></label>
            <label>Priority<select className="input" value={f.priority} onChange={(e) => setF({ ...f, priority: e.target.value })}><option>High</option><option>Medium</option><option>Low</option></select></label></div>
          {err && <p className="error">{err}</p>}
          <div className="row gap end"><button type="button" className="btn ghost" onClick={() => setShow(false)}>Cancel</button><button className="btn primary">Add task</button></div>
        </form></Modal>}
    </>
  );
}
