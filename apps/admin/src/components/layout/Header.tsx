import { useAuthStore } from "../../store/auth.store";

function Header() {
  const user = useAuthStore((state) => state.user);

  return (
    <header className="app-header">
      <h1>Admin Dashboard</h1>

      {user && (
        <div className="header-user">
          <strong>{user.fullName}</strong>
          <span className="header-role">
            ({user.role})
          </span>
        </div>
      )}
    </header>
  );
}

export default Header;