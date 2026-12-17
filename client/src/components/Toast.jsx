import { AlertCircle, CheckCircle2, X } from "lucide-react";

// One popup message. type: "success" | "error"
export default function Toast({ type = "success", children, onClose }) {
  const Icon = type === "error" ? AlertCircle : CheckCircle2;
  return (
    <div className={`toast toast-${type}`} role={type === "error" ? "alert" : "status"}>
      <Icon size={18} />
      <span>{children}</span>
      <button className="toast-close" onClick={onClose} aria-label="Dismiss"><X size={16} /></button>
    </div>
  );
}
