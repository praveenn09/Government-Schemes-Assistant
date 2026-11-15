import { useEffect, useState } from "react";
import { checkHealth } from "../api/askApi";

// "connecting" -> "online" | "offline"
// A sleeping free-tier server can take ~1 minute to answer the first request.
export function useBackendStatus() {
  const [status, setStatus] = useState("connecting");

  useEffect(() => {
    let cancelled = false;
    checkHealth()
      .then(() => !cancelled && setStatus("online"))
      .catch(() => !cancelled && setStatus("offline"));
    return () => {
      cancelled = true;
    };
  }, []);

  return status;
}
