import { useCallback, useEffect, useState } from "react";
import { fetchApplications } from "../services/applicationService.js";

// Loads the user's applications and tracks loading / error state.
// `params` (search, status, sort, order) are sent to the server; the list reloads when they change.
// `reload` lets a "Try again" button run the request again.
export function useApplications(params = {}) {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // A text version of the params, so the effect only re-runs when the values really change
  const paramsKey = JSON.stringify(params);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setApplications(await fetchApplications(JSON.parse(paramsKey)));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [paramsKey]);

  useEffect(() => {
    load();
  }, [load]);

  return { applications, loading, error, reload: load };
}
