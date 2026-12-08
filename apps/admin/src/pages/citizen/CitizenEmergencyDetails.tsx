import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useParams, useLocation } from "react-router-dom";
import { getEmergencyById } from "../../api/emergency";
import { getApiErrorMessage } from "../../api/error";
import type { EmergencyRecord } from "../../types/emergency.types";
import { useEmergencyRealtime } from "../../realtime/useEmergencyRealtime";
import { emergencyRealtimeMessages } from "../../types/realtime.types";
import type { EmergencyRealtimeEventName, EmergencyRealtimePayload } from "../../types/realtime.types";
function CitizenEmergencyDetails() {
  const { id = "" } = useParams();
  const location = useLocation();
  const wasReported = typeof location.state === "object" && location.state !== null && "reported" in location.state && location.state.reported === true;
  const [record, setRecord] = useState<EmergencyRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [realtimeNotice, setRealtimeNotice] = useState("");
  const requestSequence = useRef(0);
  const refresh = useCallback(async () => {
    const requestId = ++requestSequence.current;
    setLoading(true); setError("");
    try {
      const result = await getEmergencyById(id);
      if (requestId === requestSequence.current) setRecord(result.data);
    } catch (err) {
      if (requestId === requestSequence.current) setError(getApiErrorMessage(err, "Unable to load this report."));
    } finally { if (requestId === requestSequence.current) setLoading(false); }
  }, [id]);
  useEffect(() => { void refresh(); return () => { requestSequence.current += 1; }; }, [refresh]);
  const handleRealtimeEvent = useCallback((eventName: EmergencyRealtimeEventName, payload: EmergencyRealtimePayload) => {
    if (payload.emergencyId !== id) return;
    setRealtimeNotice(emergencyRealtimeMessages[eventName]);
    void refresh();
  }, [id, refresh]);
  useEmergencyRealtime(handleRealtimeEvent);
  return <section className="citizen-page"><Link className="citizen-back" to="/citizen/emergencies">← My reports</Link><div className="citizen-card-heading"><h1>Emergency report</h1><button className="citizen-button" type="button" onClick={() => void refresh()} disabled={loading}>Refresh</button></div>
    {wasReported && <p className="citizen-message" role="status">Your emergency report was submitted successfully.</p>}
    {realtimeNotice && <p className="realtime-update-notice" role="status">{realtimeNotice} This report was refreshed.</p>}
    {loading && <p role="status">Loading report…</p>}{error && <p className="citizen-error" role="alert">{error} A report may be unavailable or outside your account.</p>}
    {record && <article className="citizen-panel"><h2>{record.title}</h2><p><strong>Status:</strong> <span className="citizen-status">{record.status.replace("_", " ")}</span></p><p><strong>Category:</strong> {record.category}</p><p><strong>Reported:</strong> {new Date(record.createdAt).toLocaleString()}</p><p><strong>Description:</strong> {record.description}</p><p><strong>Location:</strong> {record.location.coordinates[1]}, {record.location.coordinates[0]}</p>
      {record.images.length > 0 && <><h3>Attachments</h3><ul>{record.images.map((url) => <li key={url}><a href={url} target="_blank" rel="noreferrer">{url}</a></li>)}</ul></>}
    </article>}
  </section>;
}
export default CitizenEmergencyDetails;
