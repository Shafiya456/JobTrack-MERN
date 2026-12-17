import { useState } from "react";
import { Outlet } from "react-router-dom";
import Header from "../components/Header.jsx";
import Sidebar from "../components/Sidebar.jsx";
import { useAuth } from "../context/AuthContext.jsx";

// Frame for every logged-in page: sidebar + header + the current page.
export default function AppLayout() {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="app-shell">
      <Sidebar isOpen={menuOpen} onClose={() => setMenuOpen(false)} />
      <div className="app-body">
        <Header user={user} onMenuClick={() => setMenuOpen(true)} onLogout={logout} />
        <main className="app-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
