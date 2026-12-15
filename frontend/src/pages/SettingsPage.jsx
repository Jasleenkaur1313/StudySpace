import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { PageHeader } from '../components/UI.jsx';
import { authService } from '../services/authService.js';
import { initials } from '../utils/format.js';

export default function SettingsPage() {
  const { user, setUser, prefs, setPrefs } = useApp();
  const navigate = useNavigate();
  const logout = async () => { await authService.logout().catch(() => {}); setUser(null); navigate('/login'); };
  return (
    <>
      <PageHeader title="Settings" subtitle="Your profile and preferences." />
      <div className="grid-2">
        <div className="card"><h3>Profile</h3><div className="row gap center mt-s"><div className="avatar lg">{initials(user.name)}</div><div><strong>{user.name}</strong><div className="muted small">{user.email}</div></div></div></div>
        <div className="card"><h3>Preferences</h3>
          <label className="mt-s">Theme<select className="input" value={prefs.theme} onChange={(e) => setPrefs({ ...prefs, theme: e.target.value })}><option value="ivory">Ivory</option><option value="sand">Sand</option></select></label></div>
        <div className="card"><h3>Session</h3><p className="muted small">Sign out of your account on this browser.</p><button className="btn ghost mt-s" onClick={logout}>Logout</button></div>
      </div>
    </>
  );
}
