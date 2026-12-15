import { useEffect, useRef, useState } from 'react';
import { Bot, Send, Trash2, X, Maximize2, Minimize2, PanelLeft, SquarePen } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useApp } from '../context/AppContext.jsx';
import { api } from '../services/api.js';

const STARTERS = ['Explain a stack in simple words', 'What is a Mongoose schema?', 'Difference between SQL and MongoDB'];

// Real AI chat. Every chat is saved in MongoDB, and the side list shows the recent chats.
export default function ChatbotPanel() {
  const { chat, openChat, sources, toast } = useApp();
  const [chats, setChats] = useState([]);      // recent chats (title only)
  const [chatId, setChatId] = useState('');    // the chat we are in ('' = a new chat)
  const [msgs, setMsgs] = useState([]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [showList, setShowList] = useState(chat.size === 'full'); // side list open or closed
  const end = useRef();

  // Load the recent chats list when the chat opens.
  useEffect(() => { if (chat.open) api('/chats').then(setChats).catch(() => {}); }, [chat.open]);
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth' }); }, [msgs, busy]);

  if (!chat.open) return null;

  const newChat = () => { setChatId(''); setMsgs([]); setText(''); };
  const openOld = (id) => {
    api('/chats/' + id).then((c) => { setChatId(id); setMsgs(c.messages); if (window.innerWidth < 900) setShowList(false); }).catch((e) => toast(e.message, 'warn'));
  };
  const removeChat = (id) => {
    api('/chats/' + id, 'DELETE').then(() => { setChats((l) => l.filter((c) => c.id !== id)); if (id === chatId) newChat(); }).catch((e) => toast(e.message, 'warn'));
  };

  const send = async (question) => {
    const q = (question ?? text).trim();
    if (!q || busy) return;
    setMsgs((m) => [...m, { role: 'user', text: q }]); setText(''); setBusy(true);
    try {
      const { reply, chat: saved } = await api('/chats', 'POST', { text: q, uploadId: chat.docId || undefined, chatId: chatId || undefined });
      setMsgs((m) => [...m, { role: 'model', text: reply }]);
      setChatId(saved.id);
      setChats((l) => [saved, ...l.filter((c) => c.id !== saved.id)]); // newest chat goes to the top
    } catch (e) { toast(e.message, 'warn'); setMsgs((m) => m.slice(0, -1)); setText(q); }
    setBusy(false);
  };

  return (
    <section className={'chat-panel ' + chat.size} aria-label="Study Assistant">
      <header className="chat-head">
        <div className="row gap center">
          <button className="icon-btn" aria-label="Show or hide recent chats" title="Recent chats" onClick={() => setShowList(!showList)}><PanelLeft size={18} /></button>
          <Bot size={20} /><strong>Study Assistant</strong>
        </div>
        <div className="row">
          <button className="icon-btn" aria-label={chat.size === 'full' ? 'Half screen' : 'Full screen'} title={chat.size === 'full' ? 'Half screen' : 'Full screen'} onClick={() => openChat(chat.docId, true, chat.size === 'full' ? 'half' : 'full')}>
            {chat.size === 'full' ? <Minimize2 size={17} /> : <Maximize2 size={17} />}</button>
          <button className="icon-btn" aria-label="Close chat" onClick={() => openChat('', false)}><X size={19} /></button>
        </div>
      </header>

      <div className="chat-layout">
        {showList && (
          <aside className="chat-side">
            <button className="btn ghost block" onClick={newChat}><SquarePen size={16} /> New chat</button>
            <div className="side-label">Recent chats</div>
            <div className="chat-list">
              {chats.length === 0 && <p className="muted small">Your chats will appear here.</p>}
              {chats.map((c) => (
                <div key={c.id} className={'chat-item' + (c.id === chatId ? ' on' : '')}>
                  <button className="chat-title" onClick={() => openOld(c.id)} title={c.title}>{c.title}</button>
                  <button className="icon-btn del" aria-label="Delete chat" onClick={() => removeChat(c.id)}><Trash2 size={14} /></button>
                </div>
              ))}
            </div>
          </aside>
        )}

        <div className="chat-column">
          <div className="chat-ctx">
            <select className="input" value={chat.docId} onChange={(e) => openChat(e.target.value)} aria-label="Study material">
              <option value="">General questions</option>
              {sources.filter((s) => s.status === 'ready').map((s) => <option key={s.id} value={s.id}>Ask about: {s.title}</option>)}
            </select>
          </div>
          <div className="chat-body">
            {msgs.length === 0 && (
              <div className="stack">
                <div className="msg bot"><div className="msg-av"><Bot size={15} /></div><div className="bubble">Hi! Ask me anything about your subjects. Pick one of your uploads above and I will answer from it.</div></div>
                <div className="starters">{STARTERS.map((s) => <button key={s} className="chip" onClick={() => send(s)}>{s}</button>)}</div>
              </div>
            )}
            {msgs.map((m, i) => (
              <div key={i} className={'msg ' + (m.role === 'user' ? 'mine' : 'bot')}>
                {m.role !== 'user' && <div className="msg-av"><Bot size={15} /></div>}
                {/* The AI answers in markdown (bold, lists, code). ReactMarkdown shows it nicely. */}
                <div className={'bubble' + (m.role === 'user' ? '' : ' md')}>{m.role === 'user' ? m.text : <ReactMarkdown remarkPlugins={[remarkGfm]}>{m.text}</ReactMarkdown>}</div>
              </div>
            ))}
            {busy && <div className="msg bot"><div className="msg-av"><Bot size={15} /></div><div className="bubble typing"><i /><i /><i /></div></div>}
            <div ref={end} />
          </div>
          <form className="chat-input" onSubmit={(e) => { e.preventDefault(); send(); }}>
            <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Ask your study assistant…" aria-label="Your question" />
            <button className="send" disabled={!text.trim() || busy} aria-label="Send"><Send size={17} /></button>
          </form>
        </div>
      </div>
    </section>
  );
}
