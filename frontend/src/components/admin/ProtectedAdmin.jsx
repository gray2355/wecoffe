import { useAuthStore } from '../../stores/useAuthStore';
import { Navigate, Outlet } from 'react-router-dom';
import AdminLayout from '../../layouts/AdminLayout';
import { getUserRole } from '../../utils/authHelpers';

export default function ProtectedAdmin() {
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);
  if (!token || !user) return <Navigate to="/admin/login" replace />;
  if (getUserRole(user) !== 'admin') return <Navigate to="/" replace />;

  return (
    <AdminLayout>
      <Outlet />
    </AdminLayout>
  );
}
