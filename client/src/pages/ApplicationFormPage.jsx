import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Alert from "../components/Alert.jsx";
import Button from "../components/Button.jsx";
import ErrorState from "../components/ErrorState.jsx";
import FormField from "../components/FormField.jsx";
import LoadingState from "../components/LoadingState.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { createApplication, fetchApplication, updateApplication } from "../services/applicationService.js";
import { APPLICATION_STATUSES, EMPLOYMENT_TYPES } from "../utils/constants.js";
import { toDateKey, todayKey } from "../utils/dates.js";
import { validateApplicationForm } from "../utils/validators.js";

const emptyForm = () => ({
  companyName: "", jobTitle: "", jobDescription: "", companyWebsite: "", applicationUrl: "",
  location: "", employmentType: "", appliedDate: todayKey(), status: "Applied", interviewDate: "", notes: "",
});

// Turn a saved application into form values (dates become "YYYY-MM-DD" for the date inputs)
function toFormValues(app) {
  return {
    companyName: app.companyName || "", jobTitle: app.jobTitle || "", jobDescription: app.jobDescription || "",
    companyWebsite: app.companyWebsite || "", applicationUrl: app.applicationUrl || "", location: app.location || "",
    employmentType: app.employmentType || "", appliedDate: toDateKey(app.appliedDate), status: app.status || "Applied",
    interviewDate: toDateKey(app.interviewDate), notes: app.notes || "",
  };
}

// One page for both "Add application" (/applications/new) and "Edit application" (/applications/:id/edit)
export default function ApplicationFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(isEdit);
  const [loadError, setLoadError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // When editing, load the existing application to fill the form
  useEffect(() => {
    if (!isEdit) return;
    let cancelled = false;
    fetchApplication(id)
      .then((app) => { if (!cancelled) setForm(toFormValues(app)); })
      .catch((err) => { if (!cancelled) setLoadError(err.message); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [id, isEdit]);

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const newErrors = validateApplicationForm(form);
    setErrors(newErrors);
    setServerError("");
    if (Object.keys(newErrors).length > 0) return;

    const payload = {
      ...form,
      companyName: form.companyName.trim(), jobTitle: form.jobTitle.trim(),
      companyWebsite: form.companyWebsite.trim(), applicationUrl: form.applicationUrl.trim(),
      location: form.location.trim(), jobDescription: form.jobDescription.trim(), notes: form.notes.trim(),
    };

    setSubmitting(true);
    try {
      const saved = isEdit ? await updateApplication(id, payload) : await createApplication(payload);
      showToast("success", isEdit ? "Application updated" : "Application added");
      navigate(`/applications/${saved._id}`);
    } catch (err) {
      setErrors(err.fieldErrors || {}); // show server-side field messages next to the fields
      setServerError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  const title = isEdit ? "Edit application" : "Add application";
  if (loading) return <div className="card"><LoadingState message="Loading application..." /></div>;
  if (loadError) {
    return (
      <div className="card">
        <ErrorState message={loadError}><Link to="/applications" className="btn btn-secondary">Back to applications</Link></ErrorState>
      </div>
    );
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h1>{title}</h1>
          <p className="muted">Fields marked * are required.</p>
        </div>
      </div>

      <form className="card card-body" onSubmit={handleSubmit} noValidate>
        {serverError && <Alert type="error">{serverError}</Alert>}
        <div className="form-grid">
          <FormField label="Company name *" id="companyName" name="companyName" value={form.companyName} onChange={handleChange} error={errors.companyName} />
          <FormField label="Job title *" id="jobTitle" name="jobTitle" value={form.jobTitle} onChange={handleChange} error={errors.jobTitle} />
          <FormField label="Location" id="location" name="location" placeholder="City or Remote" value={form.location} onChange={handleChange} error={errors.location} />
          <FormField as="select" label="Employment type" id="employmentType" name="employmentType" value={form.employmentType} onChange={handleChange} error={errors.employmentType}>
            <option value="">Not specified</option>
            {EMPLOYMENT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </FormField>
          <FormField label="Applied date *" id="appliedDate" name="appliedDate" type="date" value={form.appliedDate} onChange={handleChange} error={errors.appliedDate} />
          <FormField as="select" label="Status *" id="status" name="status" value={form.status} onChange={handleChange} error={errors.status}>
            {APPLICATION_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </FormField>
          <FormField label="Interview date" id="interviewDate" name="interviewDate" type="date" value={form.interviewDate} onChange={handleChange} error={errors.interviewDate} hint="Leave empty if there is no interview yet" />
          <FormField label="Company website" id="companyWebsite" name="companyWebsite" type="url" placeholder="https://example.com" value={form.companyWebsite} onChange={handleChange} error={errors.companyWebsite} />
          <FormField label="Application URL" id="applicationUrl" name="applicationUrl" type="url" placeholder="https://example.com/jobs/123" value={form.applicationUrl} onChange={handleChange} error={errors.applicationUrl} className="field-full" />
          <FormField as="textarea" label="Job description" id="jobDescription" name="jobDescription" value={form.jobDescription} onChange={handleChange} error={errors.jobDescription} className="field-full" />
          <FormField as="textarea" label="Notes" id="notes" name="notes" rows={3} value={form.notes} onChange={handleChange} error={errors.notes} className="field-full" />
        </div>
        <div className="form-actions">
          <Link to={isEdit ? `/applications/${id}` : "/applications"} className="btn btn-secondary">Cancel</Link>
          <Button type="submit" loading={submitting}>{isEdit ? "Save changes" : "Add application"}</Button>
        </div>
      </form>
    </>
  );
}
