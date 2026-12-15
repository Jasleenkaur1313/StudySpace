import { Bot, PanelRight, Maximize2 } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';

// The round button. It asks "Half screen or full screen?" and then opens the chatbot in that size.
export default function ChatbotButton() {
  const { chat, openChat, askChatSize } = useApp();
  if (chat.open) return null; // while the chat is open, it has its own close button
  return (
    <>
      {chat.ask && (
        <div className="chat-ask" role="dialog" aria-label="Choose chat size">
          <strong>Open Study Assistant</strong>
          <button className="ask-opt" onClick={() => openChat(chat.docId, true, 'half')}><PanelRight size={20} /><span>Half screen<small>Chat beside your work</small></span></button>
          <button className="ask-opt" onClick={() => openChat(chat.docId, true, 'full')}><Maximize2 size={20} /><span>Full screen<small>Big space for long answers</small></span></button>
        </div>
      )}
      <button className="chat-fab" onClick={askChatSize} aria-label="Ask Study Assistant">
        <Bot size={26} />{!chat.ask && <span className="tip">Ask Study Assistant</span>}
      </button>
    </>
  );
}
