import { useState, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from '../components/Sidebar.jsx';
import Topbar from '../components/Topbar.jsx';
import ChatbotButton from '../components/ChatbotButton.jsx';
import ChatbotPanel from '../components/ChatbotPanel.jsx';

export default function DashboardLayout() {
  const [open, setOpen] = useState(false);        // phone: sidebar slides in
  const [hidden, setHidden] = useState(false);     // computer: sidebar is hidden
  const { pathname } = useLocation();
  useEffect(() => { setOpen(false); window.scrollTo(0, 0); }, [pathname]);
  // The three-bars button: on a phone it opens the sidebar, on a computer it hides / shows it.
  const toggleMenu = () => (window.innerWidth <= 860 ? setOpen(!open) : setHidden(!hidden));
  return (
    <div className={'app' + (hidden ? ' side-hidden' : '')}>
      <Sidebar open={open} onClose={() => setOpen(false)} />
      <div className="main">
        <Topbar onMenu={toggleMenu} />
        <main className="content"><div key={pathname} className="page"><Outlet /></div></main>
      </div>
      <ChatbotPanel />
      <ChatbotButton />
    </div>
  );
}
