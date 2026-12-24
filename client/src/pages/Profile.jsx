import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Star } from "lucide-react";
import { fetchUserProfile, updateMyProfile } from "../api/auth.js";
import { useAuth } from "../context/AuthContext.jsx";
import { COMMUNITY_NAMES } from "../lib/constants.js";
import { ErrorBanner, LoadingSpinner, Toast } from "../components/Feedback.jsx";

export function Profile() {
  const { id } = useParams();
  const { user, updateUserLocal } = useAuth();
  const queryClient = useQueryClient();
  const isSelf = user?.id === id;

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [toast, setToast] = useState(null);

  const profileQuery = useQuery({
    queryKey: ["profile", id],
    queryFn: ({ signal }) => fetchUserProfile(id, signal),
  });

  const profile = profileQuery.data;

  useEffect(() => {
    if (profile) {
      setName(profile.name);
      setBio(profile.bio || "");
    }
  }, [profile]);

  const updateMut = useMutation({
    mutationFn: (payload) => updateMyProfile(payload),
    onSuccess: (updatedMe) => {
      updateUserLocal(updatedMe);
      queryClient.invalidateQueries({ queryKey: ["profile", id] });
      setEditing(false);
      setToast({ message: "Profile updated.", type: "success" });
      setTimeout(() => setToast(null), 4000);
    },
  });

  if (profileQuery.isLoading) {
    return <LoadingSpinner label="Loading profile..." />;
  }

  if (profileQuery.isError) {
    return (
      <ErrorBanner
        message={profileQuery.error?.message || "Could not load user profile."}
      />
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <section className="bg-hive-surface border border-hive-border rounded-2xl p-6 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-hive-primary/15 text-hive-primary flex items-center justify-center text-xl font-bold shrink-0">
              {profile.name.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-hive-text">{profile.name}</h1>
              <p className="text-sm text-hive-muted">
                {COMMUNITY_NAMES[profile.communityId] || profile.communityId}
              </p>
            </div>
          </div>

          {isSelf && !editing && (
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="px-4 py-2 rounded-lg border border-hive-border bg-white text-sm font-medium text-hive-text hover:bg-hive-bg"
            >
              Edit profile
            </button>
          )}
        </div>

        {editing ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateMut.mutate({ name: name.trim(), bio: bio.trim() });
            }}
            className="space-y-4 pt-2 border-t border-hive-border"
          >
            <ErrorBanner message={updateMut.error?.message} />
            <div>
              <label htmlFor="prof-name" className="block text-sm font-medium text-hive-text">
                Name
              </label>
              <input
                id="prof-name"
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
              <div className="flex justify-between">
                <label htmlFor="prof-bio" className="block text-sm font-medium text-hive-text">
                  Bio
                </label>
                <span className="text-xs text-hive-muted">{bio.trim().length}/200</span>
              </div>
              <textarea
                id="prof-bio"
                rows={3}
                maxLength={200}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="mt-1 w-full px-3 py-2 rounded-lg border border-hive-border bg-white text-sm"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="px-4 py-2 rounded-lg border border-hive-border text-sm font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={updateMut.isPending}
                className="px-4 py-2 rounded-lg bg-hive-primary text-white text-sm font-semibold hover:bg-hive-primary-hover disabled:opacity-50"
              >
                {updateMut.isPending ? "Saving..." : "Save"}
              </button>
            </div>
          </form>
        ) : (
          <p className="text-sm text-hive-text">
            {profile.bio || "No bio added yet."}
          </p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-hive-border">
          <div className="bg-hive-bg border border-hive-border rounded-xl p-4 flex items-center gap-3">
            <CheckCircle2 className="w-6 h-6 text-hive-primary shrink-0" aria-hidden="true" />
            <div>
              <p className="text-xl font-bold text-hive-text">
                {profile.completedHelpCount}
              </p>
              <p className="text-xs text-hive-muted">Completed favors</p>
            </div>
          </div>

          <div className="bg-hive-bg border border-hive-border rounded-xl p-4 flex items-center gap-3">
            <Star className="w-6 h-6 text-hive-accent fill-hive-accent shrink-0" aria-hidden="true" />
            <div>
              <p className="text-xl font-bold text-hive-text">
                {profile.averageRating !== null
                  ? `${profile.averageRating} / 5`
                  : "Not rated yet"}
              </p>
              <p className="text-xs text-hive-muted">
                {profile.reviewCount}{" "}
                {profile.reviewCount === 1 ? "review" : "reviews"}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-hive-surface border border-hive-border rounded-2xl p-6 shadow-sm space-y-4">
        <h2 className="text-lg font-semibold text-hive-text">Recent reviews</h2>
        {profile.recentReviews.length === 0 ? (
          <p className="text-sm text-hive-muted">No reviews received yet.</p>
        ) : (
          <div className="space-y-3">
            {profile.recentReviews.map((rev) => (
              <div
                key={rev.id}
                className="border border-hive-border rounded-xl p-4 bg-hive-bg/50 space-y-1.5"
              >
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-hive-text">
                    {rev.reviewer.name}
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-amber-700">
                    <Star className="w-3.5 h-3.5 fill-hive-accent text-hive-accent" aria-hidden="true" />
                    {rev.rating} / 5
                  </span>
                </div>
                {rev.comment && (
                  <p className="text-sm text-hive-text">{rev.comment}</p>
                )}
                <p className="text-xs text-hive-muted">
                  {new Date(rev.createdAt).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
