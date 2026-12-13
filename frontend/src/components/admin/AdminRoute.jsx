import { useAuthStore } from '../../stores/useAuthStore';
import { Navigate, Outlet } from 'react-router-dom';
import { getUserRole } from '../../utils/authHelpers';

export default function AdminRoute() {
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);
  if (!token || !user) return <Navigate to="/admin/login" replace />;
  if (getUserRole(user) !== 'admin') return <Navigate to="/" replace />;
  return <Outlet />;
}
