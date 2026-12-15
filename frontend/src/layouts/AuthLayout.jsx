import { Link } from 'react-router-dom';
import { Leaf } from 'lucide-react';
import { Logo } from '../components/Sidebar.jsx';

export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <Leaf className="leaf tl" size={90} strokeWidth={1} /><Leaf className="leaf br" size={80} strokeWidth={1} />
        <Link to="/"><Logo size={30} /></Link>
        <h1>{title}</h1><p className="muted">{subtitle}</p>
        {children}
      </div>
    </div>
  );
}
