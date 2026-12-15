import { useState } from 'react';
import { Search, Bell, Menu } from 'lucide-react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { fmtToday, initials } from '../utils/format.js';

const CRUMBS = { dashboard: 'Dashboard', subjects: 'My Subjects', library: 'Resource Library', uploads: 'My Uploads', practice: 'Train Your Brain', planner: 'Study Planner', saved: 'Saved Resources', settings: 'Settings' };

export default function Topbar({ onMenu }) {
  const { user, toast, tasks } = useApp();
  const [q, setQ] = useState('');
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const seg = pathname.split('/')[1];
  const due = tasks.filter((t) => !t.done).length;
  return (
    <header className="topbar">
      <button className="icon-btn menu-btn" onClick={onMenu} aria-label="Open or close menu" title="Menu"><Menu size={20} /></button>
      <form className="search" onSubmit={(e) => { e.preventDefault(); navigate('/library?q=' + encodeURIComponent(q)); }}>
        <Search size={16} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search notes, subjects, topics…" aria-label="Search resources" />
      </form>
      <div className="crumb muted small"><Link to="/dashboard">Home</Link> / {CRUMBS[seg] || ''}</div>
      <div className="row gap center">
        <span className="muted small date">{fmtToday()}</span>
        <button className="icon-btn" aria-label="Notifications" onClick={() => toast(due ? `${due} task(s) still open in your planner.` : 'You’re all caught up.')}><Bell size={19} />{due > 0 && <i className="dot" />}</button>
        <button className="avatar avatar-btn" onClick={() => navigate('/settings')} title="Open settings" aria-label="Open settings">{initials(user?.name)}</button>
      </div>
    </header>
  );
}
