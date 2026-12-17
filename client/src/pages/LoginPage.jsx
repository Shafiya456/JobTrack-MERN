import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import Alert from "../components/Alert.jsx";
import Button from "../components/Button.jsx";
import FormField from "../components/FormField.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { validateEmail } from "../utils/validators.js";

export default function LoginPage() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Already logged in? Go straight to the dashboard.
  if (isAuthenticated) return <Navigate to="/" replace />;

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const newErrors = {
      email: validateEmail(form.email),
      password: form.password ? "" : "Password is required",
    };
    setErrors(newErrors);
    setServerError("");
    if (newErrors.email || newErrors.password) return; // stop if invalid

    setSubmitting(true);
    try {
      await login(form.email.trim(), form.password);
      navigate(location.state?.from?.pathname || "/", { replace: true });
    } catch (err) {
      setServerError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <h1>Welcome back</h1>
      <p className="auth-subtitle">Log in to manage your job applications.</p>
      {serverError && <Alert type="error">{serverError}</Alert>}
      <form onSubmit={handleSubmit} noValidate>
        <FormField
          label="Email" id="email" name="email" type="email" autoComplete="email"
          value={form.email} onChange={handleChange} error={errors.email}
        />
        <FormField
          label="Password" id="password" name="password" type="password" autoComplete="current-password"
          value={form.password} onChange={handleChange} error={errors.password}
        />
        <Button type="submit" block loading={submitting}>Log in</Button>
      </form>
      <p className="auth-switch">
        Don&apos;t have an account? <Link to="/register">Create one</Link>
      </p>
    </>
  );
}
