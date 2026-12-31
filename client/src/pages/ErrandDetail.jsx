import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, MapPin, Star, User } from "lucide-react";
import {
  acceptErrand,
  cancelErrand,
  confirmErrand,
  createReview,
  fetchErrandDetail,
  markDoneErrand,
  releaseErrand,
  updateCoordination,
} from "../api/errands.js";
import { useAuth } from "../context/AuthContext.jsx";
import { CATEGORY_LABELS } from "../lib/constants.js";
import { StatusBadge } from "../components/StatusBadge.jsx";
import {
  ConfirmDialog,
  ErrorBanner,
  LoadingSpinner,
  Toast,
} from "../components/Feedback.jsx";

const RATING_LABELS = [
  { value: 1, label: "1 - Poor" },
  { value: 2, label: "2 - Fair" },
  { value: 3, label: "3 - Good" },
  { value: 4, label: "4 - Very good" },
  { value: 5, label: "5 - Excellent" },
];

export function ErrandDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const [toast, setToast] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null); // "cancel" | "release" | "confirm" | null
  const [noteInput, setNoteInput] = useState("");
  const [noteInitialized, setNoteInitialized] = useState(false);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  const detailQuery = useQuery({
    queryKey: ["errand", id],
    queryFn: ({ signal }) => fetchErrandDetail(id, signal),
  });

  const errand = detailQuery.data;
  const isRequester = errand?.requester?.id === user?.id;
  const isHelper = Boolean(errand?.helper && errand.helper.id === user?.id);

  useEffect(() => {
    if (errand?.coordination && !noteInitialized) {
      setNoteInput(
        isRequester
          ? errand.coordination.requesterNote || ""
          : errand.coordination.helperNote || ""
      );
      setNoteInitialized(true);
    }
  }, [errand, isRequester, noteInitialized]);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 5000);
  };

  const handleMutationError = (err) => {
    if (err?.status === 409) {
      queryClient.invalidateQueries({ queryKey: ["errand", id] });
      queryClient.invalidateQueries({ queryKey: ["board"] });
      queryClient.invalidateQueries({ queryKey: ["activity"] });
      showToast(err.message || "Request changed. Refreshed latest state.", "error");
    } else {
      showToast(err.message || "Action failed", "error");
    }
  };

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: ["errand", id] });
    queryClient.invalidateQueries({ queryKey: ["board"] });
    queryClient.invalidateQueries({ queryKey: ["activity"] });
  };

  const acceptMut = useMutation({
    mutationFn: () => acceptErrand(id),
    onSuccess: (updated) => {
      queryClient.setQueryData(["errand", id], updated);
      invalidateAll();
      showToast("You have claimed this request.");
    },
    onError: handleMutationError,
  });

  const releaseMut = useMutation({
    mutationFn: () => releaseErrand(id),
    onSuccess: () => {
      setConfirmAction(null);
      setNoteInitialized(false);
      invalidateAll();
      showToast("Request released back to the community board.");
      navigate("/board");
    },
    onError: (err) => {
      setConfirmAction(null);
      handleMutationError(err);
    },
  });

  const markDoneMut = useMutation({
    mutationFn: () => markDoneErrand(id),
    onSuccess: (updated) => {
      queryClient.setQueryData(["errand", id], updated);
      invalidateAll();
      showToast("Marked as done. Waiting for requester confirmation.");
    },
    onError: handleMutationError,
  });

  const confirmMut = useMutation({
    mutationFn: () => confirmErrand(id),
    onSuccess: (updated) => {
      setConfirmAction(null);
      queryClient.setQueryData(["errand", id], updated);
      invalidateAll();
      showToast("Request confirmed as completed!");
    },
    onError: (err) => {
      setConfirmAction(null);
      handleMutationError(err);
    },
  });

  const cancelMut = useMutation({
    mutationFn: () => cancelErrand(id),
    onSuccess: (updated) => {
      setConfirmAction(null);
      queryClient.setQueryData(["errand", id], updated);
      invalidateAll();
      showToast("Request cancelled.");
    },
    onError: (err) => {
      setConfirmAction(null);
      handleMutationError(err);
    },
  });

  const noteMut = useMutation({
    mutationFn: (note) => updateCoordination(id, note),
    onSuccess: (updated) => {
      queryClient.setQueryData(["errand", id], updated);
      showToast("Coordination note saved.");
    },
    onError: handleMutationError,
  });

  const reviewMut = useMutation({
    mutationFn: (payload) => createReview(id, payload),
    onSuccess: () => {
      invalidateAll();
      if (errand?.helper?.id) {
        queryClient.invalidateQueries({ queryKey: ["profile", errand.helper.id] });
      }
      showToast("Thank you! Your review has been submitted.");
    },
    onError: handleMutationError,
  });

  if (detailQuery.isLoading) {
    return <LoadingSpinner label="Loading request details..." />;
  }

  if (detailQuery.isError) {
    return (
      <div className="max-w-2xl mx-auto space-y-4">
        <Link to="/board" className="inline-flex items-center gap-1.5 text-sm text-hive-muted hover:text-hive-text">
          <ArrowLeft className="w-4 h-4" />
          Back to board
        </Link>
        <ErrorBanner
          message={detailQuery.error?.message || "Request not found or inaccessible."}
        />
      </div>
    );
  }

  const isActiveParticipant =
    (isRequester || isHelper) &&
    (errand.status === "IN_PROGRESS" || errand.status === "AWAITING_CONFIRMATION");

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <Link
        to="/board"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-hive-muted hover:text-hive-text"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        Back to board
      </Link>

      <section className="hh-card bg-white border-[3px] border-[#f3b6cb] rounded-[20px] p-[28px] space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[14px] font-normal text-hive-text bg-hive-tag px-3 py-1 rounded-full">
              {CATEGORY_LABELS[errand.category] || errand.category}
            </span>
            <StatusBadge status={errand.status} />
          </div>
          <span className="hh-mini-cup" aria-hidden="true" />
        </div>

        <div>
          <h1 className="text-2xl font-bold text-hive-text">{errand.title}</h1>
          <p className="mt-3 text-sm text-hive-text whitespace-pre-line leading-relaxed">
            {errand.description}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-hive-border text-sm">
          <div className="flex items-center gap-2 text-hive-muted">
            <MapPin className="w-4 h-4 text-hive-primary shrink-0" aria-hidden="true" />
            <span>{errand.areaLabel}</span>
            {errand.hasLocation && (
              <span className="text-xs bg-hive-bg border border-hive-border px-2 py-0.5 rounded">
                Approx. location attached
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-4 text-hive-muted">
            <Link
              to={`/profile/${errand.requester.id}`}
              className="inline-flex items-center gap-1.5 hover:text-hive-primary font-medium text-hive-text"
            >
              <User className="w-4 h-4 text-hive-primary" aria-hidden="true" />
              Requester: {errand.requester.name}
            </Link>

            {errand.helper && (
              <Link
                to={`/profile/${errand.helper.id}`}
                className="inline-flex items-center gap-1.5 hover:text-hive-primary font-medium text-hive-text"
              >
                <User className="w-4 h-4 text-hive-primary" aria-hidden="true" />
                Helper: {errand.helper.name}
              </Link>
            )}
          </div>
        </div>

        {errand.status === "CANCELLED" && errand.moderationReason && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-sm text-hive-danger">
            <strong>Moderation reason:</strong> {errand.moderationReason}
          </div>
        )}

        {/* Lifecycle Action Controls */}
        <div className="pt-4 border-t border-hive-border flex flex-wrap items-center gap-3">
          {errand.status === "OPEN" && !isRequester && (
            <button
              type="button"
              disabled={acceptMut.isPending}
              onClick={() => acceptMut.mutate()}
              className="px-5 py-2.5 rounded-lg bg-hive-primary hover:bg-hive-primary-hover text-white text-sm font-semibold disabled:opacity-50"
            >
              {acceptMut.isPending ? "Claiming..." : "Offer to help"}
            </button>
          )}

          {errand.status === "OPEN" && isRequester && (
            <>
              <Link
                to={`/errands/${errand.id}/edit`}
                className="px-4 py-2 rounded-lg border border-hive-border bg-white text-sm font-medium text-hive-text hover:bg-hive-bg"
              >
                Edit request
              </Link>
              <button
                type="button"
                onClick={() => setConfirmAction("cancel")}
                className="px-4 py-2 rounded-lg border border-red-200 bg-red-50 text-sm font-medium text-hive-danger hover:bg-red-100"
              >
                Cancel request
              </button>
            </>
          )}

          {errand.status === "IN_PROGRESS" && isHelper && (
            <>
              <button
                type="button"
                disabled={markDoneMut.isPending}
                onClick={() => markDoneMut.mutate()}
                className="px-5 py-2.5 rounded-lg bg-hive-primary hover:bg-hive-primary-hover text-white text-sm font-semibold disabled:opacity-50"
              >
                {markDoneMut.isPending ? "Updating..." : "Mark as done"}
              </button>
              <button
                type="button"
                onClick={() => setConfirmAction("release")}
                className="px-4 py-2 rounded-lg border border-hive-border bg-white text-sm font-medium text-hive-text hover:bg-hive-bg"
              >
                Release request
              </button>
            </>
          )}

          {errand.status === "IN_PROGRESS" && isRequester && (
            <p className="text-sm text-hive-muted">
              In progress — waiting for {errand.helper?.name} to mark this request done.
            </p>
          )}

          {errand.status === "AWAITING_CONFIRMATION" && isRequester && (
            <button
              type="button"
              onClick={() => setConfirmAction("confirm")}
              className="px-5 py-2.5 rounded-lg bg-hive-primary hover:bg-hive-primary-hover text-white text-sm font-semibold"
            >
              Confirm completion
            </button>
          )}

          {errand.status === "AWAITING_CONFIRMATION" && isHelper && (
            <p className="text-sm text-hive-muted">
              Marked done — waiting for {errand.requester.name} to confirm completion.
            </p>
          )}
        </div>
      </section>

      {/* Private Coordination Notes (Active Participants Only) */}
      {isActiveParticipant && errand.coordination && (
        <section className="bg-hive-surface border border-hive-border rounded-2xl p-6 shadow-sm space-y-4">
          <div>
            <h2 className="text-lg font-semibold text-hive-text">Handover coordination</h2>
            <p className="text-xs text-hive-muted mt-0.5">
              Visible only to you and the assigned participant. Avoid sharing sensitive information.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-hive-bg border border-hive-border rounded-xl p-3.5">
              <p className="text-xs font-semibold text-hive-muted">
                Requester note ({errand.requester.name})
              </p>
              <p className="mt-1 text-sm text-hive-text whitespace-pre-line">
                {errand.coordination.requesterNote || "No note yet."}
              </p>
            </div>
            <div className="bg-hive-bg border border-hive-border rounded-xl p-3.5">
              <p className="text-xs font-semibold text-hive-muted">
                Helper note ({errand.helper?.name})
              </p>
              <p className="mt-1 text-sm text-hive-text whitespace-pre-line">
                {errand.coordination.helperNote || "No note yet."}
              </p>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              noteMut.mutate(noteInput.trim());
            }}
            className="space-y-2"
          >
            <div className="flex justify-between items-baseline">
              <label htmlFor="coord-note" className="text-sm font-medium text-hive-text">
                Your note
              </label>
              <span className="text-xs text-hive-muted">{noteInput.trim().length}/300</span>
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                id="coord-note"
                type="text"
                maxLength={300}
                value={noteInput}
                onChange={(e) => setNoteInput(e.target.value)}
                placeholder="e.g. Meet at the library entrance at 4 PM"
                className="flex-1 px-3 py-2 rounded-lg border border-hive-border bg-white text-sm"
              />
              <button
                type="submit"
                disabled={noteMut.isPending}
                className="px-4 py-2 rounded-lg bg-hive-primary hover:bg-hive-primary-hover text-white text-sm font-semibold disabled:opacity-50"
              >
                {noteMut.isPending ? "Saving..." : "Save note"}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Review Section */}
      {errand.status === "COMPLETED" && errand.review && (
        <section className="bg-hive-surface border border-hive-border rounded-2xl p-6 shadow-sm space-y-2">
          <h2 className="text-lg font-semibold text-hive-text">Review</h2>
          <div className="flex items-center gap-1.5 text-amber-600 font-semibold text-sm">
            <Star className="w-4 h-4 fill-hive-accent text-hive-accent" aria-hidden="true" />
            <span>{errand.review.rating} / 5</span>
          </div>
          {errand.review.comment && (
            <p className="text-sm text-hive-text">{errand.review.comment}</p>
          )}
        </section>
      )}

      {errand.status === "COMPLETED" && !errand.review && isRequester && (
        <section className="bg-hive-surface border border-hive-border rounded-2xl p-6 shadow-sm space-y-4">
          <div>
            <h2 className="text-lg font-semibold text-hive-text">
              Rate {errand.helper?.name}
            </h2>
            <p className="text-xs text-hive-muted mt-0.5">
              Review comments are visible to your community — please do not include personal information.
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              reviewMut.mutate({ rating, comment: comment.trim() });
            }}
            className="space-y-4"
          >
            <fieldset>
              <legend className="text-sm font-medium text-hive-text mb-2">
                Rating
              </legend>
              <div className="flex flex-wrap gap-2">
                {RATING_LABELS.map((opt) => (
                  <label
                    key={opt.value}
                    className={`cursor-pointer px-3 py-1.5 rounded-lg border text-xs font-medium ${
                      rating === opt.value
                        ? "bg-hive-primary text-white border-hive-primary"
                        : "bg-white text-hive-text border-hive-border hover:bg-hive-bg"
                    }`}
                  >
                    <input
                      type="radio"
                      name="rating"
                      value={opt.value}
                      checked={rating === opt.value}
                      onChange={() => setRating(opt.value)}
                      className="sr-only"
                    />
                    {opt.label}
                  </label>
                ))}
              </div>
            </fieldset>

            <div>
              <div className="flex justify-between items-baseline">
                <label htmlFor="review-comment" className="text-sm font-medium text-hive-text">
                  Comment (optional)
                </label>
                <span className="text-xs text-hive-muted">{comment.trim().length}/300</span>
              </div>
              <textarea
                id="review-comment"
                rows={3}
                maxLength={300}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Friendly and punctual!"
                className="mt-1.5 w-full px-3 py-2 rounded-lg border border-hive-border bg-white text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={reviewMut.isPending}
              className="px-5 py-2 rounded-lg bg-hive-primary hover:bg-hive-primary-hover text-white text-sm font-semibold disabled:opacity-50"
            >
              {reviewMut.isPending ? "Submitting..." : "Submit review"}
            </button>
          </form>
        </section>
      )}

      <ConfirmDialog
        open={confirmAction === "cancel"}
        title="Cancel this request?"
        description="Cancelling removes this request from the community board permanently."
        confirmLabel="Yes, cancel request"
        danger
        isPending={cancelMut.isPending}
        onCancel={() => setConfirmAction(null)}
        onConfirm={() => cancelMut.mutate()}
      />

      <ConfirmDialog
        open={confirmAction === "release"}
        title="Release this request?"
        description="This will return the request to the open board and clear any coordination notes."
        confirmLabel="Yes, release request"
        isPending={releaseMut.isPending}
        onCancel={() => setConfirmAction(null)}
        onConfirm={() => releaseMut.mutate()}
      />

      <ConfirmDialog
        open={confirmAction === "confirm"}
        title="Confirm completion?"
        description="Confirming marks the errand as completed and clears coordination notes."
        confirmLabel="Confirm completion"
        isPending={confirmMut.isPending}
        onCancel={() => setConfirmAction(null)}
        onConfirm={() => confirmMut.mutate()}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
