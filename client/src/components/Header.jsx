import { LogOut, Menu } from "lucide-react";
import ThemeToggle from "./ThemeToggle.jsx";

// Top bar: menu button (mobile only), theme toggle, user name and logout
export default function Header({ user, onMenuClick, onLogout }) {
  const initial = user?.name ? user.name.charAt(0).toUpperCase() : "?";
  return (
    <header className="header">
      <button className="icon-btn menu-btn" onClick={onMenuClick} aria-label="Open menu">
        <Menu size={22} />
      </button>
      <div className="header-right">
        <ThemeToggle />
        <div className="user-chip">
          <span className="avatar">{initial}</span>
          <span className="user-name">{user?.name}</span>
        </div>
        <button className="btn btn-secondary" onClick={onLogout}>
          <LogOut size={16} />
          <span className="logout-text">Logout</span>
        </button>
      </div>
    </header>
  );
}
