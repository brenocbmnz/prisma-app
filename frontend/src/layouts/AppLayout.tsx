import { Outlet } from 'react-router-dom';
import { BottomNav } from '../components/BottomNav';
import './AppLayout.css';

export function AppLayout() {
  return (
    <div className="app-shell">
      <div className="app-shell__content">
        <Outlet />
      </div>
      <BottomNav />
    </div>
  );
}
