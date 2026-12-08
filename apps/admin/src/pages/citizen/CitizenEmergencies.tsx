import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { getEmergencies } from "../../api/emergency";
import { getApiErrorMessage } from "../../api/error";
import type { EmergencyRecord } from "../../types/emergency.types";
import { useEmergencyRealtime } from "../../realtime/useEmergencyRealtime";
import { emergencyRealtimeMessages } from "../../types/realtime.types";
import type { EmergencyRealtimeEventName } from "../../types/realtime.types";
function CitizenEmergencies() {
  const [records, setRecords] = useState<EmergencyRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [realtimeNotice, setRealtimeNotice] = useState("");
  const requestSequence = useRef(0);
  const refresh = useCallback(async () => {
    const requestId = ++requestSequence.current;
    setLoading(true); setError("");
    try {
      const firstPage = await getEmergencies({ page: 1, limit: 100, sort: "-createdAt" });
      const allRecords = [...firstPage.data.emergencies];
      for (let page = 2; page <= firstPage.data.pagination.totalPages; page += 1) {
        const result = await getEmergencies({ page, limit: 100, sort: "-createdAt" });
        allRecords.push(...result.data.emergencies);
      }
      if (requestId === requestSequence.current) setRecords(allRecords);
    } catch (err) {
      if (requestId === requestSequence.current) setError(getApiErrorMessage(err, "Unable to load your reports."));
    } finally { if (requestId === requestSequence.current) setLoading(false); }
  }, []);
  useEffect(() => { void refresh(); return () => { requestSequence.current += 1; }; }, [refresh]);
  const handleRealtimeEvent = useCallback((eventName: EmergencyRealtimeEventName) => {
    setRealtimeNotice(emergencyRealtimeMessages[eventName]);
    void refresh();
  }, [refresh]);
  useEmergencyRealtime(handleRealtimeEvent);
  return <section className="citizen-page"><div className="citizen-card-heading"><div><h1>My emergency reports</h1><p className="citizen-muted">Reports refresh automatically when emergency updates arrive.</p></div><button className="citizen-button" type="button" onClick={() => void refresh()} disabled={loading}>Refresh</button></div>
    {realtimeNotice && <p className="realtime-update-notice" role="status">{realtimeNotice} Your reports were refreshed.</p>}
    {loading && <p role="status">Loading your reports…</p>}{error && <div className="citizen-error" role="alert">{error} <button type="button" onClick={() => void refresh()}>Retry</button></div>}
    {!loading && !error && records.length === 0 && <div className="citizen-panel"><p>You have not reported an emergency yet.</p><Link to="/citizen/report">Report an emergency</Link></div>}
    {!loading && !error && records.length > 0 && <ul className="citizen-cards">{records.map((record) => <li key={record._id}><Link className="citizen-card" to={`/citizen/emergencies/${record._id}`}><div className="citizen-card-heading"><strong>{record.title}</strong><span className="citizen-status">{record.status.replace("_", " ")}</span></div><p>{record.category} · {new Date(record.createdAt).toLocaleString()}</p><p>{record.description}</p><small>Location: {record.location.coordinates[1]}, {record.location.coordinates[0]}</small></Link></li>)}</ul>}
  </section>;
}
export default CitizenEmergencies;
