import Spinner from "./Spinner.jsx";

export default function LoadingState({ message = "Loading..." }) {
  return (
    <div className="state-box">
      <Spinner large />
      <p>{message}</p>
    </div>
  );
}
