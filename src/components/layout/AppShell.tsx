import {
  Activity,
  AlertCircle,
  Bed,
  CalendarDays,
  Gauge,
  Hospital,
  LogOut,
  Stethoscope,
  Users,
  Waypoints
} from 'lucide-react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const nav = [
  { to: '/', label: 'Dashboard', icon: Gauge },
  { to: '/patients', label: 'Patients', icon: Users },
  { to: '/doctors', label: 'Doctors', icon: Stethoscope },
  { to: '/departments', label: 'Departments', icon: Hospital },
  { to: '/beds', label: 'Beds', icon: Bed },
  { to: '/appointments', label: 'Appointments', icon: CalendarDays },
  { to: '/queue', label: 'Queue', icon: Waypoints },
  { to: '/alerts', label: 'Alerts', icon: AlertCircle },
  { to: '/recommendations', label: 'Recommendations', icon: Activity }
];

export function AppShell() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/login');
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <Hospital size={24} />
          <div>
            <strong>Hospital Resource</strong>
            <span>Optimization</span>
          </div>
        </div>
        <nav>
          {nav.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.to === '/'} title={item.label}>
              <item.icon size={18} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>
      <main className="content">
        <header className="topbar">
          <div>
            <span className="eyebrow">Operational Command</span>
            <h1>Hospital Resource Optimization</h1>
          </div>
          <div className="account">
            <div>
              <strong>{user?.email}</strong>
              <span>{user?.role}</span>
            </div>
            <button className="icon-button" onClick={handleLogout} title="Log out">
              <LogOut size={18} />
            </button>
          </div>
        </header>
        <Outlet />
      </main>
    </div>
  );
}
