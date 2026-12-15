import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useLocalStorage } from '../utils/storage.js';
import { authService } from '../services/authService.js';
import { api } from '../services/api.js';
import { uid } from '../utils/format.js';

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);   // true while we ask the server "is this user logged in?"
  const [subjects, setSubjects] = useState([]);
  const [uploads, setUploads] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [history, setHistory] = useState([]);
  const [prefs, setPrefs] = useLocalStorage('ss_prefs', { theme: 'ivory' });
  const [toasts, setToasts] = useState([]);
  const [chat, setChat] = useState({ open: false, docId: '', size: 'half', ask: false });

  const toast = useCallback((message, type = 'ok') => {
    const id = uid();
    setToasts((t) => [...t, { id, message, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);

  // On first load: the cookie tells the server who we are.
  useEffect(() => { authService.me().then(setUser).catch(() => {}).finally(() => setChecking(false)); }, []);

  // Whenever a user logs in, load all of their data from MongoDB.
  useEffect(() => {
    if (!user) { setSubjects([]); setUploads([]); setTasks([]); setHistory([]); return; }
    Promise.all([api('/subjects'), api('/uploads'), api('/tasks'), api('/sessions')])
      .then(([s, u, t, h]) => { setSubjects(s); setUploads(u); setTasks(t); setHistory(h); })
      .catch((e) => toast(e.message, 'warn'));
  }, [user?.id]); // eslint-disable-line

  const saved = user?.saved || [];
  const toggleSave = async (id) => {
    try {
      const { saved: now } = await api(`/resources/${id}/save`, 'POST');
      setUser({ ...user, saved: now });
      toast(saved.includes(id) ? 'Removed from saved resources' : 'Saved to your resources');
    } catch (e) { toast(e.message, 'warn'); }
  };

  // Reload the subject list (progress changes after a practice session).
  const refreshSubjects = () => api('/subjects').then(setSubjects).catch(() => {});

  // Everything the user can practice from or chat about = their uploads.
  const sources = uploads.map((u) => ({ id: u.id, title: u.title, subjectName: u.subjectName, subjectShort: u.subjectShort, kind: u.fileType, text: u.text || '', status: u.status }));
  // openChat(docId, open, size): opens or closes the chatbot. The size ('half' or 'full') is remembered.
  const openChat = (docId = chat.docId, open = true, size = chat.size) => setChat({ open, docId, size, ask: false });
  const askChatSize = () => setChat({ ...chat, ask: !chat.ask }); // shows the "half or full screen?" choice

  const value = { user, setUser, checking, subjects, saved, toggleSave, uploads, setUploads, tasks, setTasks, history, setHistory,
    refreshSubjects, prefs, setPrefs, toasts, toast, chat, openChat, askChatSize, sources };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
