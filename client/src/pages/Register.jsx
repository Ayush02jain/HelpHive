import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "../context/AuthContext.jsx";
import { fetchCommunities } from "../api/auth.js";
import { ErrorBanner, LoadingSpinner } from "../components/Feedback.jsx";

export function Register() {
  const { user, isLoading, register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [communityId, setCommunityId] = useState("campus-demo");
  const [error, setError] = useState("");
  const [isPending, setIsPending] = useState(false);

  const communitiesQuery = useQuery({
    queryKey: ["communities"],
    queryFn: ({ signal }) => fetchCommunities(signal),
  });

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
    if (password.length < 10) {
      setError("Password must be at least 10 characters.");
      return;
    }
    setIsPending(true);
    try {
      await register({
        name: name.trim(),
        email: email.trim(),
        password,
        communityId,
      });
      navigate("/board", { replace: true });
    } catch (err) {
      setError(err.message || "Registration failed");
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
          <h1 className="text-2xl font-bold text-hive-text">Join HelpHive</h1>
          <p className="text-sm text-hive-muted">
            Choose your community to see and post local favors.
          </p>
        </div>

        <ErrorBanner message={error} />

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-hive-text">
              Full name
            </label>
            <input
              id="name"
              type="text"
              required
              minLength={2}
              maxLength={60}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full px-3 py-2 rounded-lg border border-hive-border bg-white text-sm"
            />
          </div>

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
              minLength={10}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full px-3 py-2 rounded-lg border border-hive-border bg-white text-sm"
            />
            <p className="mt-1 text-xs text-hive-muted">Minimum 10 characters.</p>
          </div>

          <div>
            <label htmlFor="communityId" className="block text-sm font-medium text-hive-text">
              Community
            </label>
            <select
              id="communityId"
              value={communityId}
              onChange={(e) => setCommunityId(e.target.value)}
              className="mt-1 w-full px-3 py-2 rounded-lg border border-hive-border bg-white text-sm"
            >
              {(communitiesQuery.data || [
                { id: "campus-demo", name: "Demo Campus" },
                { id: "residency-demo", name: "Demo Residency" },
              ]).map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <p className="text-xs text-hive-muted bg-hive-bg border border-hive-border rounded-lg p-3">
            Community guidelines: HelpHive is for small everyday favors only. Do not post emergency
            requests, illegal items, medical exchanges, or private home/room numbers.
          </p>

          <button
            type="submit"
            disabled={isPending}
            className="w-full py-2.5 rounded-lg bg-hive-primary hover:bg-hive-primary-hover text-white text-sm font-semibold disabled:opacity-50"
          >
            {isPending ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p className="text-center text-sm text-hive-muted">
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-hive-primary hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
