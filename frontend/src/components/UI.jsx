import { useEffect } from 'react';
import { X, FileText, BookOpen, Link2, ScrollText, HelpCircle, StickyNote, Binary, Database, Cpu, Bot } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';

export const typeIcon = { notes: StickyNote, pdf: FileText, book: BookOpen, paper: ScrollText, practice: HelpCircle, link: Link2 };
export const subjectIcon = { binary: Binary, database: Database, cpu: Cpu, bot: Bot };

export function PageHeader({ title, subtitle, children }) {
  return (
    <div className="page-header">
      <div><h1>{title}</h1>{subtitle && <p className="muted">{subtitle}</p>}</div>
      {children && <div className="row gap">{children}</div>}
    </div>
  );
}

export function ProgressBar({ value, tone = 'sage' }) {
  return <div className="progress" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}><span className={tone} style={{ width: value + '%' }} /></div>;
}

export function Modal({ title, onClose, children, wide }) {
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', k); return () => document.removeEventListener('keydown', k);
  }, [onClose]);
  return (
    <div className="backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={'modal' + (wide ? ' wide' : '')} role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-head"><h2>{title}</h2><button className="icon-btn" onClick={onClose} aria-label="Close"><X size={18} /></button></div>
        {children}
      </div>
    </div>
  );
}

export function ConfirmDialog({ title, message, confirmLabel = 'Delete', onConfirm, onCancel }) {
  return (
    <Modal title={title} onClose={onCancel}>
      <p className="muted">{message}</p>
      <div className="row gap end mt"><button className="btn ghost" onClick={onCancel}>Cancel</button><button className="btn danger" onClick={onConfirm}>{confirmLabel}</button></div>
    </Modal>
  );
}

export function EmptyState({ icon: Icon, title, text, children }) {
  return (
    <div className="empty">
      <div className="empty-art"><Icon size={28} /></div>
      <h3>{title}</h3><p className="muted">{text}</p>{children}
    </div>
  );
}

export function Badge({ source }) {
  const cls = { 'Verified Source': 'sage', 'Syllabus Mapped': 'sage', 'Student Uploaded': 'lav', 'External Resource': 'sand' }[source] || 'sand';
  return <span className={'badge ' + cls}>{source}</span>;
}

export function ToastHost() {
  const { toasts } = useApp();
  return <div className="toasts" aria-live="polite">{toasts.map((t) => <div key={t.id} className={'toast ' + t.type}>{t.message}</div>)}</div>;
}

export function Skeleton({ h = 90, n = 1 }) {
  return <>{Array.from({ length: n }).map((_, i) => <div key={i} className="skeleton" style={{ height: h }} />)}</>;
}
