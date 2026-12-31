import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { ErrorBanner, LoadingSpinner } from "../components/Feedback.jsx";
import "./Login.css";

export function Login() {
  const { user, isLoading, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isPending, setIsPending] = useState(false);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#ffe3ec] text-[#14291f]">
        <LoadingSpinner />
      </div>
    );
  }

  if (user) {
    return <Navigate to="/board" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsPending(true);
    try {
      await login({ email: email.trim(), password });
      navigate("/board", { replace: true });
    } catch (err) {
      setError(err.message || "Sign in failed");
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className="hh-login-page">
      <div className="hh-cup-area">
        <div className="hh-cup" role="img" aria-label="A cup that fills with sugar as you type">
          <div className="hh-inside">
            <div className="hh-sugar" />
          </div>
          <div className="hh-handle" />
        </div>
        <p>Fill the cup to get in</p>
      </div>

      <main className="hh-login-card">
        <h1>Got sugar?</h1>
        <p className="hh-subtitle">Borrow a cup. Return a smile.</p>

        {error && (
          <div className="mb-3">
            <ErrorBanner message={error} />
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <label htmlFor="email">Email</label>
          <input
            id="email"
            name="email"
            type="email"
            placeholder="you@campus.edu"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <label htmlFor="password">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            placeholder="Your secret"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button type="submit" disabled={isPending}>
            {isPending ? "Knocking..." : "Knock on the hive"}
          </button>
        </form>

        <p className="hh-join">
          New here? <Link to="/register">Join your block</Link>
        </p>
      </main>
    </div>
  );
}
