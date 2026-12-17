import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import ErrorState from "../components/ErrorState.jsx";
import LoadingState from "../components/LoadingState.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import { useApplications } from "../hooks/useApplications.js";
import { formatDate, toDateKey, todayKey } from "../utils/dates.js";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const pad = (n) => String(n).padStart(2, "0");
const dateKey = (year, month, day) => `${year}-${pad(month + 1)}-${pad(day)}`; // month is 0-11

export default function CalendarPage() {
  const { applications, loading, error, reload } = useApplications();
  const now = new Date();
  const [view, setView] = useState({ year: now.getFullYear(), month: now.getMonth() });
  const [selected, setSelected] = useState(todayKey());

  // Group events by day: { "2027-01-10": [ { type, app }, ... ] }
  const eventsByDay = {};
  function addEvent(key, event) {
    if (!key) return;
    if (!eventsByDay[key]) eventsByDay[key] = [];
    eventsByDay[key].push(event);
  }
  applications.forEach((app) => {
    addEvent(toDateKey(app.appliedDate), { type: "applied", app });
    addEvent(toDateKey(app.interviewDate), { type: "interview", app });
  });

  // Build the grid: empty cells before the 1st, then each day of the month
  const firstWeekday = new Date(view.year, view.month, 1).getDay();
  const daysInMonth = new Date(view.year, view.month + 1, 0).getDate();
  const cells = [
    ...Array(firstWeekday).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const monthLabel = new Date(view.year, view.month, 1).toLocaleDateString(undefined, { month: "long", year: "numeric" });

  function changeMonth(step) {
    const date = new Date(view.year, view.month + step, 1);
    setView({ year: date.getFullYear(), month: date.getMonth() });
  }

  function goToToday() {
    setView({ year: now.getFullYear(), month: now.getMonth() });
    setSelected(todayKey());
  }

  const selectedEvents = eventsByDay[selected] || [];

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Calendar</h1>
          <p className="muted">Application dates and interviews.</p>
        </div>
      </div>

      {loading && <div className="card"><LoadingState message="Loading calendar..." /></div>}
      {!loading && error && <div className="card"><ErrorState message={error} onRetry={reload} /></div>}

      {!loading && !error && (
        <>
          <section className="card">
            <div className="card-header calendar-toolbar">
              <h2>{monthLabel}</h2>
              <div className="calendar-nav">
                <button className="icon-btn bordered" onClick={() => changeMonth(-1)} aria-label="Previous month"><ChevronLeft size={18} /></button>
                <button className="btn btn-secondary" onClick={goToToday}>Today</button>
                <button className="icon-btn bordered" onClick={() => changeMonth(1)} aria-label="Next month"><ChevronRight size={18} /></button>
              </div>
            </div>

            <div className="calendar-grid" role="grid" aria-label={monthLabel}>
              {WEEKDAYS.map((day) => <div key={day} className="calendar-weekday">{day}</div>)}
              {cells.map((day, index) => {
                if (day === null) return <div key={`blank-${index}`} className="calendar-cell blank" />;
                const key = dateKey(view.year, view.month, day);
                const events = eventsByDay[key] || [];
                const classes = ["calendar-cell", key === todayKey() ? "today" : "", key === selected ? "selected" : ""].join(" ");
                return (
                  <div key={key} className={classes} onClick={() => setSelected(key)} data-date={key}>
                    <span className="calendar-day">{day}</span>
                    {events.slice(0, 2).map(({ type, app }) => (
                      <Link
                        key={`${type}-${app._id}`}
                        to={`/applications/${app._id}`}
                        className={`cal-chip cal-${type}`}
                        onClick={(e) => e.stopPropagation()}
                        title={`${type === "interview" ? "Interview" : "Applied"}: ${app.companyName} – ${app.jobTitle}`}
                      >
                        <span>{app.companyName}</span>
                      </Link>
                    ))}
                    {events.length > 2 && <span className="cal-more">+{events.length - 2} more</span>}
                  </div>
                );
              })}
            </div>

            <div className="calendar-legend">
              <span><i className="dot cal-applied" /> Applied date</span>
              <span><i className="dot cal-interview" /> Interview date</span>
            </div>
          </section>

          <section className="card selected-day">
            <div className="card-header"><h2>{formatDate(selected)}</h2></div>
            {selectedEvents.length === 0 ? (
              <div className="state-box">
                <CalendarDays size={32} className="state-icon" />
                <p>No applications or interviews on this day.</p>
              </div>
            ) : (
              <ul className="list">
                {selectedEvents.map(({ type, app }) => (
                  <li key={`${type}-${app._id}`} className="list-item">
                    <div>
                      <p className="list-title">{app.companyName} – {app.jobTitle}</p>
                      <p className="muted small">{type === "interview" ? "Interview" : "Applied"}{app.location ? ` · ${app.location}` : ""}</p>
                    </div>
                    <div className="app-meta">
                      <StatusBadge status={app.status} />
                      <Link to={`/applications/${app._id}`} className="btn btn-secondary">View details</Link>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </>
  );
}
