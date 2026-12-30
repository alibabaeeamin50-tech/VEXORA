
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../features/auth/hooks/useAuth";

export default function ProtectedRoute() {
  const { user, loading, configured } = useAuth();
  const location = useLocation();

  if (loading) {
    return <div className="auth-loading">در حال بررسی نشست کاربری...</div>;
  }

  if (!configured || !user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    );
  }

  return <Outlet />;
}
