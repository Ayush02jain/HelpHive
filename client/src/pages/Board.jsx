import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { fetchBoardErrands, searchNearbyErrands } from "../api/errands.js";
import { COMMUNITY_NAMES } from "../lib/constants.js";
import { Filters } from "../components/Filters.jsx";
import { ErrandCard } from "../components/ErrandCard.jsx";
import { BoardSkeleton, EmptyState, ErrorBanner } from "../components/Feedback.jsx";

export function Board() {
  const { user } = useAuth();
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(1);

  const [nearbyEnabled, setNearbyEnabled] = useState(false);
  const [radiusKm, setRadiusKm] = useState(3);
  const [coords, setCoords] = useState(null);
  const [geoStatus, setGeoStatus] = useState("idle");

  const handleToggleNearby = () => {
    if (nearbyEnabled) {
      setNearbyEnabled(false);
      setCoords(null);
      setGeoStatus("idle");
      setPage(1);
      return;
    }

    if (!navigator.geolocation) {
      setGeoStatus("unavailable");
      setNearbyEnabled(false);
      return;
    }

    setGeoStatus("requesting");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Math.round(pos.coords.latitude * 100) / 100;
        const lng = Math.round(pos.coords.longitude * 100) / 100;
        setCoords({ lat, lng });
        setGeoStatus("allowed");
        setNearbyEnabled(true);
        setPage(1);
      },
      () => {
        setGeoStatus("denied");
        setNearbyEnabled(false);
      },
      { timeout: 10000, maximumAge: 60000 }
    );
  };

  const isNearbyQuery = Boolean(nearbyEnabled && coords);

  const boardQuery = useQuery({
    queryKey: isNearbyQuery
      ? ["board", "nearby", { category, q, page, radiusKm, coords }]
      : ["board", { category, q, page }],
    queryFn: ({ signal }) => {
      if (isNearbyQuery) {
        return searchNearbyErrands(
          {
            ...(category ? { category } : {}),
            ...(q ? { q } : {}),
            page,
            limit: 12,
            location: coords,
            radiusKm,
          },
          signal
        );
      }
      return fetchBoardErrands({ category, q, page, limit: 12 }, signal);
    },
  });

  const items = boardQuery.data?.data || [];
  const meta = boardQuery.data?.meta || { page: 1, totalPages: 0, total: 0 };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-hive-text">Community board</h1>
          <p className="text-sm text-hive-muted">
            {COMMUNITY_NAMES[user?.communityId] || user?.communityId} · Open requests
          </p>
        </div>
        <Link
          to="/errands/new"
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-hive-primary hover:bg-hive-primary-hover text-white text-sm font-semibold"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          Post request
        </Link>
      </div>

      <Filters
        q={q}
        onQChange={(val) => {
          setQ(val);
          setPage(1);
        }}
        category={category}
        onCategoryChange={(val) => {
          setCategory(val);
          setPage(1);
        }}
        nearbyEnabled={nearbyEnabled}
        radiusKm={radiusKm}
        onRadiusChange={(val) => {
          setRadiusKm(val);
          setPage(1);
        }}
        geoStatus={geoStatus}
        onToggleNearby={handleToggleNearby}
        onRefresh={() => boardQuery.refetch()}
        isFetching={boardQuery.isFetching}
      />

      {boardQuery.isError && (
        <ErrorBanner
          message={boardQuery.error?.message || "Failed to load board"}
          onRetry={() => boardQuery.refetch()}
        />
      )}

      {boardQuery.isLoading ? (
        <BoardSkeleton />
      ) : items.length === 0 ? (
        <EmptyState
          title="No open requests match right now"
          description={
            isNearbyQuery
              ? `No open requests with approximate location found within ${radiusKm} km. Try increasing the radius or turning off Nearby.`
              : "Be the first to post a small favor for your community, or clear your search filters."
          }
          action={
            <Link
              to="/errands/new"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-hive-primary text-white text-sm font-semibold hover:bg-hive-primary-hover"
            >
              Post a request
            </Link>
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {items.map((errand) => (
              <ErrandCard key={errand.id} errand={errand} />
            ))}
          </div>

          {meta.totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1.5 rounded-lg border border-hive-border bg-white text-sm font-medium disabled:opacity-40 hover:bg-hive-bg"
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
                className="px-3 py-1.5 rounded-lg border border-hive-border bg-white text-sm font-medium disabled:opacity-40 hover:bg-hive-bg"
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
