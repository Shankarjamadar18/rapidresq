import { Link } from "react-router-dom";
import { useMyEmergencies } from "../../hooks/useMyEmergencies";
import { useAuthStore } from "../../store/auth.store";

function ResponderDashboard() {
  const user = useAuthStore((state) => state.user);
  const { emergencies, loading, error, success, realtimeNotice, refresh } = useMyEmergencies();
  const counts = {
    assigned: emergencies.filter((item) => item.status === "pending").length,
    accepted: emergencies.filter((item) => item.status === "accepted").length,
    inProgress: emergencies.filter((item) => item.status === "in_progress").length,
    completed: emergencies.filter((item) => item.status === "completed").length,
  };

  return <section className="responder-page">
    <header className="responder-page-heading"><div><h2>Welcome, {user?.fullName}</h2><p>Your assigned emergency overview.</p></div><button type="button" onClick={() => void refresh()} disabled={loading}>Refresh</button></header>
    {loading ? <p role="status">Loading your dashboard…</p> : error ? <div role="alert" className="responder-error"><p>{error}</p><button type="button" onClick={() => void refresh()}>Try again</button></div> : <>
      {success && <p role="status" className="responder-success">{success}</p>}
      {realtimeNotice && <p role="status" className="realtime-update-notice">{realtimeNotice} Your assigned emergency data was refreshed.</p>}
      <div className="responder-stats">
        <article><span>Assigned</span><strong>{counts.assigned}</strong></article>
        <article><span>Accepted</span><strong>{counts.accepted}</strong></article>
        <article><span>In progress</span><strong>{counts.inProgress}</strong></article>
        <article><span>Completed</span><strong>{counts.completed}</strong></article>
      </div>
      <section className="responder-panel"><div className="responder-panel-heading"><h3>Active emergencies</h3><Link to="/responder/emergencies">View all</Link></div>
        {emergencies.filter((item) => item.status === "pending" || item.status === "accepted" || item.status === "in_progress").length === 0 ? <p>No active emergencies are assigned to you.</p> : <ul className="responder-emergency-list">{emergencies.filter((item) => item.status === "pending" || item.status === "accepted" || item.status === "in_progress").slice(0, 5).map((item) => <li key={item._id}><div><strong>{item.title}</strong><p>{item.description}</p><span>{item.category} · Priority {item.priority}/5 · {item.status.replace("_", " ")}</span></div></li>)}</ul>}
      </section>
    </>}
  </section>;
}

export default ResponderDashboard;
