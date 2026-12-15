import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Bookmark } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { TYPES } from '../data/data.js';
import useResources from '../hooks/useResources.js';
import { ResourceCard, ResourcePreview } from '../components/ResourceCard.jsx';
import { PageHeader, EmptyState } from '../components/UI.jsx';

export default function SavedResourcesPage() {
  const { saved } = useApp();
  const [q, setQ] = useState('');
  const [type, setType] = useState('all');
  const [preview, setPreview] = useState(null);
  const { list } = useResources({ saved: true, q, type });
  const shown = list.filter((r) => saved.includes(r.id)); // un-saving removes it from the screen at once
  return (
    <>
      <PageHeader title="Saved Resources" subtitle="Your bookmarked study material." />
      {saved.length === 0 ? <EmptyState icon={Bookmark} title="Nothing saved yet" text="Bookmark resources in the library to find them here."><Link className="btn primary" to="/library">Browse the library</Link></EmptyState> : (
        <>
          <div className="card filters"><div className="search grow"><Search size={16} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search saved resources…" aria-label="Search saved" /></div>
            <select className="input w-auto" value={type} onChange={(e) => setType(e.target.value)} aria-label="Type"><option value="all">All types</option>{Object.entries(TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
          <div className="grid-3 mt">{shown.map((r) => <ResourceCard key={r.id} r={r} onPreview={setPreview} />)}</div>
          {shown.length === 0 && <EmptyState icon={Search} title="No saved resources match" text="Change the search or type filter." />}
        </>)}
      {preview && <ResourcePreview r={preview} onClose={() => setPreview(null)} />}
    </>
  );
}
