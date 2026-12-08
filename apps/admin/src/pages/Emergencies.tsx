import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { exportEmergencies, getEmergencyById } from "../api/emergency";
import { getResponders } from "../api/responder";
import { useEmergencies } from "../hooks/useEmergencies";
import type { EmergencyCategory, EmergencyRecord, EmergencyStatus } from "../types/emergency.types";
import type { ResponderRecord } from "../types/responder.types";
import { useTimeline } from "../hooks/useTimeline";
import { useAuthStore } from "../store/auth.store";
import { useEmergencyRealtime } from "../realtime/useEmergencyRealtime";
import { emergencyRealtimeMessages } from "../types/realtime.types";
import type { EmergencyRealtimeEventName, EmergencyRealtimePayload } from "../types/realtime.types";
import "./emergencies.css";

const statusOptions: Array<"all" | EmergencyStatus> = [
  "all",
  "pending",
  "accepted",
  "in_progress",
  "completed",
  "cancelled",
];

const categoryOptions: Array<"all" | EmergencyCategory> = [
  "all",
  "medical",
  "fire",
  "crime",
  "accident",
  "flood",
  "other",
];

const priorityOptions = ["all", "1", "2", "3", "4", "5"];
type ResponderLifecycleAction = "accept" | "reject" | "start" | "complete";

const isEmergencyAssignable = (emergency: EmergencyRecord | null) =>
  emergency !== null &&
  emergency.status !== "completed" &&
  emergency.status !== "cancelled" &&
  emergency.status !== "in_progress";

function getErrorMessage(error: unknown, fallback: string): string {
  if (typeof error === "object" && error !== null && "response" in error) {
    const response = error.response;
    if (typeof response === "object" && response !== null && "data" in response) {
      const data = response.data;
      if (typeof data === "object" && data !== null && "message" in data && typeof data.message === "string") {
        return data.message;
      }
    }
  }
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

function getErrorStatus(error: unknown): number | undefined {
  if (typeof error !== "object" || error === null || !("response" in error)) return undefined;
  const response = error.response;
  if (typeof response !== "object" || response === null || !("status" in response)) return undefined;
  return typeof response.status === "number" ? response.status : undefined;
}

function Emergencies() {
  const user = useAuthStore((state) => state.user);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | EmergencyStatus>("all");
  const [categoryFilter, setCategoryFilter] = useState<"all" | EmergencyCategory>("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [selectedEmergency, setSelectedEmergency] = useState<EmergencyRecord | null>(null);
  const [emergencyDetails, setEmergencyDetails] = useState<EmergencyRecord | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState<string | null>(null);
  const [responders, setResponders] = useState<ResponderRecord[]>([]);
  const [respondersLoading, setRespondersLoading] = useState(false);
  const [respondersError, setRespondersError] = useState<string | null>(null);
  const [selectedResponderId, setSelectedResponderId] = useState("");
  const [assignmentSubmitting, setAssignmentSubmitting] = useState(false);
  const [assignmentError, setAssignmentError] = useState<string | null>(null);
  const [assignmentSuccess, setAssignmentSuccess] = useState<string | null>(null);
  const [autoAssignConfirmation, setAutoAssignConfirmation] = useState(false);
  const [autoAssignSubmitting, setAutoAssignSubmitting] = useState(false);
  const [autoAssignError, setAutoAssignError] = useState<string | null>(null);
  const [autoAssignSuccess, setAutoAssignSuccess] = useState<ResponderRecord | null>(null);
  const [lifecycleSubmitting, setLifecycleSubmitting] = useState<ResponderLifecycleAction | null>(null);
  const [lifecycleConfirmation, setLifecycleConfirmation] = useState<"reject" | "complete" | null>(null);
  const [lifecycleError, setLifecycleError] = useState<string | null>(null);
  const [lifecycleSuccess, setLifecycleSuccess] = useState<string | null>(null);
  const [lifecycleActionsBlocked, setLifecycleActionsBlocked] = useState(false);
  const [lifecycleAccessReleased, setLifecycleAccessReleased] = useState(false);
  const [realtimeNotice, setRealtimeNotice] = useState("");
  const lifecycleActionLock = useRef(false);
  const manualAssignmentRef = useRef<HTMLElement | null>(null);
  const responderRequestSequence = useRef(0);
  const { timeline, emergencyId: timelineEmergencyId, loading: timelineLoading, error: timelineError, loadTimeline, refresh: refreshTimeline } = useTimeline();

  useEffect(() => {
    if (!selectedEmergency) {
      setEmergencyDetails(null);
      setDetailsError(null);
      setDetailsLoading(false);
      return;
    }

    let active = true;
    const id = selectedEmergency._id;
    setLifecycleConfirmation(null);
    setLifecycleError(null);
    setLifecycleSuccess(null);
    setLifecycleActionsBlocked(false);
    setLifecycleAccessReleased(false);
    setEmergencyDetails(null);
    setDetailsError(null);
    setDetailsLoading(true);
    void getEmergencyById(id)
      .then((response) => {
        if (!response.success) {
          throw new Error(response.message || "Failed to load emergency details.");
        }
        if (active) setEmergencyDetails(response.data);
      })
      .catch((err: unknown) => {
        console.error("Failed to load emergency details:", err);
        if (active) setDetailsError(getErrorMessage(err, "Failed to load emergency details."));
      })
      .finally(() => {
        if (active) setDetailsLoading(false);
      });
    void loadTimeline(id);

    return () => {
      active = false;
    };
  }, [loadTimeline, selectedEmergency]);

  const loadResponders = useCallback(async () => {
    const requestId = ++responderRequestSequence.current;
    setRespondersLoading(true);
    setRespondersError(null);
    try {
      const response = await getResponders();
      if (!response.success) throw new Error(response.message || "Could not load responders.");
      if (requestId !== responderRequestSequence.current) return;
      setResponders(response.data || []);
    } catch (err) {
      console.error("Failed to load responders for assignment:", err);
      if (requestId !== responderRequestSequence.current) return;
      setRespondersError(getErrorMessage(err, "Could not load responders. Retry to try again."));
    } finally {
      if (requestId === responderRequestSequence.current) setRespondersLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!selectedEmergency || user?.role !== "admin" || !isEmergencyAssignable(selectedEmergency)) {
      responderRequestSequence.current += 1;
      setResponders([]);
      setRespondersError(null);
      setSelectedResponderId("");
      return;
    }

    setSelectedResponderId("");
    setAssignmentError(null);
    setAssignmentSuccess(null);
    setAutoAssignConfirmation(false);
    setAutoAssignError(null);
    setAutoAssignSuccess(null);
    void loadResponders();
  }, [loadResponders, selectedEmergency, user?.role]);

  useEffect(() => {
    if (
      selectedEmergency &&
      emergencyDetails?._id === selectedEmergency._id &&
      manualAssignmentRef.current
    ) {
      manualAssignmentRef.current.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }, [selectedEmergency, emergencyDetails]);

  const filters = useMemo(
    () => ({
      search: searchTerm || undefined,
      status: statusFilter === "all" ? undefined : statusFilter,
      category: categoryFilter === "all" ? undefined : categoryFilter,
      priority: priorityFilter === "all" ? undefined : Number(priorityFilter),
    }),
    [categoryFilter, priorityFilter, searchTerm, statusFilter]
  );

  const {
    emergencies,
    loading,
    error,
    pagination,
    page,
    fetchPage,
    refresh,
    assign,
    autoAssign,
    remove,
    accept,
    start,
    reject,
    complete,
    cancel,
  } = useEmergencies(filters);

  const handleRealtimeEvent = useCallback((eventName: EmergencyRealtimeEventName, payload: EmergencyRealtimePayload) => {
    setRealtimeNotice(emergencyRealtimeMessages[eventName]);
    void refresh();
    if (selectedEmergency?._id === payload.emergencyId) {
      void getEmergencyById(payload.emergencyId)
        .then((response) => {
          if (response.success) setEmergencyDetails(response.data);
        })
        .catch((error: unknown) => {
          setDetailsError(getErrorMessage(error, "Unable to refresh emergency details."));
        });
      void loadTimeline(payload.emergencyId);
    }
  }, [loadTimeline, refresh, selectedEmergency]);
  useEmergencyRealtime(handleRealtimeEvent);

  const formatStatus = (status: EmergencyStatus | "assigned") => {
    const normalized = status === "assigned" ? "assigned" : status;
    return normalized.replace(/_/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());
  };

  const formatDate = (value?: string) => {
    if (!value) return "—";
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString();
  };

  const retryDetails = async () => {
    if (!selectedEmergency) return;
    const id = selectedEmergency._id;
    let timelineAccessible = true;
    setDetailsLoading(true);
    setDetailsError(null);
    try {
      const response = await getEmergencyById(id);
      if (!response.success) throw new Error(response.message || "Failed to load emergency details.");
      setEmergencyDetails(response.data);
      setLifecycleActionsBlocked(false);
      setLifecycleAccessReleased(false);
    } catch (err) {
      setDetailsError(getErrorMessage(err, "Failed to load emergency details."));
      if (getErrorStatus(err) === 403) {
        setLifecycleActionsBlocked(true);
        setLifecycleAccessReleased(true);
        setEmergencyDetails(null);
        timelineAccessible = false;
      }
    } finally {
      setDetailsLoading(false);
    }
    if (timelineAccessible) await loadTimeline(id);
  };

  const formatEvent = (event: string) => event.replace(/_/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());

  const formatPerson = (value: EmergencyRecord["reportedBy"] | EmergencyRecord["assignedResponder"]) => {
    if (!value) return "—";
    if (typeof value === "string") return value;
    const name = value.fullName?.trim();
    const email = value.email?.trim();
    const id = value._id || value.id;
    if (name && email) return `${name} (${email})`;
    if (name) return name;
    return id || "—";
  };

  const getPersonId = (value: EmergencyRecord["reportedBy"] | EmergencyRecord["assignedResponder"]) => {
    if (!value) return "";
    return typeof value === "string" ? value : value._id || value.id || "";
  };

  const handleRefresh = async () => {
    await refresh();
  };

  const handleExport = async () => {
    try {
      const csv = await exportEmergencies({
        search: searchTerm || undefined,
        status: statusFilter === "all" ? undefined : statusFilter,
        category: categoryFilter === "all" ? undefined : categoryFilter,
        priority: priorityFilter === "all" ? undefined : Number(priorityFilter),
      });

      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `emergencies-${new Date().toISOString().slice(0, 10)}.csv`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Failed to export emergencies:", err);
      window.alert("Failed to export emergencies.");
    }
  };

  const refreshLifecycleContext = async (id: string, actionSucceeded: boolean) => {
    const listRefreshed = await refresh();
    if (!listRefreshed && actionSucceeded) {
      setLifecycleError("The action succeeded, but the emergency list could not be refreshed. Retry the list refresh.");
    }
    let timelineAccessible = true;
    try {
      const response = await getEmergencyById(id);
      if (!response.success) throw new Error(response.message || "Emergency details could not be refreshed.");
      setEmergencyDetails(response.data);
      setLifecycleActionsBlocked(false);
      setLifecycleAccessReleased(false);
    } catch (refreshError) {
      setLifecycleActionsBlocked(true);
      const accessReleased = getErrorStatus(refreshError) === 403;
      if (accessReleased) {
        setLifecycleAccessReleased(true);
        setEmergencyDetails(null);
        timelineAccessible = false;
      }
      if (actionSucceeded) {
        setLifecycleError(`The action succeeded, but emergency details could not be refreshed: ${getErrorMessage(refreshError, "Retry loading details.")}`);
      }
    }
    if (timelineAccessible) await loadTimeline(id);
    await loadResponders();
  };

  const handleAction = async (action: ResponderLifecycleAction, id: string) => {
    if (lifecycleActionLock.current) return;
    const currentEmergency = emergencyDetails?._id === id ? emergencyDetails : null;
    const expectedStatus: Record<ResponderLifecycleAction, EmergencyStatus> = {
      accept: "pending",
      reject: "accepted",
      start: "accepted",
      complete: "in_progress",
    };
    const isOwner =
      user?.role === "responder" &&
      currentEmergency !== null &&
      getPersonId(currentEmergency.assignedResponder) === user.id;

    if (lifecycleActionsBlocked || !isOwner || currentEmergency?.status !== expectedStatus[action]) {
      setLifecycleError("This emergency changed or is no longer assigned to you. Refresh the details before trying again.");
      setLifecycleActionsBlocked(true);
      await refreshLifecycleContext(id, false);
      return;
    }

    lifecycleActionLock.current = true;
    setLifecycleSubmitting(action);
    setLifecycleError(null);
    setLifecycleSuccess(null);
    setLifecycleConfirmation(null);
    try {
      let updatedEmergency: EmergencyRecord | undefined;
      if (action === "accept") {
        updatedEmergency = await accept(id);
      } else if (action === "reject") {
        updatedEmergency = await reject(id);
      } else if (action === "start") {
        updatedEmergency = await start(id);
      } else if (action === "complete") {
        updatedEmergency = await complete(id);
      }
      if (updatedEmergency) setEmergencyDetails(updatedEmergency);
      const labels: Record<ResponderLifecycleAction, string> = {
        accept: "Emergency accepted.",
        reject: "Emergency rejected and returned to the pending queue. It is no longer assigned to you.",
        start: "Emergency response started.",
        complete: "Emergency completed.",
      };
      setLifecycleSuccess(labels[action]);
      if (action === "reject") {
        setLifecycleActionsBlocked(true);
        setLifecycleAccessReleased(true);
        const listRefreshed = await refresh();
        if (!listRefreshed) {
          setLifecycleError("The emergency was rejected, but the list could not be refreshed. Retry the list refresh.");
        }
        await loadResponders();
        return;
      }
      await refreshLifecycleContext(id, true);
    } catch (err) {
      console.error(`Failed to ${action} emergency:`, err);
      setLifecycleActionsBlocked(true);
      setLifecycleError(getErrorMessage(err, `Unable to ${action} this emergency. Its status or assignment may have changed; refresh and try again.`));
      await refreshLifecycleContext(id, false);
    } finally {
      lifecycleActionLock.current = false;
      setLifecycleSubmitting(null);
    }
  };

  const handleCancel = async (id: string) => {
    try {
      await cancel(id);
      await refresh();
      if (selectedEmergency?._id === id) {
        const response = await getEmergencyById(id);
        if (response.success) setEmergencyDetails(response.data);
        await loadTimeline(id);
        await loadResponders();
      }
    } catch (err) {
      console.error("Failed to cancel emergency:", err);
      window.alert(getErrorMessage(err, "Unable to cancel this emergency."));
    }
  };

  const handleAssign = async () => {
    if (!selectedEmergency || !selectedResponderId || assignmentSubmitting || autoAssignSubmitting) return;
    const emergencyId = selectedEmergency._id;
    const responderId = selectedResponderId;
    const responder = responders.find((item) => item._id === responderId);
    if (!responder || !responder.isActive || responder.availability !== "available") {
      setAssignmentError("Select an active responder who is currently available.");
      return;
    }

    setAssignmentSubmitting(true);
    setAssignmentError(null);
    setAssignmentSuccess(null);
    try {
      await assign(emergencyId, responderId);
      setAssignmentSuccess(`${responder.fullName} was assigned successfully.`);
      setSelectedResponderId("");
      const listRefreshed = await refresh();
      if (!listRefreshed) {
        setAssignmentError("Assignment succeeded, but the emergency list could not be refreshed. Retry the list refresh to see the latest data.");
      }

      try {
        const response = await getEmergencyById(emergencyId);
        if (!response.success) throw new Error(response.message || "Emergency details could not be refreshed.");
        setEmergencyDetails(response.data);
      } catch (refreshError) {
        setAssignmentError(`Assignment succeeded, but emergency details could not be refreshed: ${getErrorMessage(refreshError, "Refresh the details to see the latest assignment.")}`);
      }
      await loadTimeline(emergencyId);
      await loadResponders();
    } catch (err) {
      console.error("Failed to assign responder:", err);
      setAssignmentError(getErrorMessage(err, "Unable to assign this responder. Refresh and try again."));
    } finally {
      setAssignmentSubmitting(false);
    }
  };

  const handleAutoAssign = async (id: string) => {
    if (autoAssignSubmitting || assignmentSubmitting || user?.role !== "admin") return;
    const emergency = emergencyDetails?._id === id ? emergencyDetails : selectedEmergency;
    if (!emergency || !isEmergencyAssignable(emergency)) {
      setAutoAssignError("Automatic assignment is unavailable for this emergency's current status.");
      return;
    }
    if (getPersonId(emergency.assignedResponder)) {
      setAutoAssignError("A responder is already assigned. Use manual assignment if you need to reassign the emergency.");
      return;
    }

    setAutoAssignSubmitting(true);
    setAutoAssignError(null);
    setAutoAssignSuccess(null);
    try {
      const result = await autoAssign(id);
      if (!result) throw new Error("The server did not return an assigned responder.");
      setAutoAssignSuccess(result.responder);
      setAutoAssignConfirmation(false);
      const listRefreshed = await refresh();
      if (!listRefreshed) {
        setAutoAssignError("Assignment succeeded, but the emergency list could not be refreshed. Retry the list refresh to see the latest data.");
      }

      try {
        const response = await getEmergencyById(id);
        if (!response.success) throw new Error(response.message || "Emergency details could not be refreshed.");
        setEmergencyDetails(response.data);
      } catch (refreshError) {
        setAutoAssignError(`Assignment succeeded, but emergency details could not be refreshed: ${getErrorMessage(refreshError, "Refresh the details to see the latest assignment.")}`);
      }
      await loadTimeline(id);
      await loadResponders();
    } catch (err) {
      console.error("Failed to auto-assign responder:", err);
      setAutoAssignError(getErrorMessage(err, "Automatic assignment failed. No eligible responder may be available, or the emergency may have changed. Refresh and try again."));
    } finally {
      setAutoAssignSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this emergency?")) {
      return;
    }

    try {
      await remove(id);
    } catch (err) {
      console.error("Failed to delete emergency:", err);
      window.alert("Unable to delete this emergency.");
    }
  };

  const eligibleResponders = responders.filter(
    (responder) => responder.isActive && responder.availability === "available"
  );
  const selectedResponder = responders.find((responder) => responder._id === selectedResponderId);
  const activeEmergencyDetails = selectedEmergency && emergencyDetails?._id === selectedEmergency._id
    ? emergencyDetails
    : null;
  const isCurrentAssignedResponder =
    user?.role === "responder" &&
    activeEmergencyDetails !== null &&
    getPersonId(activeEmergencyDetails.assignedResponder) === user.id;

  if (loading && emergencies.length === 0) {
    return (
      <div className="dashboard-message">
        Loading emergencies...
      </div>
    );
  }

  if (error && emergencies.length === 0) {
    return (
      <div className="dashboard-message" role="alert">
        <p>{error}</p>
        <button type="button" onClick={() => void refresh()}>
          Retry loading emergencies
        </button>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <div className="dashboard-heading">
        <h2>Emergency Management</h2>
        <p>Monitor and manage reported emergencies.</p>
        {realtimeNotice && <p className="realtime-update-notice" role="status">{realtimeNotice} Emergency data refreshed.</p>}
      </div>

      {error && (
        <div className="dashboard-message" role="alert">
          <p>{error}</p>
          <button type="button" onClick={() => void refresh()}>Retry refreshing emergencies</button>
        </div>
      )}

      <div className="emergency-toolbar">
        <div className="emergency-search">
          <input
            aria-label="Search emergencies by title or description"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search title or description"
          />
        </div>

        <div className="emergency-filters">
          <select aria-label="Filter emergencies by status" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as "all" | EmergencyStatus)}>
            {statusOptions.map((option) => (
              <option key={option} value={option}>
                {option === "all" ? "All statuses" : formatStatus(option)}
              </option>
            ))}
          </select>

          <select aria-label="Filter emergencies by category" value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value as "all" | EmergencyCategory)}>
            {categoryOptions.map((option) => (
              <option key={option} value={option}>
                {option === "all" ? "All categories" : option}
              </option>
            ))}
          </select>

          <select aria-label="Filter emergencies by priority" value={priorityFilter} onChange={(event) => setPriorityFilter(event.target.value)}>
            {priorityOptions.map((option) => (
              <option key={option} value={option}>
                {option === "all" ? "All priorities" : `Priority ${option}`}
              </option>
            ))}
          </select>
        </div>

        <div className="emergency-actions">
          <button type="button" onClick={() => void handleRefresh()}>
            Refresh
          </button>
          <button type="button" onClick={() => void handleExport()}>
            Export CSV
          </button>
        </div>
      </div>

      {emergencies.length === 0 ? (
        <div className="dashboard-message">
          No emergencies found.
        </div>
      ) : (
        <div className="dashboard-section">
          <div className="emergency-table-wrap">
            <table className="emergency-table">
              <caption className="sr-only">Emergency records</caption>
              <thead>
                <tr>
                  <th scope="col">Emergency ID</th>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th>Priority</th>
                  <th>Reporter</th>
                  <th>Assigned</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {emergencies.map((emergency) => {
                  const isAdmin = user?.role === "admin";
                  const canCancel =
                    isAdmin ||
                    (user?.role === "citizen" &&
                      getPersonId(emergency.reportedBy) === user.id);

                  return (
                    <tr key={emergency._id}>
                      <td><code>{emergency._id}</code></td>
                      <td>
                        <div className="emergency-title-cell">
                          <strong>{emergency.title}</strong>
                          <span>{emergency.description}</span>
                        </div>
                      </td>
                      <td>{emergency.category}</td>
                      <td>
                        <span className="emergency-pill">{formatStatus(emergency.status)}</span>
                      </td>
                      <td>{emergency.priority}</td>
                      <td>{formatPerson(emergency.reportedBy)}</td>
                      <td>{formatPerson(emergency.assignedResponder)}</td>
                      <td>{formatDate(emergency.createdAt)}</td>
                      <td>
                        <div className="action-stack">
                          <button type="button" aria-label={`View details for ${emergency.title}`} onClick={() => setSelectedEmergency(emergency)}>
                            Details
                          </button>
                          {canCancel && emergency.status !== "completed" && emergency.status !== "cancelled" && (
                            <button type="button" onClick={() => void handleCancel(emergency._id)}>
                              Cancel
                            </button>
                          )}
                          {isAdmin && isEmergencyAssignable(emergency) && <button type="button" onClick={() => setSelectedEmergency(emergency)}>
                            Assign responder
                          </button>}
                          {isAdmin && isEmergencyAssignable(emergency) && !getPersonId(emergency.assignedResponder) && <button type="button" onClick={() => setSelectedEmergency(emergency)}>
                            Auto assign
                          </button>}
                          {isAdmin && <button type="button" className="danger-btn" onClick={() => void handleDelete(emergency._id)}>
                            Delete
                          </button>}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {pagination && (
            <div className="pagination-row">
              <button type="button" disabled={page <= 1} onClick={() => void fetchPage(page - 1)}>
                Previous
              </button>
              <span>
                Page {page} of {pagination.totalPages}
              </span>
              <button type="button" disabled={page >= pagination.totalPages} onClick={() => void fetchPage(page + 1)}>
                Next
              </button>
            </div>
          )}
        </div>
      )}

      {selectedEmergency && (
        <div className="modal-backdrop" onClick={() => {
          if (!lifecycleSubmitting && !assignmentSubmitting && !autoAssignSubmitting) setSelectedEmergency(null);
        }}>
          <div className="modal-card" role="dialog" aria-modal="true" aria-labelledby="emergency-details-title" onClick={(event) => event.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h3 id="emergency-details-title">{emergencyDetails?.title || selectedEmergency.title}</h3>
                <code>{selectedEmergency._id}</code>
              </div>
              <button type="button" disabled={Boolean(lifecycleSubmitting) || assignmentSubmitting || autoAssignSubmitting} onClick={() => setSelectedEmergency(null)}>
                Close
              </button>
            </div>

            {detailsLoading && <p role="status">Loading emergency details...</p>}
            {detailsError && (
              <div className="dashboard-message" role="alert">
                <p>{detailsError}</p>
                <button type="button" onClick={() => void retryDetails()}>Retry details</button>
              </div>
            )}

            {emergencyDetails && emergencyDetails._id === selectedEmergency._id && <>
            <div className="modal-grid">
              <div>
                <h4>Description</h4>
                <p>{emergencyDetails.description || "No description provided."}</p>
              </div>
              <div>
                <h4>Category</h4>
                <p>{emergencyDetails.category}</p>
              </div>
              <div>
                <h4>Status</h4>
                <p><span className="emergency-pill">{formatStatus(emergencyDetails.status)}</span></p>
              </div>
              <div>
                <h4>Priority</h4>
                <p><span className={`priority-pill priority-${emergencyDetails.priority}`}>Priority {emergencyDetails.priority}</span></p>
              </div>
              <div>
                <h4>Reporter</h4>
                <p>{formatPerson(emergencyDetails.reportedBy)}</p>
              </div>
              <div>
                <h4>Assigned responder</h4>
                <p>{formatPerson(emergencyDetails.assignedResponder)}</p>
              </div>
              <div>
                <h4>Location</h4>
                {emergencyDetails.location?.coordinates?.length === 2 ? (
                  <p>Latitude: {emergencyDetails.location.coordinates[1]}<br />Longitude: {emergencyDetails.location.coordinates[0]}</p>
                ) : <p>Location not provided.</p>}
              </div>
              <div>
                <h4>Dates</h4>
                <p>
                  Reported: {formatDate(emergencyDetails.createdAt)}
                  <br />
                  Updated: {formatDate(emergencyDetails.updatedAt)}
                  {emergencyDetails.completedAt && <><br />Completed: {formatDate(emergencyDetails.completedAt)}</>}
                </p>
              </div>
            </div>

            {emergencyDetails.images && emergencyDetails.images.length > 0 && (
              <div className="modal-images">
                <h4>Images</h4>
                <ul>
                  {emergencyDetails.images.map((image) => (
                    <li key={image}>{image}</li>
                  ))}
                </ul>
              </div>
            )}
            </>}

            {user?.role === "responder" && (
              (activeEmergencyDetails && isCurrentAssignedResponder && !lifecycleActionsBlocked) ||
              lifecycleSuccess || lifecycleError || lifecycleAccessReleased
            ) && (
              <section className="lifecycle-actions" aria-labelledby="responder-lifecycle-title">
                <h4 id="responder-lifecycle-title">Responder actions</h4>
                {lifecycleError && <p className="assignment-error" role="alert">{lifecycleError}</p>}
                {lifecycleSuccess && <p className="assignment-success" role="status">{lifecycleSuccess}</p>}
                {lifecycleAccessReleased && <p className="assignment-empty">This emergency is no longer assigned to you. Its timeline and further actions are no longer available to this account.</p>}
                {isCurrentAssignedResponder && lifecycleActionsBlocked && !lifecycleAccessReleased && <button type="button" onClick={() => void retryDetails()}>Refresh emergency details</button>}
                {isCurrentAssignedResponder && !lifecycleActionsBlocked && (
                  <div className="action-stack">
                    {activeEmergencyDetails.status === "pending" && (
                      <button type="button" disabled={Boolean(lifecycleSubmitting)} onClick={() => void handleAction("accept", activeEmergencyDetails._id)}>
                        {lifecycleSubmitting === "accept" ? "Accepting..." : "Accept emergency"}
                      </button>
                    )}
                    {activeEmergencyDetails.status === "accepted" && (
                      <>
                        <button type="button" disabled={Boolean(lifecycleSubmitting)} onClick={() => void handleAction("start", activeEmergencyDetails._id)}>
                          {lifecycleSubmitting === "start" ? "Starting..." : "Start response"}
                        </button>
                        <button type="button" disabled={Boolean(lifecycleSubmitting)} onClick={() => {
                          setLifecycleError(null);
                          setLifecycleConfirmation("reject");
                        }}>
                          Reject assignment
                        </button>
                      </>
                    )}
                    {activeEmergencyDetails.status === "in_progress" && (
                      <button type="button" disabled={Boolean(lifecycleSubmitting)} onClick={() => {
                        setLifecycleError(null);
                        setLifecycleConfirmation("complete");
                      }}>
                        Complete emergency
                      </button>
                    )}
                  </div>
                )}
                {lifecycleConfirmation && isCurrentAssignedResponder && !lifecycleActionsBlocked && (
                  <div className="assignment-review" role="group" aria-label={`Confirm ${lifecycleConfirmation} action`}>
                    <strong>{lifecycleConfirmation === "reject" ? "Confirm rejection" : "Confirm completion"}</strong>
                    <span>{lifecycleConfirmation === "reject"
                      ? "Rejecting returns the emergency to the pending queue and releases your assignment."
                      : "Completing closes the emergency and makes you available for another assignment."}</span>
                    <div className="assignment-confirm-actions">
                      <button type="button" disabled={Boolean(lifecycleSubmitting)} onClick={() => void handleAction(lifecycleConfirmation, activeEmergencyDetails._id)}>
                        {lifecycleSubmitting ? "Saving..." : `Confirm ${lifecycleConfirmation}`}
                      </button>
                      <button type="button" disabled={Boolean(lifecycleSubmitting)} onClick={() => setLifecycleConfirmation(null)}>
                        Keep emergency
                      </button>
                    </div>
                  </div>
                )}
              </section>
            )}

            {user?.role === "admin" && emergencyDetails?._id === selectedEmergency._id && (
              <section className="manual-assignment automatic-assignment" aria-labelledby="automatic-assignment-title">
                <h4 id="automatic-assignment-title">Automatic responder assignment</h4>
                {autoAssignSuccess && (
                  <div className="assignment-success" role="status">
                    <strong>Responder assigned successfully.</strong>
                    <span>{autoAssignSuccess.fullName}</span>
                    <span>{autoAssignSuccess.email}</span>
                    <span>Availability: {autoAssignSuccess.availability || "updated"}</span>
                  </div>
                )}
                {autoAssignError && <p className="assignment-error" role="alert">{autoAssignError}</p>}
                {!autoAssignSuccess && !isEmergencyAssignable(emergencyDetails) && (
                  <p className="assignment-empty">Automatic assignment is unavailable after an emergency has started or closed.</p>
                )}
                {!autoAssignSuccess && isEmergencyAssignable(emergencyDetails) && getPersonId(emergencyDetails.assignedResponder) && (
                  <p className="assignment-empty">A responder is already assigned. Use manual assignment if you need to reassign this emergency.</p>
                )}
                {!autoAssignSuccess && isEmergencyAssignable(emergencyDetails) && !getPersonId(emergencyDetails.assignedResponder) && respondersLoading && (
                  <p role="status">Checking responder availability...</p>
                )}
                {!autoAssignSuccess && isEmergencyAssignable(emergencyDetails) && !getPersonId(emergencyDetails.assignedResponder) && !respondersLoading && !respondersError && eligibleResponders.length === 0 && (
                  <p className="assignment-empty">No active, available responders are currently listed. A responder must also be within the backend search range.</p>
                )}
                {!autoAssignSuccess && isEmergencyAssignable(emergencyDetails) && !getPersonId(emergencyDetails.assignedResponder) && !autoAssignConfirmation && !respondersLoading && (respondersError || eligibleResponders.length > 0) && (
                  <>
                    <p>RapidResQ will select the nearest eligible available responder using the emergency location.</p>
                    {respondersError && <p className="assignment-empty">Responder availability could not be preloaded; the server will validate availability before assignment.</p>}
                    <button type="button" disabled={assignmentSubmitting || autoAssignSubmitting} onClick={() => {
                      setAutoAssignError(null);
                      setAutoAssignConfirmation(true);
                    }}>
                      Auto assign responder
                    </button>
                  </>
                )}
                {!autoAssignSuccess && autoAssignConfirmation && (
                  <div className="assignment-review">
                    <strong>Confirm automatic assignment</strong>
                    <span>The nearest eligible responder will be assigned and marked busy.</span>
                    <div className="assignment-confirm-actions">
                      <button type="button" disabled={autoAssignSubmitting || assignmentSubmitting} onClick={() => void handleAutoAssign(emergencyDetails._id)}>
                        {autoAssignSubmitting ? "Assigning..." : "Confirm automatic assignment"}
                      </button>
                      <button type="button" disabled={autoAssignSubmitting} onClick={() => {
                        setAutoAssignConfirmation(false);
                        setAutoAssignError(null);
                      }}>
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </section>
            )}

            {user?.role === "admin" && emergencyDetails?._id === selectedEmergency._id && isEmergencyAssignable(emergencyDetails) && (
              <section ref={manualAssignmentRef} tabIndex={-1} className="manual-assignment" aria-labelledby="manual-assignment-title" style={{ scrollMarginTop: "1rem" }}>
                <h4 id="manual-assignment-title">Manual responder assignment</h4>
                <p>Select an active, available responder. Review their details before confirming.</p>
                {respondersLoading && <p role="status">Loading responders...</p>}
                {respondersError && (
                  <div role="alert">
                    <p>{respondersError}</p>
                    <button type="button" disabled={respondersLoading} onClick={() => void loadResponders()}>Retry responders</button>
                  </div>
                )}
                {!respondersLoading && !respondersError && eligibleResponders.length === 0 && (
                  <p className="assignment-empty">No active, available responders can be assigned right now.</p>
                )}
                {!respondersLoading && !respondersError && eligibleResponders.length > 0 && (
                  <>
                    <label htmlFor="responder-assignment-select">Choose responder</label>
                    <select
                      id="responder-assignment-select"
                      value={selectedResponderId}
                      disabled={assignmentSubmitting || autoAssignSubmitting}
                      onChange={(event) => {
                        setSelectedResponderId(event.target.value);
                        setAssignmentError(null);
                      }}
                    >
                      <option value="">Select an available responder</option>
                      {responders.map((responder) => {
                        const eligible = responder.isActive && responder.availability === "available";
                        const availability = responder.availability || "unknown";
                        const activeState = responder.isActive ? "Active" : "Inactive";
                        return (
                          <option key={responder._id} value={responder._id} disabled={!eligible}>
                            {responder.fullName} — {responder.email} — {activeState}, {availability}
                          </option>
                        );
                      })}
                    </select>
                    {selectedResponder && (
                        <div className="assignment-review" aria-live="polite">
                          <strong>Review assignment</strong>
                          <span>{selectedResponder.fullName}</span>
                          <span>{selectedResponder.email}</span>
                          <span>Availability: {selectedResponder.availability}</span>
                          <span>Account: {selectedResponder.isActive ? "Active" : "Inactive"}</span>
                        </div>
                    )}
                    <button
                      type="button"
                      disabled={!selectedResponderId || assignmentSubmitting || autoAssignSubmitting}
                      onClick={() => void handleAssign()}
                    >
                      {assignmentSubmitting ? "Assigning..." : "Confirm assignment"}
                    </button>
                  </>
                )}
                {assignmentError && <p className="assignment-error" role="alert">{assignmentError}</p>}
                {assignmentSuccess && <p className="assignment-success" role="status">{assignmentSuccess}</p>}
              </section>
            )}
            {user?.role === "admin" && emergencyDetails?._id === selectedEmergency._id && !isEmergencyAssignable(emergencyDetails) && (
              <p className="assignment-empty">Manual assignment is unavailable after an emergency has started or closed.</p>
            )}

            <section className="emergency-timeline" aria-labelledby="emergency-timeline-title">
              <div className="timeline-heading">
                <h4 id="emergency-timeline-title">Timeline</h4>
                {!lifecycleAccessReleased && <button type="button" disabled={timelineLoading} onClick={() => void refreshTimeline()}>Refresh timeline</button>}
              </div>
              {lifecycleAccessReleased && <p role="status">Timeline access ended when this emergency was returned to the pending queue.</p>}
              {!lifecycleAccessReleased && timelineLoading && <p role="status">Loading timeline...</p>}
              {!lifecycleAccessReleased && timelineError && <div role="alert"><p>{timelineError}</p><button type="button" onClick={() => selectedEmergency && void loadTimeline(selectedEmergency._id)}>Retry timeline</button></div>}
              {!lifecycleAccessReleased && !timelineLoading && !timelineError && timelineEmergencyId === selectedEmergency._id && timeline.length === 0 && <p>No timeline events recorded.</p>}
              {!lifecycleAccessReleased && !timelineLoading && !timelineError && timelineEmergencyId === selectedEmergency._id && timeline.length > 0 && (
                <ol className="timeline-list">
                  {[...timeline].sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()).map((entry) => (
                    <li key={entry._id}>
                      <div className="timeline-event-heading"><strong>{formatEvent(entry.event)}</strong><time dateTime={entry.createdAt}>{formatDate(entry.createdAt)}</time></div>
                      <p>{entry.message}</p>
                      <small>Actor: {typeof entry.createdBy === "object" && entry.createdBy ? entry.createdBy.fullName || entry.createdBy.email : typeof entry.createdBy === "string" ? entry.createdBy : "Not recorded"}</small>
                    </li>
                  ))}
                </ol>
              )}
            </section>
          </div>
        </div>
      )}
    </div>
  );
}

export default Emergencies;
