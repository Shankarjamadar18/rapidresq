import { useState } from "react";
import { useResponders } from "../hooks/useResponders";
import type {
  ResponderAvailability,
  ResponderRecord,
} from "../types/responder.types";
import "./responders.css";

const availabilityOptions: ResponderAvailability[] = [
  "available",
  "busy",
  "offline",
];

const formatLabel = (value?: string) => {
  if (!value) return "—";
  return value.replace(/_/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());
};

const formatDate = (value?: string) => {
  if (!value) return "—";
  return new Date(value).toLocaleString();
};

const formatActiveState = (responder: ResponderRecord) => {
  if (typeof responder.isActive !== "boolean") {
    return "—";
  }

  return responder.isActive ? "Active" : "Inactive";
};

const formatLocation = (responder: ResponderRecord) => {
  const coordinates = responder.location?.coordinates;

  if (!coordinates) {
    return "—";
  }

  const [longitude, latitude] = coordinates;

  return `Lng ${longitude}, Lat ${latitude}`;
};

function Responders() {
  const {
    responders,
    loading,
    error,
    refresh,
    updateAvailability,
  } = useResponders();

  const [updatingResponderId, setUpdatingResponderId] = useState<string | null>(null);

  const handleRefresh = async () => {
    await refresh();
  };

  const handleAvailabilityChange = async (
    id: string,
    availability: ResponderAvailability
  ) => {
    try {
      setUpdatingResponderId(id);
      await updateAvailability(id, availability);
    } catch (err) {
      console.error("Failed to update responder availability:", err);
      const responseMessage = (err as { response?: { data?: { message?: unknown } } })?.response?.data?.message;
      window.alert(typeof responseMessage === "string" ? responseMessage : "Unable to update responder availability.");
    } finally {
      setUpdatingResponderId(null);
    }
  };

  if (loading) {
    return (
      <div className="dashboard-message">
        Loading responders...
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-message">
        {error}
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <div className="dashboard-heading">
        <h2>Responder Management</h2>
        <p>Monitor responder availability and operational status.</p>
      </div>

      <div className="responder-toolbar">
        <div className="responder-toolbar-copy">
          <strong>{responders.length}</strong>
          <span>registered responders</span>
        </div>

        <div className="responder-actions">
          <button type="button" onClick={() => void handleRefresh()}>
            Refresh
          </button>
        </div>
      </div>

      {responders.length === 0 ? (
        <div className="dashboard-message">
          No responders found.
        </div>
      ) : (
        <div className="dashboard-section">
          <div className="responder-table-wrap">
            <table className="responder-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Contact</th>
                  <th>Role</th>
                  <th>Availability</th>
                  <th>Active state</th>
                  <th>Location</th>
                  <th>Created</th>
                </tr>
              </thead>
              <tbody>
                {responders.map((responder) => (
                  <tr key={responder._id}>
                    <td>
                      <div className="responder-name-cell">
                        <strong>{responder.fullName}</strong>
                        <span>{responder._id}</span>
                      </div>
                    </td>
                    <td>
                      <div className="responder-contact-cell">
                        <span>{responder.email}</span>
                        <span>{responder.phone || "—"}</span>
                      </div>
                    </td>
                    <td>{formatLabel(responder.role)}</td>
                    <td>
                      <select
                        className="responder-availability-select"
                        value={responder.availability || "offline"}
                        disabled={updatingResponderId === responder._id || responder.availability === "busy"}
                        title={responder.availability === "busy" ? "A busy responder can only be released by the emergency lifecycle" : undefined}
                        onChange={(event) =>
                          void handleAvailabilityChange(
                            responder._id,
                            event.target.value as ResponderAvailability
                          )
                        }
                      >
                        {availabilityOptions.map((availability) => (
                          <option key={availability} value={availability}>
                            {formatLabel(availability)}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <span className="responder-pill">
                        {formatActiveState(responder)}
                      </span>
                    </td>
                    <td>{formatLocation(responder)}</td>
                    <td>{formatDate(responder.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default Responders;
