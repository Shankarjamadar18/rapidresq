import { NavLink, Navigate, Outlet, useNavigate } from "react-router-dom";
import { useAuthStore } from "../../store/auth.store";
import "./citizen.css";

function CitizenLayout() {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const navigate = useNavigate();
  if (!user || user.role !== "citizen") return <Navigate to="/login" replace />;
  const signOut = () => { logout(); navigate("/login", { replace: true }); };
  return <div className="citizen-shell">
    <header className="citizen-header"><NavLink to="/citizen" className="citizen-brand">RapidResQ</NavLink>
      <nav aria-label="Citizen navigation"><NavLink end to="/citizen">Home</NavLink><NavLink to="/citizen/report">Report emergency</NavLink><NavLink to="/citizen/emergencies">My reports</NavLink></nav>
      <div className="citizen-user"><span>{user.fullName}</span><button type="button" onClick={signOut}>Logout</button></div>
    </header><main className="citizen-main"><Outlet /></main>
  </div>;
}
export default CitizenLayout;
