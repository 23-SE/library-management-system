import { Navigate, useLocation } from 'react-router-dom';
import { getAuthUser } from '../auth.js';

export default function ProtectedRoute({ children, role }) {
  const user = getAuthUser();
  const location = useLocation();

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  // wrong role: send home
  if (role && user.role !== role) {
    return <Navigate to="/" replace />;
  }
  return children;
}