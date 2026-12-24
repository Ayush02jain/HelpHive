import { useEffect, useRef } from "react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";

export function LoadingSpinner({ label = "Loading..." }) {
  return (
    <div className="flex items-center justify-center py-12 text-hive-muted text-sm gap-2">
      <div
        className="w-5 h-5 border-2 border-hive-border border-t-hive-primary rounded-full animate-spin"
        aria-hidden="true"
      />
      <span>{label}</span>
    </div>
  );
}

export function BoardSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" aria-label="Loading requests">
      {[1, 2, 3, 4, 5, 6].map((i) => (
        <div
          key={i}
          className="bg-hive-surface border border-hive-border rounded-xl p-5 space-y-3 animate-pulse"
        >
          <div className="flex justify-between">
            <div className="h-5 w-20 bg-hive-border/70 rounded" />
            <div className="h-5 w-16 bg-hive-border/70 rounded-full" />
          </div>
          <div className="h-5 w-3/4 bg-hive-border/70 rounded" />
          <div className="h-4 w-full bg-hive-border/50 rounded" />
          <div className="h-4 w-2/3 bg-hive-border/50 rounded" />
        </div>
      ))}
    </div>
  );
}

export function ErrorBanner({ message, onRetry }) {
  if (!message) return null;
  return (
    <div
      role="alert"
      className="bg-red-50 border border-red-200 text-hive-danger rounded-xl p-4 flex items-start justify-between gap-3 text-sm"
    >
      <div className="flex items-start gap-2.5">
        <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
        <span>{message}</span>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="px-3 py-1 rounded-lg border border-red-300 bg-white text-hive-danger font-medium hover:bg-red-50 shrink-0"
        >
          Retry
        </button>
      )}
    </div>
  );
}

export function EmptyState({ title, description, action }) {
  return (
    <div className="bg-hive-surface border border-hive-border rounded-xl p-8 text-center space-y-3">
      <Info className="w-8 h-8 text-hive-primary mx-auto" aria-hidden="true" />
      <h3 className="text-base font-semibold text-hive-text">{title}</h3>
      {description && (
        <p className="text-sm text-hive-muted max-w-md mx-auto">{description}</p>
      )}
      {action && <div className="pt-2">{action}</div>}
    </div>
  );
}

export function Toast({ toast, onDismiss }) {
  if (!toast) return null;
  const isError = toast.type === "error";
  return (
    <div
      role="status"
      className={`fixed bottom-4 right-4 z-50 max-w-sm rounded-xl border px-4 py-3 shadow-lg flex items-start gap-3 text-sm ${
        isError
          ? "bg-red-50 border-red-200 text-hive-danger"
          : "bg-hive-surface border-hive-primary/30 text-hive-text"
      }`}
    >
      {isError ? (
        <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
      ) : (
        <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-hive-primary" aria-hidden="true" />
      )}
      <span className="flex-1">{toast.message}</span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="text-hive-muted hover:text-hive-text"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  danger = false,
  isPending = false,
  onConfirm,
  onCancel,
}) {
  const cancelBtnRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    cancelBtnRef.current?.focus();
    const onKey = (e) => {
      if (e.key === "Escape" && !isPending) onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, isPending, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <div className="bg-hive-surface border border-hive-border rounded-xl max-w-md w-full p-6 space-y-4 shadow-xl">
        <h2 id="confirm-dialog-title" className="text-lg font-semibold text-hive-text">
          {title}
        </h2>
        <p className="text-sm text-hive-muted">{description}</p>
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            ref={cancelBtnRef}
            type="button"
            disabled={isPending}
            onClick={onCancel}
            className="px-4 py-2 rounded-lg border border-hive-border text-sm font-medium text-hive-text hover:bg-hive-bg disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isPending}
            onClick={onConfirm}
            className={`px-4 py-2 rounded-lg text-sm font-semibold text-white disabled:opacity-50 ${
              danger
                ? "bg-hive-danger hover:bg-red-800"
                : "bg-hive-primary hover:bg-hive-primary-hover"
            }`}
          >
            {isPending ? "Working..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
