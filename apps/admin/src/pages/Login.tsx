import { useState } from "react";
import type { FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { login } from "../api/auth";
import { getApiErrorMessage } from "../api/error";
import { useAuthStore } from "../store/auth.store";

function Login() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);
  const user = useAuthStore((state) => state.user);
  const token = useAuthStore((state) => state.token);
  const isAuthLoading = useAuthStore((state) => state.isLoading);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (token && isAuthLoading) return <div role="status">Checking your session...</div>;
  if (token && user) {
    return <Navigate to={user.role === "responder" ? "/responder" : user.role === "citizen" ? "/citizen" : "/"} replace />;
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();

    setLoading(true);
    setError("");

    try {
      const response = await login({
        email,
        password,
      });

      setAuth(
        response.data.token,
        response.data.user
      );

      const authenticatedUser = response.data.user;
      if (authenticatedUser.role === "responder") {
        navigate("/responder", { replace: true });
      } else if (authenticatedUser.role === "admin") {
        navigate("/", { replace: true });
      } else navigate("/citizen", { replace: true });
    } catch (error) {
      setError(getApiErrorMessage(error, "Unable to sign in. Please try again."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1>RapidResQ</h1>

      <h2>Sign in to RapidResQ</h2>

      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="login-email">Email</label>

          <input
            id="login-email"
            type="email"
            value={email}
            onChange={(event) =>
              setEmail(event.target.value)
            }
            required
          />
        </div>

        <div>
          <label htmlFor="login-password">Password</label>

          <input
            id="login-password"
            type="password"
            value={password}
            onChange={(event) =>
              setPassword(event.target.value)
            }
            required
          />
        </div>

        {error && <p>{error}</p>}

        <button
          type="submit"
          disabled={loading}
        >
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>
      <p>Need a citizen account? <Link to="/register">Create one</Link></p>
    </div>
  );
}

export default Login;
