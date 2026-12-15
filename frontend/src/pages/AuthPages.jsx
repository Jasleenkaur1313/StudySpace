import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, User } from 'lucide-react';
import AuthLayout from '../layouts/AuthLayout.jsx';
import { authService } from '../services/authService.js';
import { useApp } from '../context/AppContext.jsx';
import { validateEmail, validatePassword, validateName } from '../utils/validation.js';

function Password({ label, value, onChange, error, placeholder, hint }) {
  const [show, setShow] = useState(false);
  return (
    <label>{label}
      <div className="field"><Lock size={16} /><input type={show ? 'text' : 'password'} value={value} onChange={onChange} placeholder={placeholder} />
        <button type="button" className="icon-btn" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'}>{show ? <EyeOff size={16} /> : <Eye size={16} />}</button></div>
      {error ? <span className="error">{error}</span> : hint && <span className="muted tiny">{hint}</span>}
    </label>
  );
}

export function LoginPage() {
  const { setUser, toast } = useApp();
  const navigate = useNavigate();
  const [f, setF] = useState({ email: '', password: '', remember: true });
  const [errs, setErrs] = useState({});
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    const er = { email: validateEmail(f.email), password: f.password ? '' : 'Enter your password.' };
    setErrs(er); if (er.email || er.password) return;
    setBusy(true);
    try {
      const u = await authService.login(f);
      setUser(u); toast(`Welcome back, ${u.name.split(' ')[0]}.`); navigate('/dashboard');
    } catch (err) { toast(err.message, 'warn'); setBusy(false); }
  };
  return (
    <AuthLayout title="Welcome back" subtitle="Continue your learning journey">
      <form onSubmit={submit} className="form" noValidate>
        <label>Email address<div className="field"><Mail size={16} /><input type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} placeholder="you@example.com" /></div>{errs.email && <span className="error">{errs.email}</span>}</label>
        <Password label="Password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} error={errs.password} placeholder="Your password" />
        <label className="check"><input type="checkbox" checked={f.remember} onChange={(e) => setF({ ...f, remember: e.target.checked })} /> Remember me for 7 days</label>
        <button className="btn primary block" disabled={busy}>{busy ? 'Signing in…' : 'Login'}</button>
        <Link to="/register" className="btn ghost block">Create an account</Link>
      </form>
    </AuthLayout>
  );
}

export function RegisterPage() {
  const { setUser, toast } = useApp();
  const navigate = useNavigate();
  const [f, setF] = useState({ name: '', email: '', password: '', confirm: '' });
  const [errs, setErrs] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    const er = { name: validateName(f.name), email: validateEmail(f.email), password: validatePassword(f.password), confirm: f.confirm !== f.password ? 'Passwords don’t match.' : '' };
    setErrs(er); if (Object.values(er).some(Boolean)) return;
    setBusy(true);
    try { const u = await authService.register(f); setUser(u); toast('Account created. Welcome to StudySpace!'); navigate('/dashboard'); }
    catch (err) { toast(err.message, 'warn'); setBusy(false); }
  };
  return (
    <AuthLayout title="Create your account" subtitle="Join a community of learners">
      <form onSubmit={submit} className="form" noValidate>
        <label>Full name<div className="field"><User size={16} /><input value={f.name} onChange={set('name')} placeholder="Jasleen Kaur" /></div>{errs.name && <span className="error">{errs.name}</span>}</label>
        <label>Email address<div className="field"><Mail size={16} /><input type="email" value={f.email} onChange={set('email')} placeholder="you@example.com" /></div>{errs.email && <span className="error">{errs.email}</span>}</label>
        <Password label="Password" value={f.password} onChange={set('password')} error={errs.password} placeholder="Create a password" hint="8+ characters with a capital, a small letter, a number and a symbol." />
        <Password label="Confirm password" value={f.confirm} onChange={set('confirm')} error={errs.confirm} placeholder="Confirm your password" />
        <button className="btn primary block" disabled={busy}>{busy ? 'Creating account…' : 'Create account'}</button>
        <Link to="/login" className="btn ghost block">I already have an account</Link>
      </form>
    </AuthLayout>
  );
}
