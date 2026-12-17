// Coloured pill for Applied / Interview / Offered / Rejected
export default function StatusBadge({ status }) {
  return <span className={`badge badge-${String(status).toLowerCase()}`}>{status}</span>;
}
