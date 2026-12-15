import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, LayoutGrid, List, FilterX } from 'lucide-react';
import { TYPES, SOURCES } from '../data/data.js';
import { useApp } from '../context/AppContext.jsx';
import { ResourceCard, ResourcePreview } from '../components/ResourceCard.jsx';
import { PageHeader, EmptyState, Skeleton } from '../components/UI.jsx';
import useResources from '../hooks/useResources.js';

export default function ResourceLibraryPage() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') || '';
  const [f, setF] = useState({ subject: 'all', type: 'all', source: 'all', sort: 'recent' });
  const [view, setView] = useState('grid');
  const [preview, setPreview] = useState(null);
  const { subjects } = useApp();
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const { list, loading, error } = useResources({ q, ...f }); // search + filters run in MongoDB
  const clear = () => { setF({ subject: 'all', type: 'all', source: 'all', sort: 'recent' }); setParams({}); };
  return (
    <>
      <PageHeader title="Resource Library" subtitle="Find notes, books, previous-year papers and more." />
      <div className="card filters">
        <div className="search grow"><Search size={16} /><input value={q} onChange={(e) => setParams(e.target.value ? { q: e.target.value } : {})} placeholder="Search by title, subject or topic…" aria-label="Search library" /></div>
        <select className="input w-auto" value={f.subject} onChange={set('subject')} aria-label="Subject"><option value="all">All subjects</option>{subjects.map((s) => <option key={s.id} value={s.slug}>{s.short}</option>)}</select>
        <select className="input w-auto" value={f.type} onChange={set('type')} aria-label="Type"><option value="all">All types</option>{Object.entries(TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <select className="input w-auto" value={f.source} onChange={set('source')} aria-label="Source"><option value="all">All sources</option>{SOURCES.map((s) => <option key={s}>{s}</option>)}</select>
        <select className="input w-auto" value={f.sort} onChange={set('sort')} aria-label="Sort"><option value="recent">Recently added</option><option value="title">Title A–Z</option></select>
        <div className="seg"><button className={view === 'grid' ? 'on' : ''} onClick={() => setView('grid')} aria-label="Grid view"><LayoutGrid size={16} /></button><button className={view === 'list' ? 'on' : ''} onClick={() => setView('list')} aria-label="List view"><List size={16} /></button></div>
      </div>
      <div className="row between small muted mt-s"><span>{list.length} resource{list.length !== 1 && 's'}</span><button className="link-btn" onClick={clear}><FilterX size={14} /> Clear filters</button></div>
      {loading ? <div className="grid-3 mt"><Skeleton h={120} n={6} /></div> : error ? <p className="error mt">{error}</p> : list.length === 0
        ? <EmptyState icon={Search} title="Nothing matches those filters" text="Try a different keyword or clear the filters."><button className="btn primary" onClick={clear}>Clear filters</button></EmptyState>
        : <div className={(view === 'grid' ? 'grid-3' : 'stack') + ' mt'}>{list.map((r) => <ResourceCard key={r.id} r={r} view={view} onPreview={setPreview} />)}</div>}
      {preview && <ResourcePreview r={preview} onClose={() => setPreview(null)} />}
    </>
  );
}
