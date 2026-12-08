import { NavLink, Navigate, Outlet, useNavigate } from "react-router-dom";
import { useAuthStore } from "../../store/auth.store";
import { useResponderProfile } from "../../hooks/useResponderProfile";
import ResponderEmergenciesProvider from "./ResponderEmergenciesProvider";
import "./responder.css";

function ResponderLayout() {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const navigate = useNavigate();
  const { profile } = useResponderProfile();

  if (!user || user.role !== "responder") return <Navigate to="/login" replace />;

  const availability = profile?.availability ?? "unknown";
  const signOut = () => { logout(); navigate("/login", { replace: true }); };

  return (
    <div className="responder-shell">
      <aside className="responder-sidebar">
        <div className="responder-brand"><h1>RapidResQ</h1><p>Responder workspace</p></div>
        <nav aria-label="Responder navigation" className="responder-nav">
          <NavLink end to="/responder">Dashboard</NavLink>
          <NavLink to="/responder/emergencies">My Emergencies</NavLink>
          <NavLink to="/responder/profile">Profile</NavLink>
        </nav>
        <div className="responder-account">
          <strong>{user.fullName}</strong>
          <span className={`availability availability-${availability}`}>Availability: {availability.replace("_", " ")}</span>
          <button type="button" onClick={signOut}>Logout</button>
        </div>
      </aside>
      <main className="responder-main"><ResponderEmergenciesProvider><Outlet /></ResponderEmergenciesProvider></main>
    </div>
  );
}

export default ResponderLayout;
