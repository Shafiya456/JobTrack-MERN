// One summary number (e.g. "Interview: 3") with an icon
export default function StatCard({ icon: Icon, label, value, color, background }) {
  return (
    <div className="card stat-card">
      <span className="stat-icon" style={{ color, background }}>
        <Icon size={22} />
      </span>
      <div>
        <p className="stat-value">{value}</p>
        <p className="stat-label">{label}</p>
      </div>
    </div>
  );
}
