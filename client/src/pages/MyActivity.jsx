import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { fetchMyErrands } from "../api/errands.js";
import { ErrandCard } from "../components/ErrandCard.jsx";
import { BoardSkeleton, EmptyState, ErrorBanner } from "../components/Feedback.jsx";

export function MyActivity() {
  const [view, setView] = useState("posted");
  const [page, setPage] = useState(1);

  const activityQuery = useQuery({
    queryKey: ["activity", view, page],
    queryFn: ({ signal }) => fetchMyErrands({ view, page, limit: 12 }, signal),
  });

  const items = activityQuery.data?.data || [];
  const meta = activityQuery.data?.meta || { page: 1, totalPages: 0 };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-hive-text">My Activity</h1>
        <p className="text-sm text-hive-muted">
          Track requests you posted and favors you volunteered to help with.
        </p>
      </div>

      <div className="flex gap-2 border-b border-hive-border pb-3">
        <button
          type="button"
          onClick={() => {
            setView("posted");
            setPage(1);
          }}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            view === "posted"
              ? "bg-hive-primary text-white"
              : "bg-white border border-hive-border text-hive-text hover:bg-hive-bg"
          }`}
        >
          Posted by me
        </button>
        <button
          type="button"
          onClick={() => {
            setView("accepted");
            setPage(1);
          }}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            view === "accepted"
              ? "bg-hive-primary text-white"
              : "bg-white border border-hive-border text-hive-text hover:bg-hive-bg"
          }`}
        >
          Helping with
        </button>
      </div>

      {activityQuery.isError && (
        <ErrorBanner
          message={activityQuery.error?.message || "Failed to load activity"}
          onRetry={() => activityQuery.refetch()}
        />
      )}

      {activityQuery.isLoading ? (
        <BoardSkeleton />
      ) : items.length === 0 ? (
        <EmptyState
          title={
            view === "posted"
              ? "You haven't posted any requests yet"
              : "You haven't volunteered for any requests yet"
          }
          description={
            view === "posted"
              ? "Need a small favor? Post a request to your community board."
              : "Browse the community board to find an open favor nearby."
          }
          action={
            <Link
              to={view === "posted" ? "/errands/new" : "/board"}
              className="inline-flex items-center px-4 py-2 rounded-lg bg-hive-primary text-white text-sm font-semibold hover:bg-hive-primary-hover"
            >
              {view === "posted" ? "Post a request" : "Browse board"}
            </Link>
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {items.map((errand) => (
              <ErrandCard key={errand.id} errand={errand} showHelper />
            ))}
          </div>

          {meta.totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1.5 rounded-lg border border-hive-border bg-white text-sm font-medium disabled:opacity-40"
              >
                Previous
              </button>
              <span className="text-sm text-hive-muted">
                Page {meta.page} of {meta.totalPages}
              </span>
              <button
                type="button"
                disabled={page >= meta.totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="px-3 py-1.5 rounded-lg border border-hive-border bg-white text-sm font-medium disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
