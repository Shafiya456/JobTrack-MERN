import { useEffect } from "react";
import Button from "./Button.jsx";

// A modal "Are you sure?" box. Used before deleting an application.
export default function ConfirmDialog({ title, message, confirmLabel = "Delete", loading = false, onConfirm, onCancel }) {
  // Pressing Escape cancels
  useEffect(() => {
    const onKey = (event) => { if (event.key === "Escape" && !loading) onCancel(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onCancel, loading]);

  return (
    <div className="modal-overlay" onClick={loading ? undefined : onCancel}>
      <div className="modal card" role="dialog" aria-modal="true" aria-labelledby="dialog-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="dialog-title">{title}</h2>
        <p className="muted">{message}</p>
        <div className="modal-actions">
          <Button variant="secondary" onClick={onCancel} disabled={loading} autoFocus>Cancel</Button>
          <Button variant="danger" onClick={onConfirm} loading={loading}>{confirmLabel}</Button>
        </div>
      </div>
    </div>
  );
}
