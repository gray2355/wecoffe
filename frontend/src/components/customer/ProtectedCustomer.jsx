import { useAuthStore } from '../../stores/useAuthStore';
import { Navigate } from 'react-router-dom';
import { getUserRole } from '../../utils/authHelpers';

const CUSTOMER_ROLES = ['customer', 'member', 'pelanggan'];

export default function ProtectedCustomer({ children }) {
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);
  if (!token || !user) return <Navigate to="/login" replace />;
  if (!CUSTOMER_ROLES.includes(getUserRole(user))) return <Navigate to="/" replace />;
  return children;
}
