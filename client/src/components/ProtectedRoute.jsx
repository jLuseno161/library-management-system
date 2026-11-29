import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function ProtectedRoute({ children }) {
  // token comes from AuthContext, which restores it from localStorage
  const { token } = useAuth();
  const location = useLocation();

  if (!token) {
    // Remember where they were heading so login can send them back.
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  return children;
}