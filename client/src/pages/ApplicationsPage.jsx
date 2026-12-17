import { Briefcase, Eye, Pencil, Plus, Search, SearchX, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import EmptyState from "../components/EmptyState.jsx";
import ErrorState from "../components/ErrorState.jsx";
import FormField from "../components/FormField.jsx";
import LoadingState from "../components/LoadingState.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { useApplications } from "../hooks/useApplications.js";
import { deleteApplication } from "../services/applicationService.js";
import { APPLICATION_STATUSES } from "../utils/constants.js";
import { formatDate } from "../utils/dates.js";

// value format is "field:order", split before sending to the server
const SORT_OPTIONS = [
  { value: "appliedDate:desc", label: "Newest applied" },
  { value: "appliedDate:asc", label: "Oldest applied" },
  { value: "companyName:asc", label: "Company A–Z" },
  { value: "companyName:desc", label: "Company Z–A" },
  { value: "interviewDate:desc", label: "Interview date (latest first)" },
];

export default function ApplicationsPage() {
  const { showToast } = useToast();
  const [searchText, setSearchText] = useState("");
  const [search, setSearch] = useState(""); // delayed copy of searchText
  const [status, setStatus] = useState("");
  const [sortValue, setSortValue] = useState("appliedDate:desc");
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Wait 300ms after the user stops typing before asking the server (fewer requests)
  useEffect(() => {
    const timer = setTimeout(() => setSearch(searchText.trim()), 300);
    return () => clearTimeout(timer);
  }, [searchText]);

  const [sort, order] = sortValue.split(":");
  const { applications, loading, error, reload } = useApplications({ search, status, sort, order });
  const hasFilters = Boolean(search || status);

  async function confirmDelete() {
    setDeleting(true);
    try {
      await deleteApplication(toDelete._id);
      showToast("success", `Deleted application at ${toDelete.companyName}`);
      setToDelete(null);
      reload();
    } catch (err) {
      showToast("error", err.message);
    } finally {
      setDeleting(false);
    }
  }

  function clearFilters() {
    setSearchText("");
    setSearch("");
    setStatus("");
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Applications</h1>
          <p className="muted">All the jobs you have applied for.</p>
        </div>
        <Link to="/applications/new" className="btn btn-primary"><Plus size={16} /> Add application</Link>
      </div>

      <div className="toolbar card">
        <div className="search-box">
          <Search size={16} />
          <input
            className="input"
            type="search"
            placeholder="Search company, title or location"
            aria-label="Search applications"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
          />
        </div>
        <FormField as="select" id="statusFilter" label="Status" className="toolbar-field" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          {APPLICATION_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </FormField>
        <FormField as="select" id="sortBy" label="Sort by" className="toolbar-field" value={sortValue} onChange={(e) => setSortValue(e.target.value)}>
          {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </FormField>
      </div>

      <div className="card">
        {loading && <LoadingState message="Loading applications..." />}
        {!loading && error && <ErrorState message={error} onRetry={reload} />}
        {!loading && !error && applications.length === 0 && (
          hasFilters ? (
            <EmptyState
              icon={SearchX}
              title="No matching applications"
              message="Try a different search or status."
              action={<button className="btn btn-secondary" onClick={clearFilters}>Clear filters</button>}
            />
          ) : (
            <EmptyState
              icon={Briefcase}
              title="No applications yet"
              message="Add your first application to start tracking."
              action={<Link to="/applications/new" className="btn btn-primary">Add application</Link>}
            />
          )
        )}
        {!loading && !error && applications.length > 0 && (
          <ul className="list">
            {applications.map((app) => (
              <li key={app._id} className="list-item app-row">
                <div className="app-main">
                  <Link to={`/applications/${app._id}`} className="list-title">{app.jobTitle}</Link>
                  <p className="muted small">{app.companyName}{app.location ? ` · ${app.location}` : ""}</p>
                </div>
                <div className="app-meta">
                  <span className="muted small">Applied {formatDate(app.appliedDate)}</span>
                  <StatusBadge status={app.status} />
                </div>
                <div className="row-actions">
                  <Link to={`/applications/${app._id}`} className="icon-btn" aria-label={`View ${app.jobTitle}`} title="View"><Eye size={18} /></Link>
                  <Link to={`/applications/${app._id}/edit`} className="icon-btn" aria-label={`Edit ${app.jobTitle}`} title="Edit"><Pencil size={18} /></Link>
                  <button className="icon-btn danger" onClick={() => setToDelete(app)} aria-label={`Delete ${app.jobTitle}`} title="Delete"><Trash2 size={18} /></button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {toDelete && (
        <ConfirmDialog
          title="Delete application?"
          message={`This will permanently delete "${toDelete.jobTitle}" at ${toDelete.companyName}. This cannot be undone.`}
          loading={deleting}
          onConfirm={confirmDelete}
          onCancel={() => setToDelete(null)}
        />
      )}
    </>
  );
}
