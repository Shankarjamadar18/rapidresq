import { useCallback, useEffect, useState } from "react";
import {
  approveResponderApplication,
  getResponderApplications,
  rejectResponderApplication,
} from "../api/responder";
import { getApiErrorMessage } from "../api/error";
import type { ResponderApplicationRecord } from "../types/responder.types";
import "./responder-applications.css";

function ResponderApplications() {
  const [applications, setApplications] = useState<ResponderApplicationRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [reviewingId, setReviewingId] = useState<string | null>(null);
  const [reasons, setReasons] = useState<Record<string, string>>({});

  const refresh = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await getResponderApplications();
      setApplications(response.data);
    } catch (cause) {
      setError(getApiErrorMessage(cause, "Unable to load responder applications."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  const approve = async (application: ResponderApplicationRecord) => {
    setReviewingId(application._id);
    setError("");
    setNotice("");
    try {
      await approveResponderApplication(application._id);
      setNotice(`${application.fullName} was approved as a responder.`);
      await refresh();
    } catch (cause) {
      setError(getApiErrorMessage(cause, "Unable to approve this application."));
    } finally {
      setReviewingId(null);
    }
  };

  const reject = async (application: ResponderApplicationRecord) => {
    const reason = reasons[application._id]?.trim() ?? "";
    if (reason.length < 5) {
      setError("Enter a rejection note of at least 5 characters.");
      return;
    }
    setReviewingId(application._id);
    setError("");
    setNotice("");
    try {
      await rejectResponderApplication(application._id, reason);
      setNotice(`${application.fullName}'s application was rejected.`);
      await refresh();
    } catch (cause) {
      setError(getApiErrorMessage(cause, "Unable to reject this application."));
    } finally {
      setReviewingId(null);
    }
  };

  return <section className="dashboard-page responder-applications-page">
    <div className="dashboard-heading responder-applications-heading">
      <div><h2>Responder Applications</h2><p>Review qualifications before granting responder access.</p></div>
      <button type="button" onClick={() => void refresh()} disabled={loading}>Refresh</button>
    </div>
    {notice && <p className="responder-review-notice" role="status">{notice}</p>}
    {error && <p className="responder-review-error" role="alert">{error}</p>}
    {loading && <div className="dashboard-message" role="status">Loading applications…</div>}
    {!loading && !error && applications.length === 0 && <div className="dashboard-message">There are no pending responder applications.</div>}
    {!loading && applications.length > 0 && <div className="responder-application-list">
      {applications.map((application) => <article className="responder-application-card" key={application._id}>
        <div className="responder-application-title"><div><h3>{application.fullName}</h3><span>{application.email} · {application.phone}</span></div><time dateTime={application.responderApplication.submittedAt}>Submitted {new Date(application.responderApplication.submittedAt).toLocaleString()}</time></div>
        <dl className="responder-application-details">
          <div><dt>Organization</dt><dd>{application.responderApplication.organization}</dd></div>
          <div><dt>Experience</dt><dd>{application.responderApplication.experienceYears} years</dd></div>
          <div><dt>Service area</dt><dd>{application.responderApplication.serviceArea}</dd></div>
          <div><dt>Qualifications</dt><dd>{application.responderApplication.qualifications}</dd></div>
          <div className="responder-application-motivation"><dt>Application statement</dt><dd>{application.responderApplication.motivation}</dd></div>
        </dl>
        <label className="responder-rejection-label" htmlFor={`reject-reason-${application._id}`}>Rejection note
          <textarea id={`reject-reason-${application._id}`} value={reasons[application._id] ?? ""} minLength={5} maxLength={500} onChange={(event) => setReasons((current) => ({ ...current, [application._id]: event.target.value }))} />
        </label>
        <div className="responder-review-actions">
          <button type="button" onClick={() => void approve(application)} disabled={reviewingId !== null}>{reviewingId === application._id ? "Saving…" : "Approve responder"}</button>
          <button className="responder-reject-button" type="button" onClick={() => void reject(application)} disabled={reviewingId !== null || (reasons[application._id]?.trim().length ?? 0) < 5}>{reviewingId === application._id ? "Saving…" : "Reject application"}</button>
        </div>
      </article>)}
    </div>}
  </section>;
}
export default ResponderApplications;
