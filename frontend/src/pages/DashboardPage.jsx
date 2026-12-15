import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, UploadCloud, Layers, FolderOpen, CalendarDays, Brain, Bot, Play } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import SubjectCard from '../components/SubjectCard.jsx';
import UploadResourceModal from '../components/UploadResourceModal.jsx';
import { Skeleton, Badge } from '../components/UI.jsx';
import { greeting, fmtDate } from '../utils/format.js';
import useResources from '../hooks/useResources.js';

export default function DashboardPage() {
  const { user, subjects, saved, uploads, tasks, history, openChat } = useApp();
  const navigate = useNavigate();
  const loading = subjects.length === 0;
  const { list: recent } = useResources({ sort: 'recent', limit: 5 });
  const [upload, setUpload] = useState(false);
  const open = tasks.filter((t) => !t.done).sort((a, b) => a.due.localeCompare(b.due));
  const resourceTotal = subjects.reduce((sum, s) => sum + s.resourceCount, 0);
  const stats = [[subjects.length, 'Subjects'], [resourceTotal, 'Resources'], [uploads.length, 'Uploads'], [open.length, 'Open tasks'], [history.length, 'Practice sessions'], [saved.length, 'Saved']];
  const actions = [[UploadCloud, 'Upload a Resource', () => setUpload(true)], [Layers, 'Browse Subjects', () => navigate('/subjects')], [FolderOpen, 'View My Uploads', () => navigate('/uploads')],
    [CalendarDays, 'Open Study Planner', () => navigate('/planner')], [Brain, 'Practice Now', () => navigate('/practice')], [Bot, 'Ask Study Assistant', () => openChat()]];
  const readyUploads = uploads.filter((u) => u.status === 'ready').slice(0, 3);

  return (
    <div className="dash">
      <section className="welcome">
        <div><h1>{greeting()}, {user.name.split(' ')[0]}.</h1><p className="muted">Small steps every day lead to big results.</p>
          <div className="row gap wrap mt"><button className="btn primary" onClick={() => navigate('/library')}>Explore Resources <ArrowRight size={16} /></button>
            <button className="btn ghost" onClick={() => navigate('/practice')}>Start Practicing</button></div></div>
      </section>
      <div className="stats">{loading ? <Skeleton h={78} n={6} /> : stats.map(([n, l]) => <div key={l} className="card stat"><strong>{n}</strong><span className="muted small">{l}</span></div>)}</div>

      <div className="sec-head"><h2>My Subjects</h2><Link to="/subjects" className="link small">View all</Link></div>
      <div className="grid-4">{loading ? <Skeleton h={190} n={4} /> : subjects.map((s) => <SubjectCard key={s.id} s={s} />)}</div>

      <div className="grid-main">
        <div>
          <div className="sec-head"><h2>Continue Learning</h2></div>
          <div className="card list">{readyUploads.length === 0 && <p className="muted small pad">Upload your notes and you can practice from them here.</p>}{readyUploads.map((u) => (
            <div key={u.id} className="list-row">
              <div className="grow"><strong className="small">{u.title}</strong><div className="muted tiny">{u.subjectShort} · {fmtDate(u.date)}</div></div>
              <button className="btn ghost sm" onClick={() => navigate('/practice?source=' + u.id)}><Play size={13} /> Practice</button></div>))}</div>
          <div className="sec-head"><h2>Recently Added</h2><Link to="/library" className="link small">Library</Link></div>
          <div className="card list">{recent.map((r) => (
            <div key={r.id} className="list-row"><div className="grow"><strong className="small">{r.title}</strong><div className="muted tiny">{r.subject?.short} · {fmtDate(r.added)}</div></div><Badge source={r.source} /></div>))}</div>
        </div>
        <div>
          <div className="sec-head"><h2>Upcoming</h2><Link to="/planner" className="link small">View all</Link></div>
          <div className="card list">{open.length === 0 && <p className="muted small pad">No open tasks. Add one in the Study Planner.</p>}{open.slice(0, 4).map((t) => (
            <div key={t.id} className="list-row"><i className={'prio ' + t.priority} /><div className="grow"><strong className="small">{t.title}</strong><div className="muted tiny">{t.kind}</div></div><span className="muted tiny">{fmtDate(t.due)}</span></div>))}</div>
          <div className="sec-head"><h2>Quick Actions</h2></div>
          <div className="actions">{actions.map(([Icon, label, fn]) => <button key={label} className="action" onClick={fn}><Icon size={18} />{label}</button>)}</div>
        </div>
      </div>
      {upload && <UploadResourceModal onClose={() => setUpload(false)} />}
    </div>
  );
}
