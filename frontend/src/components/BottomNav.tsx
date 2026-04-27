import { NavLink } from 'react-router-dom';
import { Compass, Home, Map, User } from 'lucide-react';
import './BottomNav.css';

const LINKS = [
  { to: '/app', label: 'Início', icon: Home, end: true },
  { to: '/app/locais', label: 'Locais', icon: Compass },
  { to: '/app/mapa', label: 'Mapa', icon: Map },
  { to: '/app/usuario', label: 'Usuário', icon: User }
];

export function BottomNav() {
  return (
    <nav className="bottom-nav">
      {LINKS.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) =>
            `bottom-nav__link${isActive ? ' bottom-nav__link--active' : ''}`
          }
        >
          <Icon size={20} />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
