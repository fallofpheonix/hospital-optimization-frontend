import { Navigate, Outlet } from 'react-router-dom';
import { LoadingState } from '../common/Status';
import { useAuth } from '../../context/AuthContext';

export function ProtectedRoute() {
  const { user, loading } = useAuth();

  if (loading) return <LoadingState label="Restoring session" />;
  if (!user) return <Navigate to="/login" replace />;
  return <Outlet />;
}
