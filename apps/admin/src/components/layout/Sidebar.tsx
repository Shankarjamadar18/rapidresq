import { NavLink } from "react-router-dom";
import { navigationItems } from "./navigation";
import { useAuthStore } from "../../store/auth.store";

function Sidebar() {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <h2>RapidResQ</h2>
        <p>Emergency Response</p>
      </div>

      <nav className="sidebar-nav">
        {navigationItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `sidebar-link ${isActive ? "active" : ""}`
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-bottom">
        {user && (
          <div className="sidebar-user">
            <strong>{user.fullName}</strong>
            <small>{user.role}</small>
          </div>
        )}

        <button
          className="logout-button"
          onClick={logout}
        >
          Logout
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;