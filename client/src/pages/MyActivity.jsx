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
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[28px] sm:text-[34px] font-semibold text-hive-text leading-tight">
            My Activity
          </h1>
          <p className="text-[15px] font-normal text-hive-muted mt-1">
            Track favors you asked for and cups of sugar you’re helping with.
          </p>
        </div>
        <Link
          to="/errands/new"
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-[12px] bg-[#c2336b] hover:bg-[#a32657] border border-[#c2336b] text-white text-[16px] font-medium hover:-translate-y-[3px] hover:-rotate-1 transition-transform"
        >
          + Post request
        </Link>
      </div>

      <div className="flex flex-wrap gap-3 pb-2">
        <button
          type="button"
          onClick={() => {
            setView("posted");
            setPage(1);
          }}
          className={`px-4 py-2.5 rounded-xl text-[15px] font-medium transition-transform hover:-translate-y-0.5 hover:-rotate-1 ${
            view === "posted"
              ? "bg-hive-primary text-white border border-hive-primary"
              : "bg-white border border-hive-input-border text-hive-text"
          }`}
        >
          📝 Posted by me
        </button>
        <button
          type="button"
          onClick={() => {
            setView("accepted");
            setPage(1);
          }}
          className={`px-4 py-2.5 rounded-xl text-[15px] font-medium transition-transform hover:-translate-y-0.5 hover:-rotate-1 ${
            view === "accepted"
              ? "bg-hive-primary text-white border border-hive-primary"
              : "bg-white border border-hive-input-border text-hive-text"
          }`}
        >
          ☕ Helping with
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
              : "You aren't helping with any requests yet"
          }
          description={
            view === "posted"
              ? "Need a small favor? Post a request to your community board."
              : "Browse the community board to find an open favor nearby."
          }
          action={
            <Link
              to={view === "posted" ? "/errands/new" : "/board"}
              className="inline-flex items-center px-4 py-2.5 rounded-xl bg-hive-primary text-white text-[15px] font-medium hover:bg-hive-primary-hover"
            >
              {view === "posted" ? "+ Post request" : "Browse board"}
            </Link>
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {items.map((errand) => (
              <ErrandCard key={errand.id} errand={errand} showHelper />
            ))}
          </div>

          {meta.totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-4">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-4 py-2 rounded-xl border border-hive-input-border bg-white text-[15px] font-medium disabled:opacity-40"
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
                className="px-4 py-2 rounded-xl border border-hive-input-border bg-white text-[15px] font-medium disabled:opacity-40"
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
