import { Link } from 'react-router-dom';
import { ArrowRight, FolderOpen, ShieldCheck, CalendarCheck, Brain } from 'lucide-react';
import { Logo } from '../components/Sidebar.jsx';

const FEATURES = [[FolderOpen, 'Organize study materials'], [ShieldCheck, 'Find syllabus-mapped resources'], [CalendarCheck, 'Plan your learning'], [Brain, 'Train your brain before exams']];

export default function LandingPage() {
  return (
    <div className="landing">
      <header className="land-nav"><Logo /><nav className="row gap center"><a href="#features">Features</a><Link to="/register">Register</Link><Link to="/login" className="btn primary sm">Login</Link></nav></header>
      <section className="hero">
        <div>
          <h1>Your Syllabus.<br />Your Resources.<br />Your Study Space.</h1>
          <p className="lead">One place to find, organize and revise everything for your courses, from notes and PDFs to practice questions.</p>
          <div className="row gap wrap"><Link to="/register" className="btn primary">Get started <ArrowRight size={16} /></Link><Link to="/login" className="btn ghost">Login</Link></div>
        </div>
        <div className="hero-art" aria-hidden="true"><div className="book b1" /><div className="book b2" /><div className="book b3" /><div className="note-card">Good<br />Notes<br />Better<br />Results.</div></div>
      </section>
      <section id="features" className="feat-row">{FEATURES.map(([Icon, t]) => <div key={t} className="feat"><div className="subject-icon"><Icon size={22} /></div><span>{t}</span></div>)}</section>
    </div>
  );
}
