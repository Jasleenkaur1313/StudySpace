import { useRef, useState } from 'react';
import { UploadCloud } from 'lucide-react';
import { Modal } from './UI.jsx';
import { ACCEPT, processFile, uploadFile, updateUpload } from '../services/uploadService.js';
import { fmtSize } from '../utils/format.js';
import { useApp } from '../context/AppContext.jsx';

export default function UploadResourceModal({ onClose, edit }) {
  const { setUploads, uploads, subjects, toast } = useApp();
  const [file, setFile] = useState(null);
  const [drag, setDrag] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [f, setF] = useState({ title: edit?.title || '', unit: edit?.unit || '', description: edit?.description || '', link: edit?.link || '' });
  // Subject choice: an app subject (its id), a subject the student wrote before ('c:Name'), or 'new' (write a new one).
  const myOwn = [...new Set(uploads.map((u) => u.customSubject).filter(Boolean))];
  const [choice, setChoice] = useState(edit ? (edit.customSubject ? 'c:' + edit.customSubject : edit.subject?.id) : subjects[0]?.id || 'new');
  const [newName, setNewName] = useState('');
  const input = useRef();
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const units = subjects.find((s) => s.id === choice)?.units || []; // units only exist for app subjects

  const pick = (file) => {
    if (!file) return;
    setFile(file); setErr('');
    if (!f.title) setF((p) => ({ ...p, title: file.name.replace(/\.[^.]+$/, '') }));
  };
  const submit = async (e) => {
    e.preventDefault();
    if (!f.title.trim()) return setErr('Give this resource a title.');
    // Turn the choice into the two fields the server saves.
    let subject = '', customSubject = '';
    if (choice === 'new') customSubject = newName.trim();
    else if (choice.startsWith('c:')) customSubject = choice.slice(2);
    else subject = choice;
    if (!subject && !customSubject) return setErr('Choose a subject or write your own.');
    const fields = { ...f, subject, customSubject, unit: subject ? f.unit : '' };
    setBusy(true);
    try {
      if (edit) {
        const saved = await updateUpload(edit.id, fields);
        setUploads((u) => u.map((x) => (x.id === edit.id ? saved : x)));
        toast('Details updated');
      } else {
        if (!file) { setBusy(false); return setErr('Choose a file first, or drag one in.'); }
        const res = await processFile(file);
        const saved = await uploadFile(file, { ...fields, status: res.status, pages: res.pages, text: res.text, message: res.message });
        setUploads((u) => [saved, ...u]);
        toast(res.status === 'ready' ? 'Uploaded. Text read and ready for practice.' : res.message || 'Uploaded.', res.status === 'ready' ? 'ok' : 'warn');
      }
      onClose();
    } catch (er) { setErr(er.message); setBusy(false); }
  };

  return (
    <Modal title={edit ? 'Edit resource details' : 'Upload a resource'} onClose={onClose}>
      <form onSubmit={submit} className="form">
        {!edit && (
          <div className={'drop' + (drag ? ' over' : '')} onClick={() => input.current.click()}
            onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)}
            onDrop={(e) => { e.preventDefault(); setDrag(false); pick(e.dataTransfer.files[0]); }}>
            <UploadCloud size={26} />
            <strong>{file ? file.name : 'Drag a file here, or click to choose'}</strong>
            <span className="muted small">{file ? fmtSize(file.size) : 'PDF and PPTX work best. TXT and MD are read too. Max 25 MB.'}</span>
            <input ref={input} type="file" hidden accept={ACCEPT} onChange={(e) => pick(e.target.files[0])} />
          </div>
        )}
        <label>Title<input className="input" value={f.title} onChange={set('title')} placeholder="e.g. DBMS Important Topics" /></label>
        <div className="grid-2">
          <label>Subject
            <select className="input" value={choice} onChange={(e) => { setChoice(e.target.value); setF({ ...f, unit: '' }); }}>
              <optgroup label="Subjects">{subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</optgroup>
              {myOwn.length > 0 && <optgroup label="My own subjects">{myOwn.map((n) => <option key={n} value={'c:' + n}>{n}</option>)}</optgroup>}
              <option value="new">+ Write my own subject</option>
            </select></label>
          {choice === 'new'
            ? <label>My subject name<input className="input" value={newName} maxLength={40} onChange={(e) => setNewName(e.target.value)} placeholder="e.g. Backend Development" autoFocus /></label>
            : units.length > 0 && <label>Unit<select className="input" value={f.unit} onChange={set('unit')}><option value="">Not set</option>{units.map((u) => <option key={u.id} value={u.id}>{u.title}</option>)}</select></label>}
        </div>
        <label>Description<textarea className="input" rows={2} value={f.description} onChange={set('description')} placeholder="What does this cover?" /></label>
        <label>Source or reference link<input className="input" value={f.link} onChange={set('link')} placeholder="https://" /></label>
        {err && <p className="error">{err}</p>}
        <div className="row gap end"><button type="button" className="btn ghost" onClick={onClose}>Cancel</button>
          <button className="btn primary" disabled={busy}>{busy ? 'Saving…' : edit ? 'Save changes' : 'Upload resource'}</button></div>
      </form>
    </Modal>
  );
}
