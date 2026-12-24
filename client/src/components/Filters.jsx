import { useEffect, useState } from "react";
import { MapPin, RefreshCw, Search } from "lucide-react";
import { CATEGORIES, RADIUS_OPTIONS } from "../lib/constants.js";

export function Filters({
  q,
  onQChange,
  category,
  onCategoryChange,
  nearbyEnabled,
  radiusKm,
  onRadiusChange,
  geoStatus,
  onToggleNearby,
  onRefresh,
  isFetching,
}) {
  const [localQ, setLocalQ] = useState(q);

  useEffect(() => {
    setLocalQ(q);
  }, [q]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (localQ !== q) {
        onQChange(localQ);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [localQ, q, onQChange]);

  return (
    <div className="bg-hive-surface border border-hive-border rounded-xl p-4 space-y-3">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search
            className="w-4 h-4 text-hive-muted absolute left-3 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="search"
            value={localQ}
            onChange={(e) => setLocalQ(e.target.value)}
            placeholder="Search requests..."
            aria-label="Search requests"
            maxLength={80}
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-hive-border bg-hive-bg/50 text-sm text-hive-text placeholder:text-hive-muted focus:bg-white"
          />
        </div>

        <select
          value={category}
          onChange={(e) => onCategoryChange(e.target.value)}
          aria-label="Filter by category"
          className="px-3 py-2 rounded-lg border border-hive-border bg-white text-sm text-hive-text"
        >
          <option value="">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleNearby}
            aria-pressed={nearbyEnabled}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-sm font-medium transition-colors ${
              nearbyEnabled
                ? "bg-hive-primary text-white border-hive-primary"
                : "bg-white text-hive-text border-hive-border hover:bg-hive-bg"
            }`}
          >
            <MapPin className="w-4 h-4" aria-hidden="true" />
            Nearby
          </button>

          {nearbyEnabled && (
            <select
              value={radiusKm}
              onChange={(e) => onRadiusChange(Number(e.target.value))}
              aria-label="Nearby radius in kilometers"
              className="px-2.5 py-2 rounded-lg border border-hive-border bg-white text-sm text-hive-text"
            >
              {RADIUS_OPTIONS.map((r) => (
                <option key={r} value={r}>
                  {r} km
                </option>
              ))}
            </select>
          )}

          <button
            type="button"
            onClick={onRefresh}
            disabled={isFetching}
            aria-label="Refresh board"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-hive-border bg-white text-sm font-medium text-hive-text hover:bg-hive-bg disabled:opacity-50"
          >
            <RefreshCw
              className={`w-4 h-4 ${isFetching ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </div>
      </div>

      {geoStatus === "requesting" && (
        <p className="text-xs text-hive-muted">Requesting approximate browser location...</p>
      )}
      {geoStatus === "denied" && (
        <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-1.5">
          Location permission was denied. Showing the regular community board instead.
        </p>
      )}
      {geoStatus === "unavailable" && (
        <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-1.5">
          Location is unavailable on this device. Showing the regular community board.
        </p>
      )}
    </div>
  );
}
