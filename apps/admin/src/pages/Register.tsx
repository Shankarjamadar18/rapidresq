import { useState } from "react";
import type { FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { registerCitizen } from "../api/auth";
import { getApiErrorMessage } from "../api/error";
import { useAuthStore } from "../store/auth.store";
import "../components/citizen/citizen.css";

function Register() {
  const setAuth = useAuthStore((state) => state.setAuth);
  const user = useAuthStore((state) => state.user);
  const token = useAuthStore((state) => state.token);
  const isLoading = useAuthStore((state) => state.isLoading);
  const navigate = useNavigate();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  if (token && isLoading) return <div role="status">Checking your session…</div>;
  if (token && user) return <Navigate to={user.role === "admin" ? "/" : user.role === "responder" ? "/responder" : "/citizen"} replace />;
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setLoading(true); setError("");
    try {
      const response = await registerCitizen({ fullName, email, phone, password });
      setAuth(response.data.token, response.data.user);
      navigate("/citizen", { replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to create your account. Please try again."));
    } finally { setLoading(false); }
  };
  return <main className="citizen-main"><section className="citizen-page"><h1>Create a citizen account</h1><p>Register to report emergencies. You can apply to become a responder from your dashboard; responder access requires Admin approval.</p>
    <form className="citizen-form" onSubmit={submit}>
      <label htmlFor="register-name">Full name<input id="register-name" value={fullName} onChange={(event) => setFullName(event.target.value)} minLength={3} required autoComplete="name" /></label>
      <label htmlFor="register-email">Email<input id="register-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required autoComplete="email" /></label>
      <label htmlFor="register-phone">Phone<input id="register-phone" type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} minLength={10} maxLength={15} required autoComplete="tel" /></label>
      <label htmlFor="register-password">Password<input id="register-password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} minLength={6} required autoComplete="new-password" /></label>
      {error && <p className="citizen-error" role="alert">{error}</p>}
      <button className="citizen-button" disabled={loading}>{loading ? "Creating account…" : "Create account"}</button>
    </form><p>Already registered? <Link to="/login">Sign in</Link></p></section></main>;
}
export default Register;
