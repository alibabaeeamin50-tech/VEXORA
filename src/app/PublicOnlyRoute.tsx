
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../features/auth/hooks/useAuth";

export default function PublicOnlyRoute() {
  const { user, loading, configured } = useAuth();

  if (loading) {
    return <div className="auth-loading">در حال بررسی حساب...</div>;
  }

  if (configured && user) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}
