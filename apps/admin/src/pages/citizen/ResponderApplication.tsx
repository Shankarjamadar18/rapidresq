import { useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router-dom";
import { submitResponderApplication } from "../../api/responder";
import { getApiErrorMessage } from "../../api/error";
import { useAuthStore } from "../../store/auth.store";

function ResponderApplication() {
  const user = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);
  const status = user?.responderApplicationStatus;
  const [organization, setOrganization] = useState("");
  const [experienceYears, setExperienceYears] = useState("");
  const [qualifications, setQualifications] = useState("");
  const [serviceArea, setServiceArea] = useState("");
  const [motivation, setMotivation] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(status === "pending");

  if (!user) return <p role="status">Loading your account…</p>;

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!user) return;
    setSubmitting(true);
    setError("");
    try {
      await submitResponderApplication({
        organization,
        experienceYears: Number(experienceYears),
        qualifications,
        serviceArea,
        motivation,
      });
      setUser({ ...user, responderApplicationStatus: "pending" });
      setSubmitted(true);
    } catch (cause) {
      setError(getApiErrorMessage(cause, "Unable to submit your application. Please try again."));
    } finally {
      setSubmitting(false);
    }
  };

  if (status === "pending" || submitted) {
    return <section className="citizen-page">
      <h1>Responder application submitted</h1>
      <p className="citizen-message" role="status">Your application is pending Admin review. You can continue using your citizen account while it is reviewed.</p>
      <Link to="/citizen">Return to your dashboard</Link>
    </section>;
  }

  if (status === "rejected") {
    return <section className="citizen-page">
      <h1>Responder application decision</h1>
      <p className="citizen-error" role="status">Your application was not approved.</p>
      {user.responderApplicationRejectionReason && <p>Admin note: {user.responderApplicationRejectionReason}</p>}
      <p>You can continue using your citizen account.</p>
      <Link to="/citizen">Return to your dashboard</Link>
    </section>;
  }

  return <section className="citizen-page">
    <h1>Apply to become a responder</h1>
    <p>Your citizen profile will be reviewed by an Admin. Your account will only receive responder access after approval.</p>
    <div className="citizen-panel"><strong>{user.fullName}</strong><p>{user.email} · {user.phone}</p></div>
    <form className="citizen-form" onSubmit={(event) => void submit(event)}>
      <label htmlFor="responder-organization">Organization or employer<input id="responder-organization" value={organization} onChange={(event) => setOrganization(event.target.value)} minLength={2} maxLength={120} required /></label>
      <label htmlFor="responder-experience">Relevant experience (years)<input id="responder-experience" type="number" min="0" max="60" step="1" value={experienceYears} onChange={(event) => setExperienceYears(event.target.value)} required /></label>
      <label htmlFor="responder-qualifications">Qualifications and certifications<textarea id="responder-qualifications" value={qualifications} onChange={(event) => setQualifications(event.target.value)} minLength={3} maxLength={500} required /></label>
      <label htmlFor="responder-service-area">Preferred service area<input id="responder-service-area" value={serviceArea} onChange={(event) => setServiceArea(event.target.value)} minLength={2} maxLength={200} required /></label>
      <label htmlFor="responder-motivation">Relevant experience and why you want to respond<textarea id="responder-motivation" value={motivation} onChange={(event) => setMotivation(event.target.value)} minLength={20} maxLength={1500} required /></label>
      {error && <p className="citizen-error" role="alert">{error}</p>}
      <button className="citizen-button" disabled={submitting}>{submitting ? "Submitting application…" : "Submit for review"}</button>
    </form>
  </section>;
}
export default ResponderApplication;
