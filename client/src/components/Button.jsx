import Spinner from "./Spinner.jsx";

// variant: "primary" | "secondary". `loading` disables the button and shows a spinner.
export default function Button({
  variant = "primary",
  loading = false,
  block = false,
  disabled = false,
  children,
  ...rest
}) {
  const classes = `btn btn-${variant}${block ? " btn-block" : ""}`;
  return (
    <button className={classes} disabled={loading || disabled} {...rest}>
      {loading && <Spinner />}
      {children}
    </button>
  );
}
