import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import Alert from "../components/Alert.jsx";
import Button from "../components/Button.jsx";
import FormField from "../components/FormField.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { validateEmail, validateName, validatePassword } from "../utils/validators.js";

export default function RegisterPage() {
  const { register, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) return <Navigate to="/" replace />;

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const newErrors = {
      name: validateName(form.name),
      email: validateEmail(form.email),
      password: validatePassword(form.password),
      confirmPassword: form.confirmPassword === form.password ? "" : "Passwords do not match",
    };
    setErrors(newErrors);
    setServerError("");
    if (Object.values(newErrors).some(Boolean)) return; // stop if any field is invalid

    setSubmitting(true);
    try {
      await register(form.name.trim(), form.email.trim(), form.password);
      navigate("/", { replace: true });
    } catch (err) {
      setServerError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <h1>Create your account</h1>
      <p className="auth-subtitle">Start tracking your job search today.</p>
      {serverError && <Alert type="error">{serverError}</Alert>}
      <form onSubmit={handleSubmit} noValidate>
        <FormField
          label="Full name" id="name" name="name" autoComplete="name"
          value={form.name} onChange={handleChange} error={errors.name}
        />
        <FormField
          label="Email" id="email" name="email" type="email" autoComplete="email"
          value={form.email} onChange={handleChange} error={errors.email}
        />
        <FormField
          label="Password" id="password" name="password" type="password" autoComplete="new-password"
          value={form.password} onChange={handleChange} error={errors.password}
        />
        <FormField
          label="Confirm password" id="confirmPassword" name="confirmPassword" type="password" autoComplete="new-password"
          value={form.confirmPassword} onChange={handleChange} error={errors.confirmPassword}
        />
        <Button type="submit" block loading={submitting}>Create account</Button>
      </form>
      <p className="auth-switch">
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </>
  );
}
