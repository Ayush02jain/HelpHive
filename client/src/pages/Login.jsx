import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { ErrorBanner, LoadingSpinner } from "../components/Feedback.jsx";

export function Login() {
  const { user, isLoading, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isPending, setIsPending] = useState(false);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-hive-bg">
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
    <div className="min-h-screen flex items-center justify-center bg-hive-bg px-4 py-12">
      <div className="max-w-md w-full bg-hive-surface border border-hive-border rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
        <div className="text-center space-y-1.5">
          <div className="w-10 h-10 rounded-xl bg-hive-primary text-white flex items-center justify-center text-lg font-bold mx-auto">
            H
          </div>
          <h1 className="text-2xl font-bold text-hive-text">Sign in to HelpHive</h1>
          <p className="text-sm text-hive-muted">Small favors, stronger communities.</p>
        </div>

        <ErrorBanner message={error} />

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-hive-text">
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full px-3 py-2 rounded-lg border border-hive-border bg-white text-sm"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-hive-text">
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full px-3 py-2 rounded-lg border border-hive-border bg-white text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="w-full py-2.5 rounded-lg bg-hive-primary hover:bg-hive-primary-hover text-white text-sm font-semibold disabled:opacity-50"
          >
            {isPending ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <p className="text-center text-sm text-hive-muted">
          New to your community board?{" "}
          <Link to="/register" className="font-semibold text-hive-primary hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
