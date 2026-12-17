import { createContext, useContext, useEffect, useState } from "react";
import { setUnauthorizedHandler, tokenStorage } from "../services/api.js";
import { loginUser, registerUser } from "../services/authService.js";

const AuthContext = createContext(null);
const USER_KEY = "jobtrack_user";

function loadSavedUser() {
  try {
    const saved = localStorage.getItem(USER_KEY);
    // only trust the saved user if a token is also saved
    return saved && tokenStorage.get() ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
}

function saveUser(user) {
  try { localStorage.setItem(USER_KEY, JSON.stringify(user)); } catch { /* ignore */ }
}

// Holds "who is logged in" for the whole app, so any component can read it with useAuth()
export function AuthProvider({ children }) {
  const [user, setUser] = useState(loadSavedUser);

  function saveSession({ token, user: loggedInUser }) {
    tokenStorage.set(token);
    saveUser(loggedInUser);
    setUser(loggedInUser);
  }

  async function login(email, password) {
    saveSession(await loginUser(email, password));
  }

  async function register(name, email, password) {
    saveSession(await registerUser(name, email, password));
  }

  function logout() {
    tokenStorage.remove();
    try { localStorage.removeItem(USER_KEY); } catch { /* ignore */ }
    setUser(null);
  }

  // Used by the Profile page after the name/email are changed
  function updateUser(updatedUser) {
    saveUser(updatedUser);
    setUser(updatedUser);
  }

  // If the server rejects our token (expired / invalid), log out so the user sees the login page
  useEffect(() => {
    setUnauthorizedHandler(logout);
    return () => setUnauthorizedHandler(null);
  }, []);

  const value = { user, isAuthenticated: Boolean(user), login, register, logout, updateUser };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside <AuthProvider>");
  return context;
}
