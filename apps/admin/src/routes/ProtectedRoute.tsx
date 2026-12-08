import { Navigate, Outlet } from "react-router-dom";
import { useAuthStore } from "../store/auth.store";

interface ProtectedRouteProps {
  allowedRoles: string[];
}

function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);
  const isLoading = useAuthStore((state) => state.isLoading);

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (isLoading || !user) {
    return <div role="status" className="dashboard-message">Checking your session...</div>;
  }

  if (!allowedRoles.includes(user.role)) {
    const destination = user.role === "responder" ? "/responder" : user.role === "citizen" ? "/citizen" : "/";
    return <Navigate to={destination} replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
