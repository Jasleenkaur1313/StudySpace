import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, UploadCloud, Eye, Pencil, Trash2, Brain, Bot, RefreshCw, FileText, ExternalLink } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { PageHeader, EmptyState, Modal, ConfirmDialog } from '../components/UI.jsx';
import UploadResourceModal from '../components/UploadResourceModal.jsx';
import { processFile, updateUpload, deleteUpload } from '../services/uploadService.js';
import { fmtDate, fmtSize } from '../utils/format.js';

const STATUS = { ready: ['Text ready', 'sage'], 'no-text': ['No text found', 'sand'], unsupported: ['Metadata only', 'sand'], error: ['Unreadable', 'warn'] };

export default function MyUploadsPage() {
  const { uploads, setUploads, toast } = useApp();
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [modal, setModal] = useState(null); // 'new' | {edit}
  const [view, setView] = useState(null);
  const [del, setDel] = useState(null);
  const retryRef = useRef(); const retryId = useRef();
  const list = uploads.filter((u) => (u.title + u.fileName).toLowerCase().includes(q.toLowerCase()));

  const retry = async (e) => {
    const file = e.target.files[0]; e.target.value = ''; if (!file) return;
    try {
      const res = await processFile(file);
      const saved = await updateUpload(retryId.current, { status: res.status, text: res.text || '', pages: res.pages, message: res.message || '' });
      setUploads((us) => us.map((u) => (u.id === saved.id ? saved : u)));
      toast(res.status === 'ready' ? 'Text extracted. Ready for practice.' : res.message, res.status === 'ready' ? 'ok' : 'warn');
    } catch (er) { toast(er.message, 'warn'); }
  };
  const remove = async () => {
    try { await deleteUpload(del.id); setUploads(uploads.filter((x) => x.id !== del.id)); toast('Upload deleted'); }
    catch (er) { toast(er.message, 'warn'); }
    setDel(null);
  };

  return (
    <>
      <PageHeader title="My Uploads" subtitle="View and manage your study materials.">
        <button className="btn primary" onClick={() => setModal('new')}><UploadCloud size={16} /> Upload Resource</button>
      </PageHeader>
      <div className="search mt"><Search size={16} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search your uploads…" aria-label="Search uploads" /></div>
      <input ref={retryRef} type="file" hidden accept=".pdf,.pptx,.txt,.md" onChange={retry} />
      {uploads.length === 0 ? <EmptyState icon={FileText} title="No uploads yet" text="Upload a PDF to organize it by subject and practice from it."><button className="btn primary" onClick={() => setModal('new')}>Upload your first document</button></EmptyState> : (
        <div className="stack mt">{list.map((u) => { const [label, tone] = STATUS[u.status] || STATUS.error; return (
          <div key={u.id} className="card upload-row">
            <div className="res-icon t-pdf"><FileText size={22} /></div>
            <div className="grow"><strong>{u.title}</strong>
              <div className="muted small">{u.fileName} · {u.fileType} · {fmtSize(u.size)} · {u.subjectName} · {fmtDate(u.date)}</div>
              <div className="row gap wrap mt-s"><span className={'badge ' + tone}>{label}</span>{u.message && <span className="muted tiny">{u.message}</span>}</div>
            </div>
            <div className="row gap wrap end">
              <button className="icon-btn" title="Preview" aria-label="Preview" onClick={() => setView(u)}><Eye size={17} /></button>
              <button className="icon-btn" title="Edit details" aria-label="Edit details" onClick={() => setModal({ edit: u })}><Pencil size={17} /></button>
              {u.status !== 'ready' && <button className="icon-btn" title="Retry with a file" aria-label="Retry parsing" onClick={() => { retryId.current = u.id; retryRef.current.click(); }}><RefreshCw size={17} /></button>}
              <button className="btn ghost sm" disabled={u.status !== 'ready'} onClick={() => navigate('/practice?source=u:' + u.id)}><Brain size={14} /> Generate Practice</button>
              <AskButton id={u.id} />
              <a className="icon-btn" title="Open original file" aria-label="Open original file" href={u.fileUrl} target="_blank" rel="noreferrer"><ExternalLink size={17} /></a>
              <button className="icon-btn danger-t" title="Delete" aria-label="Delete" onClick={() => setDel(u)}><Trash2 size={17} /></button>
            </div>
          </div>); })}
          {list.length === 0 && <EmptyState icon={Search} title="No uploads match" text="Try a different search." />}</div>)}
      {modal && <UploadResourceModal edit={modal.edit} onClose={() => setModal(null)} />}
      {del && <ConfirmDialog title="Delete this upload?" message={`“${del.title}” and its file will be deleted.`} onCancel={() => setDel(null)} onConfirm={remove} />}
      {view && (
        <Modal title={view.title} onClose={() => setView(null)} wide>
          <p className="muted small">{view.fileName} · {fmtSize(view.size)}{view.pages ? ` · ${view.pages} pages` : ''}</p>
          {view.description && <p>{view.description}</p>}
          {view.link && <p className="small">Reference: <a className="link" href={view.link} target="_blank" rel="noreferrer">{view.link}</a></p>}
          <h4>Extracted text</h4>
          {view.text ? <div className="excerpt">{view.text.slice(0, 1800)}{view.text.length > 1800 && '…'}</div> : <p className="muted">{view.message || 'No text extracted from this file.'}</p>}
          <div className="row gap end mt"><a className="btn ghost" href={view.fileUrl} target="_blank" rel="noreferrer">Open original file</a></div>
        </Modal>)}
    </>
  );
}

function AskButton({ id }) {
  const { openChat } = useApp();
  return <button className="btn ghost sm" onClick={() => openChat(id)}><Bot size={14} /> Ask Assistant</button>;
}
