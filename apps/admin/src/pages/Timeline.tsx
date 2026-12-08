import { useState } from "react";
import type { FormEvent } from "react";
import { useTimeline } from "../hooks/useTimeline";
import type { TimelineActor, TimelineEvent, TimelineRecord } from "../types/timeline.types";
import "./timeline.css";

const formatLabel = (value: string) =>
  value.replace(/_/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());

const formatDate = (value: string) => new Date(value).toLocaleString();

const formatActor = (createdBy: TimelineRecord["createdBy"]) => {
  if (!createdBy) {
    return "System";
  }

  if (typeof createdBy === "string") {
    return createdBy;
  }

  const actor: TimelineActor = createdBy;
  return `${actor.fullName} (${actor.role})`;
};

function Timeline() {
  const [emergencyIdInput, setEmergencyIdInput] = useState("");
  const {
    timeline,
    emergencyId,
    loading,
    error,
    loadTimeline,
    refresh,
  } = useTimeline();

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextEmergencyId = emergencyIdInput.trim();
    if (!nextEmergencyId) {
      return;
    }

    await loadTimeline(nextEmergencyId);
  };

  const getEventClassName = (event: TimelineEvent) =>
    `timeline-event timeline-event-${event}`;

  return (
    <div className="dashboard-page">
      <div className="dashboard-heading">
        <h2>Emergency Timeline</h2>
        <p>View the recorded operational history for a specific emergency.</p>
      </div>

      <form className="timeline-toolbar" onSubmit={(event) => void handleSubmit(event)}>
        <label className="timeline-emergency-input">
          <span>Emergency ID</span>
          <input
            value={emergencyIdInput}
            onChange={(event) => setEmergencyIdInput(event.target.value)}
            placeholder="Enter an emergency ID"
          />
        </label>

        <div className="timeline-actions">
          <button type="submit" disabled={!emergencyIdInput.trim() || loading}>
            Load timeline
          </button>
          <button
            type="button"
            disabled={!emergencyId || loading}
            onClick={() => void refresh()}
          >
            Refresh
          </button>
        </div>
      </form>

      {!emergencyId && !loading && !error && (
        <div className="dashboard-message">
          Enter an emergency ID to load its recorded timeline.
        </div>
      )}

      {loading && <div className="dashboard-message">Loading timeline...</div>}

      {error && !loading && <div className="dashboard-message">{error}</div>}

      {emergencyId && !loading && !error && (
        timeline.length === 0 ? (
          <div className="dashboard-message">No timeline events found for this emergency.</div>
        ) : (
          <div className="dashboard-section">
            <div className="timeline-list">
              {timeline.map((entry) => (
                <article key={entry._id} className="timeline-item">
                  <div className="timeline-marker" aria-hidden="true" />
                  <div className="timeline-content">
                    <div className="timeline-item-header">
                      <span className={getEventClassName(entry.event)}>
                        {formatLabel(entry.event)}
                      </span>
                      <time dateTime={entry.createdAt}>{formatDate(entry.createdAt)}</time>
                    </div>
                    <p>{entry.message}</p>
                    <span className="timeline-actor">{formatActor(entry.createdBy)}</span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )
      )}
    </div>
  );
}

export default Timeline;
