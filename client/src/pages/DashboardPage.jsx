import { Briefcase, CalendarClock, CalendarDays, CheckCircle2, ListChecks, MessageSquare, Plus, XCircle } from "lucide-react";
import { Link } from "react-router-dom";
import EmptyState from "../components/EmptyState.jsx";
import ErrorState from "../components/ErrorState.jsx";
import LoadingState from "../components/LoadingState.jsx";
import StatCard from "../components/StatCard.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useApplications } from "../hooks/useApplications.js";
import { formatDate, isTodayOrLater } from "../utils/dates.js";

// The four statuses, with the icon and colours used for each summary card
const STATUS_CARDS = [
  { status: "Applied", icon: Briefcase, color: "var(--status-applied)", background: "var(--status-applied-bg)" },
  { status: "Interview", icon: MessageSquare, color: "var(--status-interview)", background: "var(--status-interview-bg)" },
  { status: "Offered", icon: CheckCircle2, color: "var(--status-offered)", background: "var(--status-offered-bg)" },
  { status: "Rejected", icon: XCircle, color: "var(--status-rejected)", background: "var(--status-rejected-bg)" },
];

export default function DashboardPage() {
  const { user } = useAuth();
  const { applications, loading, error, reload } = useApplications();

  const firstName = user?.name ? user.name.split(" ")[0] : "there";

  // Numbers shown on the page, worked out from the list the server sent
  const countByStatus = (status) => applications.filter((app) => app.status === status).length;

  const recent = [...applications]
    .sort((a, b) => new Date(b.appliedDate) - new Date(a.appliedDate))
    .slice(0, 5);

  const upcomingInterviews = applications
    .filter((app) => isTodayOrLater(app.interviewDate))
    .sort((a, b) => new Date(a.interviewDate) - new Date(b.interviewDate))
    .slice(0, 5);

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Welcome back, {firstName}</h1>
          <p className="muted">Here is a quick look at your job search.</p>
        </div>
        <Link to="/applications/new" className="btn btn-primary">
          <Plus size={16} /> Add application
        </Link>
      </div>

      {loading && <div className="card"><LoadingState message="Loading your applications..." /></div>}
      {!loading && error && <div className="card"><ErrorState message={error} onRetry={reload} /></div>}

      {!loading && !error && (
        <>
          <div className="stats-grid">
            <StatCard icon={ListChecks} label="Total applications" value={applications.length} color="var(--link)" background="var(--primary-soft)" />
            {STATUS_CARDS.map(({ status, ...style }) => (
              <StatCard key={status} label={status} value={countByStatus(status)} {...style} />
            ))}
          </div>

          <div className="dashboard-grid">
            <section className="card">
              <div className="card-header">
                <h2>Recent applications</h2>
                <Link to="/applications">View all</Link>
              </div>
              {recent.length === 0 ? (
                <EmptyState
                  icon={Briefcase}
                  title="No applications yet"
                  message="Add your first application to start tracking."
                  action={<Link to="/applications/new" className="btn btn-primary">Add application</Link>}
                />
              ) : (
                <ul className="list">
                  {recent.map((app) => (
                    <li key={app._id} className="list-item">
                      <div>
                        <Link to={`/applications/${app._id}`} className="list-title">{app.jobTitle}</Link>
                        <p className="muted small">{app.companyName} · Applied {formatDate(app.appliedDate)}</p>
                      </div>
                      <StatusBadge status={app.status} />
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="card">
              <div className="card-header">
                <h2>Upcoming interviews</h2>
                <Link to="/calendar">Calendar</Link>
              </div>
              {upcomingInterviews.length === 0 ? (
                <EmptyState
                  icon={CalendarClock}
                  title="No upcoming interviews"
                  message="Interviews you schedule will show up here."
                />
              ) : (
                <ul className="list">
                  {upcomingInterviews.map((app) => (
                    <li key={app._id} className="list-item">
                      <div>
                        <Link to={`/applications/${app._id}`} className="list-title">{app.companyName}</Link>
                        <p className="muted small">{app.jobTitle}</p>
                      </div>
                      <span className="interview-date">
                        <CalendarDays size={14} /> {formatDate(app.interviewDate)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          <section className="card quick-actions">
            <h2>Quick actions</h2>
            <div className="quick-actions-row">
              <Link to="/applications/new" className="btn btn-primary"><Plus size={16} /> Add application</Link>
              <Link to="/applications" className="btn btn-secondary"><ListChecks size={16} /> View applications</Link>
              <Link to="/calendar" className="btn btn-secondary"><CalendarDays size={16} /> Open calendar</Link>
            </div>
          </section>
        </>
      )}
    </>
  );
}
