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
    <div className="min-h-screen flex items-center justify-center bg-hive-bg px-4 py-10">
      <div className="max-w-[400px] w-full bg-hive-surface border border-hive-border rounded-[20px] p-8 space-y-5">
        <div className="space-y-1">
          <div className="text-2xl font-semibold text-hive-text flex items-center gap-2">
            <span aria-hidden="true">☕</span>
            <span>Join your block</span>
          </div>
          <p className="text-sm text-hive-muted">
            Pick your community to borrow, lend, and help nearby.
          </p>
        </div>

        <ErrorBanner message={error} />

        <form onSubmit={handleSubmit} className="space-y-3.5">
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
              placeholder="Ayush Jain"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full px-3.5 py-2.5 rounded-[10px] border-2 border-[#cfd8d2] bg-white text-sm"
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
              placeholder="you@campus.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full px-3.5 py-2.5 rounded-[10px] border-2 border-[#cfd8d2] bg-white text-sm"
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
              placeholder="At least 10 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full px-3.5 py-2.5 rounded-[10px] border-2 border-[#cfd8d2] bg-white text-sm"
            />
          </div>

          <div>
            <label htmlFor="communityId" className="block text-sm font-medium text-hive-text">
              Community
            </label>
            <select
              id="communityId"
              value={communityId}
              onChange={(e) => setCommunityId(e.target.value)}
              className="mt-1 w-full px-3.5 py-2.5 rounded-[10px] border-2 border-[#cfd8d2] bg-white text-sm"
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

          <p className="text-xs text-hive-muted bg-hive-tag/60 border border-[#e9c98f] rounded-xl p-3">
            Community rule: HelpHive is for small everyday favors only — no spam, emergency
            requests, medical exchanges, or private room numbers.
          </p>

          <button
            type="submit"
            disabled={isPending}
            className="w-full h-[50px] rounded-xl bg-hive-primary hover:bg-hive-primary-hover text-white text-base font-bold transition-transform hover:-translate-y-0.5 hover:-rotate-1 disabled:opacity-50"
          >
            {isPending ? "Creating account..." : "Pour my cup"}
          </button>
        </form>

        <p className="text-center text-sm text-hive-muted">
          Already have an account?{" "}
          <Link to="/login" className="font-bold text-[#17694a] underline">
            Knock on the door
          </Link>
        </p>
      </div>
    </div>
  );
}
