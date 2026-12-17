// Shown when there is nothing to list yet. `action` is an optional button/link.
export default function EmptyState({ icon: Icon, title, message, action }) {
  return (
    <div className="state-box">
      <Icon size={36} className="state-icon" />
      <h3>{title}</h3>
      <p>{message}</p>
      {action}
    </div>
  );
}
