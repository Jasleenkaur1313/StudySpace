import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { subjectIcon, ProgressBar } from './UI.jsx';

export default function SubjectCard({ s }) {
  const navigate = useNavigate();
  const Icon = subjectIcon[s.icon];
  return (
    <button className="card subject-card" onClick={() => navigate('/subjects/' + s.slug)}>
      <div className="subject-icon"><Icon size={22} /></div>
      <h3>{s.name}</h3>
      <p className="muted small clamp">{s.description}</p>
      <div className="row between small mt-s"><span>{s.resourceCount} resources</span><span>{s.progress}%</span></div>
      <ProgressBar value={s.progress} />
      <span className="open-link">Open subject <ArrowRight size={14} /></span>
    </button>
  );
}
