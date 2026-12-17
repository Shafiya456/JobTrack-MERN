import { AlertCircle, CheckCircle2 } from "lucide-react";

// type: "error" | "success"
export default function Alert({ type = "error", children }) {
  const Icon = type === "error" ? AlertCircle : CheckCircle2;
  return (
    <div className={`alert alert-${type}`} role={type === "error" ? "alert" : "status"}>
      <Icon size={18} />
      <span>{children}</span>
    </div>
  );
}
