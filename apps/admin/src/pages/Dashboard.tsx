import { useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useDashboard } from "../hooks/useDashboard";
import { useEmergencies } from "../hooks/useEmergencies";
import { useResponders } from "../hooks/useResponders";
import { RealtimeContext } from "../realtime/context";
import { responderRealtimeEvents } from "../types/realtime.types";
import type { EmergencyStatus } from "../types/emergency.types";
import type { EmergencyRecord } from "../types/emergency.types";
import type { ResponderRecord } from "../types/responder.types";
import { useEmergencyRealtime } from "../realtime/useEmergencyRealtime";
import { emergencyRealtimeMessages } from "../types/realtime.types";
import type { EmergencyRealtimeEventName } from "../types/realtime.types";
import "./dashboard.css";
import AnalyticsCharts from "../components/dashboard/AnalyticsCharts";
import RapidResQMap from "../components/map/RapidResQMap";

function Dashboard() {
  const {
    dashboard,
    analytics,
    loading,
    error,
    refresh,
  } = useDashboard();

  const [emergencyStatusFilter, setEmergencyStatusFilter] = useState("");
  const [emergencyPriorityFilter, setEmergencyPriorityFilter] = useState("");
  const [responderAvailabilityFilter, setResponderAvailabilityFilter] = useState("");
  const [selectedEmergency, setSelectedEmergency] = useState<EmergencyRecord | null>(null);
  const [selectedResponder, setSelectedResponder] = useState<ResponderRecord | null>(null);

  const emergencyFilters = useMemo(() => ({
    status: emergencyStatusFilter ? (emergencyStatusFilter as EmergencyStatus) : undefined,
    priority: emergencyPriorityFilter ? Number(emergencyPriorityFilter) : undefined,
  }), [emergencyStatusFilter, emergencyPriorityFilter]);

  const { emergencies: rawEmergencies, loading: emergenciesLoading, error: emergenciesError } = useEmergencies(emergencyFilters);
  const { responders: rawResponders, loading: respondersLoading, error: respondersError, refresh: refreshResponders } = useResponders();
  const socket = useContext(RealtimeContext).socket;

  useEffect(() => {
    if (!socket) return;
    const listener = () => { void refreshResponders(); };
    socket.on(responderRealtimeEvents.locationUpdated, listener);
    return () => { socket.off(responderRealtimeEvents.locationUpdated, listener); };
  }, [socket, refreshResponders]);

  const validEmergencies = useMemo(() => rawEmergencies.filter((emergency) => {
    const coords = emergency.location?.coordinates;
    return Array.isArray(coords) && coords.length === 2 && Number.isFinite(coords[0]) && Number.isFinite(coords[1]);
  }), [rawEmergencies]);

  const validResponders = useMemo(() => rawResponders.filter((responder) => {
    const coords = responder.location?.coordinates;
    if (!Array.isArray(coords) || coords.length !== 2 || !Number.isFinite(coords[0]) || !Number.isFinite(coords[1])) return false;
    if (coords[0] === 0 && coords[1] === 0) return false;
    if (responderAvailabilityFilter && responder.availability !== responderAvailabilityFilter) return false;
    return true;
  }), [rawResponders, responderAvailabilityFilter]);

  useEffect(() => {
    setSelectedEmergency(null);
    setSelectedResponder(null);
  }, [emergencyStatusFilter, emergencyPriorityFilter, responderAvailabilityFilter]);
  const [realtimeNotice, setRealtimeNotice] = useState("");
  const handleRealtimeEvent = useCallback((eventName: EmergencyRealtimeEventName) => {
    setRealtimeNotice(emergencyRealtimeMessages[eventName]);
    void refresh();
  }, [refresh]);
  useEmergencyRealtime(handleRealtimeEvent);

  if (loading) {
    return (
      <div className="dashboard-message">
        Loading dashboard...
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

  if (!dashboard || !analytics) {
    return (
      <div className="dashboard-message">
        No dashboard data available.
      </div>
    );
  }

  return (
    <div className="dashboard-page">

      {/* Heading */}

      <div className="dashboard-heading">
        <h2>Dashboard</h2>

        <p>
          Overview of RapidResQ emergency operations.
        </p>
        {realtimeNotice && <p className="realtime-update-notice" role="status">{realtimeNotice} Dashboard totals refreshed.</p>}
      </div>

      {/* Statistics */}

      <div className="stats-grid">

        <div className="stat-card">
          <h3>Total Emergencies</h3>
          <span className="stat-value">
            {dashboard.totalEmergencies}
          </span>
        </div>

        <div className="stat-card">
          <h3>Pending</h3>
          <span className="stat-value">
            {dashboard.pending}
          </span>
        </div>

        <div className="stat-card">
          <h3>In Progress</h3>
          <span className="stat-value">
            {dashboard.inProgress}
          </span>
        </div>

        <div className="stat-card">
          <h3>Completed</h3>
          <span className="stat-value">
            {dashboard.completed}
          </span>
        </div>

        <div className="stat-card">
          <h3>Accepted</h3>
          <span className="stat-value">
            {dashboard.accepted}
          </span>
        </div>

        <div className="stat-card">
          <h3>Cancelled</h3>
          <span className="stat-value">
            {dashboard.cancelled}
          </span>
        </div>

        <div className="stat-card">
          <h3>Total Responders</h3>
          <span className="stat-value">
            {dashboard.totalResponders}
          </span>
        </div>

        <div className="stat-card">
          <h3>Available Responders</h3>
          <span className="stat-value">
            {dashboard.availableResponders}
          </span>
        </div>

      </div>

      <AnalyticsCharts analytics={analytics} />

      <section className="dashboard-section">
        <h3>Map Filters</h3>
        <div className="map-filters">
          <select value={emergencyStatusFilter} onChange={(event) => setEmergencyStatusFilter(event.target.value)}>
            <option value="">All emergency statuses</option>
            <option value="pending">Pending</option>
            <option value="accepted">Accepted</option>
            <option value="in_progress">In progress</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <select value={emergencyPriorityFilter} onChange={(event) => setEmergencyPriorityFilter(event.target.value)}>
            <option value="">All priorities</option>
            <option value="1">1</option>
            <option value="2">2</option>
            <option value="3">3</option>
            <option value="4">4</option>
            <option value="5">5</option>
          </select>
          <select value={responderAvailabilityFilter} onChange={(event) => setResponderAvailabilityFilter(event.target.value)}>
            <option value="">All responder availability</option>
            <option value="available">Available</option>
            <option value="busy">Busy</option>
            <option value="offline">Offline</option>
          </select>
        </div>
        {(emergenciesLoading || respondersLoading) && <p>Loading map data...</p>}
        {(emergenciesError || respondersError) && <p>{emergenciesError || respondersError}</p>}
        {validEmergencies.length === 0 && validResponders.length === 0 && !(emergenciesLoading || respondersLoading) && <p>No mappable records found.</p>}
      </section>
      <RapidResQMap emergencies={validEmergencies} responders={validResponders} onSelectEmergency={setSelectedEmergency} onSelectResponder={setSelectedResponder} />

      {selectedEmergency && (
        <section className="dashboard-section">
          <h3>Emergency Details</h3>
          <button type="button" onClick={() => setSelectedEmergency(null)}>Close</button>
          <dl>
            <div><dt>ID</dt><dd>{selectedEmergency._id}</dd></div>
            <div><dt>Category</dt><dd>{selectedEmergency.category}</dd></div>
            <div><dt>Priority</dt><dd>{selectedEmergency.priority}</dd></div>
            <div><dt>Status</dt><dd>{selectedEmergency.status}</dd></div>
            <div><dt>Description</dt><dd>{selectedEmergency.description || "Not available"}</dd></div>
            <div><dt>Location</dt><dd>{selectedEmergency.location.coordinates[1]}, {selectedEmergency.location.coordinates[0]}</dd></div>
            <div><dt>Created</dt><dd>{selectedEmergency.createdAt}</dd></div>
            <div><dt>Assigned responder</dt><dd>{typeof selectedEmergency.assignedResponder === "string" ? selectedEmergency.assignedResponder : selectedEmergency.assignedResponder?.fullName || "Not assigned"}</dd></div>
          </dl>
        </section>
      )}

      {selectedResponder && (
        <section className="dashboard-section">
          <h3>Responder Details</h3>
          <button type="button" onClick={() => setSelectedResponder(null)}>Close</button>
          <dl>
            <div><dt>Name</dt><dd>{selectedResponder.fullName}</dd></div>
            <div><dt>Availability</dt><dd>{selectedResponder.availability || "Unknown"}</dd></div>
            <div><dt>Location</dt><dd>{selectedResponder.location ? `${selectedResponder.location.coordinates[1]}, ${selectedResponder.location.coordinates[0]}` : "Not available"}</dd></div>
          </dl>
        </section>
      )}


        <section className="dashboard-section">
  <h3>Responder Availability</h3>

  <div className="responder-summary">
    <div>
      <span>Total</span>
      <strong>
        {dashboard.totalResponders}
      </strong>
    </div>

    <div>
      <span>Available</span>
      <strong>
        {dashboard.availableResponders}
      </strong>
    </div>

    <div>
      <span>Busy</span>
      <strong>
        {dashboard.busyResponders}
      </strong>
    </div>
  </div>
</section>


      {/* Categories */}

      <section className="dashboard-section">
        <h3>Emergency Categories</h3>

        <div className="category-list">
          {analytics.categoryStats.map((item) => (
            <div
              className="category-item"
              key={item._id}
            >
              <span className="category-name">
                {item._id}
              </span>

              <span className="category-count">
                {item.count}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Recent Emergencies */}

      <section className="dashboard-section">
        <h3>Recent Emergencies</h3>

        <div className="emergency-list">
          {dashboard.recentEmergencies.map(
            (emergency) => (
              <div
                className="emergency-item"
                key={emergency._id}
              >
                <h4>{emergency.title}</h4>

                <div className="emergency-meta">
                  <span>
                    Category: {emergency.category}
                  </span>

                  <span className="emergency-status">
                    Status: {emergency.status.replace("_", " ")}
                  </span>

                  <span className="emergency-priority">
                    Priority: {emergency.priority}
                  </span>
                </div>
              </div>
            )
          )}
        </div>
      </section>

    </div>
  );
}

export default Dashboard;
