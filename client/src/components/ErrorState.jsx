import { AlertTriangle } from "lucide-react";
import Button from "./Button.jsx";

// Shown when loading data fails. `onRetry` runs the request again; `children` can add a link/button.
export default function ErrorState({ message, onRetry, children }) {
  return (
    <div className="state-box">
      <AlertTriangle size={36} className="state-icon error" />
      <h3>Something went wrong</h3>
      <p>{message}</p>
      {onRetry && <Button variant="secondary" onClick={onRetry}>Try again</Button>}
      {children}
    </div>
  );
}
