import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Search, Brain } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { TYPES } from '../data/data.js';
import useResources from '../hooks/useResources.js';
import { ResourceCard, ResourcePreview } from '../components/ResourceCard.jsx';
import { PageHeader, ProgressBar, EmptyState } from '../components/UI.jsx';

export default function SubjectDetailsPage() {
  const { id } = useParams(); // the subject slug, e.g. dsa
  const { subjects } = useApp();
  const s = subjects.find((x) => x.slug === id);
  const navigate = useNavigate();
  const [tab, setTab] = useState('resources');
  const [unit, setUnit] = useState('all');
  const [type, setType] = useState('all');
  const [q, setQ] = useState('');
  const [preview, setPreview] = useState(null);
  const { list: all } = useResources({ subject: id, q, type });
  const list = all.filter((r) => unit === 'all' || r.unit === unit);
  if (!s) return <EmptyState icon={Search} title="Subject not found" text="That subject doesn’t exist."><Link className="btn primary" to="/subjects">Back to subjects</Link></EmptyState>;
  return (
    <>
      <div className="muted small"><Link to="/subjects">My Subjects</Link> / {s.short}</div>
      <PageHeader title={s.name} subtitle={s.description}>
        <button className="btn primary" onClick={() => navigate('/practice')}><Brain size={16} /> Practice This Subject</button>
      </PageHeader>
      <div className="card row gap center"><span className="small">Progress</span><div className="grow"><ProgressBar value={s.progress} /></div><strong>{s.progress}%</strong></div>
      <div className="tabs">{['resources', 'syllabus'].map((t) => <button key={t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>{t === 'resources' ? 'Resources' : 'Syllabus'}</button>)}</div>
      {tab === 'syllabus' ? (
        <div className="grid-2">{s.units.map((u) => (<div key={u.id} className="card"><h3>{u.title}</h3><ul className="plain">{u.topics.map((t) => <li key={t}>{t}</li>)}</ul></div>))}</div>
      ) : (
        <div className="split">
          <div className="card unit-list"><button className={unit === 'all' ? 'on' : ''} onClick={() => setUnit('all')}>All units</button>{s.units.map((u) => <button key={u.id} className={unit === u.id ? 'on' : ''} onClick={() => setUnit(u.id)}>{u.title}</button>)}</div>
          <div>
            <div className="row gap wrap"><div className="search grow"><Search size={16} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search in this subject…" aria-label="Search in subject" /></div>
              <select className="input w-auto" value={type} onChange={(e) => setType(e.target.value)} aria-label="Resource type"><option value="all">All types</option>{Object.entries(TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
            <div className="stack mt">{list.length === 0 ? <EmptyState icon={Search} title="No matching resources" text="Try another unit or type." /> : list.map((r) => <div key={r.id}><div className="muted tiny">{s.units.find((u) => u.id === r.unit)?.title} · {r.unit && 'Topic area'}</div><ResourceCard r={r} view="list" onPreview={setPreview} /></div>)}</div>
          </div>
        </div>
      )}
      {preview && <ResourcePreview r={preview} onClose={() => setPreview(null)} />}
    </>
  );
}
