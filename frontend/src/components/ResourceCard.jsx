import { Bookmark, Eye, ExternalLink } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { typeIcon, Badge, Modal } from './UI.jsx';
import { TYPES } from '../data/data.js';
import { fmtDate } from '../utils/format.js';

export function ResourceCard({ r, view = 'grid', onPreview }) {
  const { saved, toggleSave } = useApp();
  const Icon = typeIcon[r.type];
  const isSaved = saved.includes(r.id);
  return (
    <div className={'res-card ' + view}>
      <div className={'res-icon t-' + r.type}><Icon size={22} /></div>
      <div className="res-body">
        <div className="res-title">{r.title}</div>
        <div className="muted small">{r.subject?.name} · {TYPES[r.type]} · {fmtDate(r.added)}</div>
        <div className="row gap wrap mt-s"><Badge source={r.source} />
          <button className="link-btn" onClick={() => onPreview(r)}><Eye size={14} /> Preview</button>
        </div>
      </div>
      <button className={'icon-btn bm' + (isSaved ? ' on' : '')} onClick={() => toggleSave(r.id)} aria-label={isSaved ? 'Unsave resource' : 'Save resource'}>
        <Bookmark size={18} fill={isSaved ? 'currentColor' : 'none'} />
      </button>
    </div>
  );
}

export function ResourcePreview({ r, onClose }) {
  const unit = r.subject && r.unit ? r.unit.toUpperCase() : '';
  return (
    <Modal title={r.title} onClose={onClose} wide>
      <p className="muted small">{r.subject?.name} · {TYPES[r.type]}{unit && ` · ${unit}`} · Added {fmtDate(r.added)}</p>
      <div className="mt-s"><Badge source={r.source} /></div>
      <a className="btn primary mt" href={r.url} target="_blank" rel="noreferrer"><ExternalLink size={16} /> Open resource</a>
    </Modal>
  );
}
