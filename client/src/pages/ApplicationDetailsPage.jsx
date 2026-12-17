import { ArrowLeft, ExternalLink, Pencil, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Button from "../components/Button.jsx";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import ErrorState from "../components/ErrorState.jsx";
import LoadingState from "../components/LoadingState.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { deleteApplication, fetchApplication } from "../services/applicationService.js";
import { formatDate } from "../utils/dates.js";

// One row of the details grid. Empty values show a dash.
function Detail({ label, children, full = false }) {
  return (
    <div className={`detail${full ? " detail-full" : ""}`}>
      <dt>{label}</dt>
      <dd>{children || "—"}</dd>
    </div>
  );
}

// Links are opened in a new tab; rel="noopener noreferrer" keeps the new page from controlling ours
function ExternalLinkText({ url }) {
  if (!url) return null;
  return <a href={url} target="_blank" rel="noopener noreferrer">{url} <ExternalLink size={13} /></a>;
}

export default function ApplicationDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetchApplication(id)
      .then((app) => { if (!cancelled) setApplication(app); })
      .catch((err) => { if (!cancelled) setError(err.message); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [id]);

  async function handleDelete() {
    setDeleting(true);
    try {
      await deleteApplication(id);
      showToast("success", "Application deleted");
      navigate("/applications");
    } catch (err) {
      showToast("error", err.message);
      setDeleting(false);
    }
  }

  if (loading) return <div className="card"><LoadingState message="Loading application..." /></div>;
  if (error) {
    return (
      <div className="card">
        <ErrorState message={error}><Link to="/applications" className="btn btn-secondary">Back to applications</Link></ErrorState>
      </div>
    );
  }

  return (
    <>
      <Link to="/applications" className="back-link"><ArrowLeft size={16} /> Back to applications</Link>
      <div className="page-header">
        <div>
          <h1>{application.jobTitle}</h1>
          <p className="muted">{application.companyName} <StatusBadge status={application.status} /></p>
        </div>
        <div className="header-actions">
          <Link to={`/applications/${id}/edit`} className="btn btn-secondary"><Pencil size={16} /> Edit</Link>
          <Button variant="danger" onClick={() => setConfirming(true)}><Trash2 size={16} /> Delete</Button>
        </div>
      </div>

      <div className="card card-body">
        <dl className="details-grid">
          <Detail label="Company">{application.companyName}</Detail>
          <Detail label="Job title">{application.jobTitle}</Detail>
          <Detail label="Location">{application.location}</Detail>
          <Detail label="Employment type">{application.employmentType}</Detail>
          <Detail label="Applied date">{formatDate(application.appliedDate)}</Detail>
          <Detail label="Interview date">{application.interviewDate ? formatDate(application.interviewDate) : ""}</Detail>
          <Detail label="Company website"><ExternalLinkText url={application.companyWebsite} /></Detail>
          <Detail label="Application URL"><ExternalLinkText url={application.applicationUrl} /></Detail>
          <Detail label="Job description" full><span className="pre-wrap">{application.jobDescription}</span></Detail>
          <Detail label="Notes" full><span className="pre-wrap">{application.notes}</span></Detail>
        </dl>
      </div>

      {confirming && (
        <ConfirmDialog
          title="Delete application?"
          message={`This will permanently delete "${application.jobTitle}" at ${application.companyName}. This cannot be undone.`}
          loading={deleting}
          onConfirm={handleDelete}
          onCancel={() => setConfirming(false)}
        />
      )}
    </>
  );
}
