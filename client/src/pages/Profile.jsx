import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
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
    <div className="max-w-3xl mx-auto space-y-8">
      <section className="bg-white border-[3px] border-[#f3b6cb] rounded-[20px] p-[28px] space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-hive-tag border border-[#e9c98f] text-hive-text flex items-center justify-center text-xl font-semibold shrink-0">
              {profile.name.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <h1 className="text-[28px] font-semibold text-hive-text leading-tight">
                {profile.name}
              </h1>
              <span className="inline-block mt-1 text-xs font-medium bg-hive-bg text-hive-text px-3 py-0.5 rounded-full">
                {COMMUNITY_NAMES[profile.communityId] || profile.communityId}
              </span>
            </div>
          </div>

          {isSelf && !editing && (
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="px-4 py-2 rounded-xl border border-hive-input-border bg-white text-[15px] font-medium text-hive-text hover:-translate-y-0.5 hover:-rotate-1 transition-transform self-start sm:self-auto"
            >
              ✏️ Edit profile
            </button>
          )}
        </div>

        {editing ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateMut.mutate({ name: name.trim(), bio: bio.trim() });
            }}
            className="space-y-4 pt-4 border-t border-hive-border"
          >
            <ErrorBanner message={updateMut.error?.message} />
            <div>
              <label htmlFor="prof-name" className="block text-[15px] font-medium text-hive-text">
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
                className="mt-1.5 w-full px-4 py-2.5 rounded-xl border border-hive-input-border bg-white text-[15px]"
              />
            </div>
            <div>
              <div className="flex justify-between">
                <label htmlFor="prof-bio" className="block text-[15px] font-medium text-hive-text">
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
                placeholder="Tell your block a little about yourself..."
                className="mt-1.5 w-full px-4 py-2.5 rounded-xl border border-hive-input-border bg-white text-[15px]"
              />
            </div>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="px-4 py-2 rounded-xl border border-hive-input-border bg-white text-[15px] font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={updateMut.isPending}
                className="px-5 py-2 rounded-xl bg-hive-primary hover:bg-hive-primary-hover text-white text-[15px] font-medium disabled:opacity-50"
              >
                {updateMut.isPending ? "Saving..." : "Save"}
              </button>
            </div>
          </form>
        ) : (
          <p className="text-[15px] font-normal text-hive-text leading-relaxed">
            {profile.bio || "No bio added yet."}
          </p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-hive-border">
          <div className="bg-hive-bg/60 border border-hive-border rounded-2xl p-4 flex items-center gap-3.5">
            <span className="text-2xl" aria-hidden="true">☕</span>
            <div>
              <p className="text-2xl font-semibold text-hive-text leading-none">
                {profile.completedHelpCount}
              </p>
              <p className="text-sm text-hive-muted mt-1">Completed favors</p>
            </div>
          </div>

          <div className="bg-hive-bg/60 border border-hive-border rounded-2xl p-4 flex items-center gap-3.5">
            <span className="text-2xl" aria-hidden="true">⭐</span>
            <div>
              <p className="text-2xl font-semibold text-hive-text leading-none">
                {profile.averageRating !== null
                  ? `${profile.averageRating} / 5`
                  : "Not rated yet"}
              </p>
              <p className="text-sm text-hive-muted mt-1">
                {profile.reviewCount}{" "}
                {profile.reviewCount === 1 ? "review" : "reviews"}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white border-[3px] border-[#f3b6cb] rounded-[20px] p-[28px] space-y-4">
        <h2 className="text-[20px] font-medium text-hive-text">Recent reviews</h2>
        {profile.recentReviews.length === 0 ? (
          <p className="text-[15px] text-hive-muted">No reviews received yet.</p>
        ) : (
          <div className="space-y-3">
            {profile.recentReviews.map((rev) => (
              <div
                key={rev.id}
                className="border border-hive-border rounded-2xl p-4 bg-hive-bg/35 space-y-1.5"
              >
                <div className="flex items-center justify-between text-[15px]">
                  <span className="font-medium text-hive-text">
                    {rev.reviewer.name}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-medium bg-hive-tag px-2.5 py-0.5 rounded-full text-hive-text">
                    ⭐ {rev.rating} / 5
                  </span>
                </div>
                {rev.comment && (
                  <p className="text-[15px] text-hive-text">{rev.comment}</p>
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
