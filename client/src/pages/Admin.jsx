import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { adminCancelErrand, fetchAdminErrands } from "../api/errands.js";
import { CATEGORY_LABELS } from "../lib/constants.js";
import {
  BoardSkeleton,
  EmptyState,
  ErrorBanner,
  Toast,
} from "../components/Feedback.jsx";

export function Admin() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [selectedErrand, setSelectedErrand] = useState(null);
  const [reason, setReason] = useState("");
  const [toast, setToast] = useState(null);

  const adminQuery = useQuery({
    queryKey: ["admin", page],
    queryFn: ({ signal }) => fetchAdminErrands({ page, limit: 12 }, signal),
  });

  const cancelMut = useMutation({
    mutationFn: ({ id, modReason }) => adminCancelErrand(id, modReason),
    onSuccess: () => {
      setSelectedErrand(null);
      setReason("");
      queryClient.invalidateQueries({ queryKey: ["admin"] });
      queryClient.invalidateQueries({ queryKey: ["board"] });
      setToast({ message: "Open request cancelled by admin.", type: "success" });
      setTimeout(() => setToast(null), 4000);
    },
    onError: (err) => {
      setToast({ message: err.message || "Moderation failed", type: "error" });
      setTimeout(() => setToast(null), 4000);
    },
  });

  const items = adminQuery.data?.data || [];
  const meta = adminQuery.data?.meta || { page: 1, totalPages: 0 };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-hive-text">Admin moderation</h1>
        <p className="text-sm text-hive-muted">
          Review and remove inappropriate open requests in your community.
        </p>
      </div>

      {adminQuery.isError && (
        <ErrorBanner
          message={adminQuery.error?.message || "Failed to load admin list"}
          onRetry={() => adminQuery.refetch()}
        />
      )}

      {adminQuery.isLoading ? (
        <BoardSkeleton />
      ) : items.length === 0 ? (
        <EmptyState
          title="No open requests"
          description="There are currently no open requests in your community."
        />
      ) : (
        <div className="space-y-3">
          {items.map((errand) => (
            <div
              key={errand.id}
              className="bg-hive-surface border border-hive-border rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs text-hive-muted">
                  <span className="font-semibold text-hive-primary">
                    {CATEGORY_LABELS[errand.category] || errand.category}
                  </span>
                  <span>·</span>
                  <span>By {errand.requester?.name}</span>
                  <span>·</span>
                  <span>{errand.areaLabel}</span>
                </div>
                <h3 className="font-semibold text-hive-text">{errand.title}</h3>
                <p className="text-sm text-hive-muted line-clamp-2">
                  {errand.description}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedErrand(errand);
                  setReason("");
                }}
                className="px-3.5 py-2 rounded-lg border border-red-200 bg-red-50 text-sm font-medium text-hive-danger hover:bg-red-100 shrink-0"
              >
                Cancel post
              </button>
            </div>
          ))}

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
        </div>
      )}

      {selectedErrand && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-hive-surface border border-hive-border rounded-xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <h2 className="text-lg font-semibold text-hive-text">
              Cancel "{selectedErrand.title}"?
            </h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                cancelMut.mutate({
                  id: selectedErrand.id,
                  modReason: reason.trim(),
                });
              }}
              className="space-y-4"
            >
              <div>
                <label htmlFor="mod-reason" className="block text-sm font-medium text-hive-text">
                  Moderation reason <span className="text-hive-danger">*</span>
                </label>
                <input
                  id="mod-reason"
                  type="text"
                  required
                  minLength={3}
                  maxLength={200}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="e.g. Listing violates community guidelines"
                  className="mt-1.5 w-full px-3 py-2 rounded-lg border border-hive-border bg-white text-sm"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedErrand(null)}
                  className="px-4 py-2 rounded-lg border border-hive-border text-sm font-medium"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={cancelMut.isPending}
                  className="px-4 py-2 rounded-lg bg-hive-danger text-white text-sm font-semibold hover:bg-red-800 disabled:opacity-50"
                >
                  {cancelMut.isPending ? "Cancelling..." : "Confirm cancel"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
