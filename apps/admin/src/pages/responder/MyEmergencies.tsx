import { useState } from "react";
import { useMyEmergencies } from "../../hooks/useMyEmergencies";
import type { ResponderLifecycleAction } from "../../hooks/useMyEmergencies";

interface PendingConfirmation {
  emergencyId: string;
  action: "reject" | "complete";
}

function MyEmergencies() {
  const {
    emergencies,
    loading,
    error,
    success,
    realtimeNotice,
    submittingEmergencyId,
    refresh,
    runAction,
    clearFeedback,
  } = useMyEmergencies();
  const [confirmation, setConfirmation] = useState<PendingConfirmation | null>(null);

  const beginAction = (emergencyId: string, action: ResponderLifecycleAction) => {
    clearFeedback();
    if (action === "reject" || action === "complete") {
      setConfirmation({ emergencyId, action });
      return;
    }
    void runAction(emergencyId, action);
  };

  const confirmAction = async () => {
    if (!confirmation) return;
    const { emergencyId, action } = confirmation;
    setConfirmation(null);
    await runAction(emergencyId, action);
  };

  return (
    <section className="responder-page">
      <header className="responder-page-heading">
        <div><h2>My Emergencies</h2><p>Assignments for your responder account.</p></div>
        <button type="button" onClick={() => { clearFeedback(); void refresh(); }} disabled={loading}>Refresh</button>
      </header>

      {success && <p className="responder-success" role="status">{success}</p>}
      {realtimeNotice && <p className="realtime-update-notice" role="status">{realtimeNotice} Your assigned emergency list was refreshed.</p>}
      {error && <div role="alert" className="responder-error"><p>{error}</p><button type="button" onClick={() => { clearFeedback(); void refresh(); }}>Try again</button></div>}
      {loading && <p role="status">Loading your assigned emergencies…</p>}
      {!loading && !error && emergencies.length === 0 && <div className="responder-panel"><p>No emergencies are currently assigned to you.</p></div>}

      {emergencies.length > 0 && (
        <div className="responder-emergency-cards">
          {emergencies.map((emergency) => {
            const busy = submittingEmergencyId !== null;
            const isSubmitting = submittingEmergencyId === emergency._id;
            const coordinates = emergency.location.coordinates;

            return (
              <article className="responder-panel responder-emergency-card" key={emergency._id}>
                <div className="responder-emergency-card-heading">
                  <div><h3>{emergency.title}</h3><span className={`emergency-state state-${emergency.status}`}>{emergency.status.replace("_", " ")}</span></div>
                  <span className="responder-priority">Priority {emergency.priority}/5</span>
                </div>
                <p>{emergency.description}</p>
                <dl className="responder-emergency-details">
                  <div><dt>Category</dt><dd>{emergency.category}</dd></div>
                  <div><dt>Reported</dt><dd>{new Date(emergency.createdAt).toLocaleString()}</dd></div>
                  <div><dt>Latitude</dt><dd>{coordinates[1]}</dd></div>
                  <div><dt>Longitude</dt><dd>{coordinates[0]}</dd></div>
                  <div><dt>Emergency ID</dt><dd>{emergency._id}</dd></div>
                </dl>

                {emergency.images.length > 0 && (
                  <div className="responder-emergency-images"><h4>Attached images</h4><ul>{emergency.images.map((image, index) => <li key={`${emergency._id}-image-${index}`}><a href={image} target="_blank" rel="noreferrer">View image {index + 1}</a></li>)}</ul></div>
                )}

                <div className="responder-lifecycle-actions" aria-label={`Actions for ${emergency.title}`}>
                  {emergency.status === "pending" && <button type="button" disabled={busy} onClick={() => beginAction(emergency._id, "accept")}>{isSubmitting ? "Accepting…" : "Accept assignment"}</button>}
                  {emergency.status === "accepted" && <>
                    <button type="button" disabled={busy} onClick={() => beginAction(emergency._id, "start")}>{isSubmitting ? "Starting…" : "Start response"}</button>
                    <button type="button" className="responder-secondary-action" disabled={busy} onClick={() => beginAction(emergency._id, "reject")}>Reject assignment</button>
                  </>}
                  {emergency.status === "in_progress" && <button type="button" disabled={busy} onClick={() => beginAction(emergency._id, "complete")}>{isSubmitting ? "Completing…" : "Complete emergency"}</button>}
                </div>

                {confirmation?.emergencyId === emergency._id && (
                  <div className="responder-action-confirmation" role="group" aria-label={`Confirm ${confirmation.action}`}>
                    <p>{confirmation.action === "reject"
                      ? "Rejecting returns the emergency to the pending queue and releases your assignment."
                      : "Completing closes the emergency and releases your availability."}</p>
                    <button type="button" disabled={busy} onClick={() => void confirmAction()}>Confirm {confirmation.action}</button>
                    <button type="button" className="responder-secondary-action" disabled={busy} onClick={() => setConfirmation(null)}>Keep assignment</button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default MyEmergencies;
