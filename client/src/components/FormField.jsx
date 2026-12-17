import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

// A label + control + error message.
// `as` chooses the control: "input" (default), "textarea" or "select" (pass <option>s as children).
// Password inputs get a show/hide button.
export default function FormField({ label, id, as = "input", type = "text", error, hint, className = "", children, ...controlProps }) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = as === "input" && type === "password";

  const common = {
    id,
    className: `input${error ? " has-error" : ""}`,
    "aria-invalid": Boolean(error),
    "aria-describedby": error ? `${id}-error` : undefined,
    ...controlProps,
  };

  let control;
  if (as === "textarea") control = <textarea rows={4} {...common} />;
  else if (as === "select") control = <select {...common}>{children}</select>;
  else control = <input type={isPassword && showPassword ? "text" : type} {...common} />;

  return (
    <div className={`field ${className}`}>
      <label htmlFor={id}>{label}</label>
      {isPassword ? (
        <div className="input-wrap">
          {control}
          <button
            type="button"
            className="toggle-password"
            onClick={() => setShowPassword(!showPassword)}
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
      ) : (
        control
      )}
      {hint && !error && <span className="field-hint">{hint}</span>}
      {error && <span id={`${id}-error`} className="field-error">{error}</span>}
    </div>
  );
}
