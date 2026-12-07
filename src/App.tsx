import { Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/layout/AppShell';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import { Alerts } from './pages/Alerts';
import { Appointments } from './pages/Appointments';
import { Beds } from './pages/Beds';
import { Dashboard } from './pages/Dashboard';
import { Departments } from './pages/Departments';
import { Doctors } from './pages/Doctors';
import { Login } from './pages/Login';
import { Patients } from './pages/Patients';
import { Queue } from './pages/Queue';
import { Recommendations } from './pages/Recommendations';

export function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<AppShell />}>
          <Route index element={<Dashboard />} />
          <Route path="patients" element={<Patients />} />
          <Route path="doctors" element={<Doctors />} />
          <Route path="departments" element={<Departments />} />
          <Route path="beds" element={<Beds />} />
          <Route path="appointments" element={<Appointments />} />
          <Route path="queue" element={<Queue />} />
          <Route path="alerts" element={<Alerts />} />
          <Route path="recommendations" element={<Recommendations />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
