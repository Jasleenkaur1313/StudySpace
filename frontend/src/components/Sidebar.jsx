import { NavLink, useNavigate } from 'react-router-dom';
import { BookOpen, LayoutDashboard, Layers, Library, UploadCloud, Brain, CalendarDays, Bookmark, Settings, LogOut } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { authService } from '../services/authService.js';
import { initials } from '../utils/format.js';

const NAV = [
  ['/dashboard', 'Dashboard', LayoutDashboard], ['/subjects', 'My Subjects', Layers], ['/library', 'Resource Library', Library],
  ['/uploads', 'My Uploads', UploadCloud], ['/practice', 'Train Your Brain', Brain], ['/planner', 'Study Planner', CalendarDays],
  ['/saved', 'Saved Resources', Bookmark],
];

export function Logo({ size = 26 }) { return <div className="logo"><BookOpen size={size} /><span>StudySpace</span></div>; }

export default function Sidebar({ open, onClose }) {
  const { user, setUser } = useApp();
  const navigate = useNavigate();
  const logout = async () => { await authService.logout().catch(() => {}); setUser(null); navigate('/login'); };
  return (
    <>
      {open && <div className="scrim" onClick={onClose} />}
      <aside className={'sidebar' + (open ? ' open' : '')}>
        <Logo />
        <nav>
          {NAV.map(([to, label, Icon]) => (
            <NavLink key={to} to={to} onClick={onClose} className={({ isActive }) => 'nav-item' + (isActive ? ' active' : '')}><Icon size={18} />{label}</NavLink>
          ))}
        </nav>
        <div className="side-bottom">
          <NavLink to="/settings" onClick={onClose} className={({ isActive }) => 'nav-item' + (isActive ? ' active' : '')}><Settings size={18} />Settings</NavLink>
          <button className="nav-item" onClick={logout}><LogOut size={18} />Logout</button>
          <div className="profile-mini"><div className="avatar">{initials(user?.name)}</div><div><strong>{user?.name}</strong><div className="muted small">Student</div></div></div>
        </div>
      </aside>
    </>
  );
}
