import { useEffect, useState } from "react";
import Alert from "../components/Alert.jsx";
import Button from "../components/Button.jsx";
import ErrorState from "../components/ErrorState.jsx";
import FormField from "../components/FormField.jsx";
import LoadingState from "../components/LoadingState.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { changePassword, fetchProfile, updateProfile } from "../services/profileService.js";
import { validateEmail, validateName, validatePassword } from "../utils/validators.js";

export default function ProfilePage() {
  const { updateUser } = useAuth();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [profile, setProfile] = useState({ name: "", email: "" });
  const [profileErrors, setProfileErrors] = useState({});
  const [profileServerError, setProfileServerError] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  const emptyPasswords = { currentPassword: "", newPassword: "", confirmPassword: "" };
  const [passwords, setPasswords] = useState(emptyPasswords);
  const [passwordErrors, setPasswordErrors] = useState({});
  const [passwordServerError, setPasswordServerError] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetchProfile()
      .then((user) => { if (!cancelled) setProfile({ name: user.name, email: user.email }); })
      .catch((err) => { if (!cancelled) setLoadError(err.message); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  async function handleProfileSubmit(event) {
    event.preventDefault();
    const errors = { name: validateName(profile.name), email: validateEmail(profile.email) };
    setProfileErrors(errors);
    setProfileServerError("");
    if (errors.name || errors.email) return;

    setSavingProfile(true);
    try {
      const user = await updateProfile(profile.name.trim(), profile.email.trim());
      updateUser(user); // keeps the name in the header up to date
      setProfile({ name: user.name, email: user.email });
      showToast("success", "Profile updated");
    } catch (err) {
      setProfileErrors(err.fieldErrors || {});
      setProfileServerError(err.message);
    } finally {
      setSavingProfile(false);
    }
  }

  async function handlePasswordSubmit(event) {
    event.preventDefault();
    const errors = {
      currentPassword: passwords.currentPassword ? "" : "Current password is required",
      newPassword: validatePassword(passwords.newPassword),
      confirmPassword: passwords.confirmPassword === passwords.newPassword ? "" : "Passwords do not match",
    };
    setPasswordErrors(errors);
    setPasswordServerError("");
    if (Object.values(errors).some(Boolean)) return;

    setSavingPassword(true);
    try {
      await changePassword(passwords.currentPassword, passwords.newPassword);
      setPasswords(emptyPasswords);
      showToast("success", "Password changed");
    } catch (err) {
      setPasswordErrors(err.fieldErrors || {});
      setPasswordServerError(err.message);
    } finally {
      setSavingPassword(false);
    }
  }

  if (loading) return <div className="card"><LoadingState message="Loading profile..." /></div>;
  if (loadError) return <div className="card"><ErrorState message={loadError} /></div>;

  return (
    <>
      <div className="page-header"><div><h1>Profile</h1><p className="muted">Manage your account details.</p></div></div>

      <div className="profile-grid">
        <form className="card card-body" onSubmit={handleProfileSubmit} noValidate>
          <h2 className="form-title">Account details</h2>
          {profileServerError && <Alert type="error">{profileServerError}</Alert>}
          <FormField label="Full name" id="profileName" value={profile.name} error={profileErrors.name}
            onChange={(e) => setProfile({ ...profile, name: e.target.value })} />
          <FormField label="Email" id="profileEmail" type="email" value={profile.email} error={profileErrors.email}
            onChange={(e) => setProfile({ ...profile, email: e.target.value })} />
          <Button type="submit" loading={savingProfile}>Save changes</Button>
        </form>

        <form className="card card-body" onSubmit={handlePasswordSubmit} noValidate>
          <h2 className="form-title">Change password</h2>
          {passwordServerError && <Alert type="error">{passwordServerError}</Alert>}
          <FormField label="Current password" id="currentPassword" type="password" autoComplete="current-password"
            value={passwords.currentPassword} error={passwordErrors.currentPassword}
            onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })} />
          <FormField label="New password" id="newPassword" type="password" autoComplete="new-password"
            value={passwords.newPassword} error={passwordErrors.newPassword}
            onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })} />
          <FormField label="Confirm new password" id="confirmNewPassword" type="password" autoComplete="new-password"
            value={passwords.confirmPassword} error={passwordErrors.confirmPassword}
            onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })} />
          <Button type="submit" loading={savingPassword}>Update password</Button>
        </form>
      </div>
    </>
  );
}
