import { Briefcase } from "lucide-react";
import { Outlet } from "react-router-dom";
import ThemeToggle from "../components/ThemeToggle.jsx";

// Shared frame for the login and registration pages.
// <Outlet /> is where the current page (login or register) is drawn.
export default function AuthLayout() {
  return (
    <div className="auth-page">
      <section className="auth-aside">
        <div className="brand brand-light">
          <span className="brand-icon"><Briefcase size={20} /></span>
          JobTrack
        </div>
        <h2>Keep every job application in one place.</h2>
        <p>Track applications, follow their status and never miss an interview again.</p>
      </section>
      <main className="auth-main">
        <div className="auth-theme"><ThemeToggle /></div>
        <div className="auth-card card">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
