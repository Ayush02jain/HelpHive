import { useEffect, useState } from "react";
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
    <div className="space-y-3 mt-6 mb-10">
      <div className="flex flex-wrap items-center gap-4">
        <input
          type="search"
          value={localQ}
          onChange={(e) => setLocalQ(e.target.value)}
          placeholder="Search requests..."
          aria-label="Search requests"
          maxLength={80}
          className="flex-[1_1_260px] px-4 py-2.5 rounded-[12px] border border-[#c9b3bb] bg-white text-[16px] text-[#14291f] placeholder:text-[#5d6b64]"
        />

        <select
          value={category}
          onChange={(e) => onCategoryChange(e.target.value)}
          aria-label="Category"
          className="px-4 py-2.5 rounded-[12px] border border-[#c9b3bb] bg-white text-[16px] text-[#14291f]"
        >
          <option value="">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={onToggleNearby}
          aria-pressed={nearbyEnabled}
          className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-[12px] border text-[16px] font-medium hover:-translate-y-[3px] hover:-rotate-1 transition-transform ${
            nearbyEnabled
              ? "bg-[#c2336b] text-white border-[#c2336b]"
              : "bg-white text-[#14291f] border-[#c9b3bb]"
          }`}
        >
          📍 Nearby
        </button>

        {nearbyEnabled && (
          <select
            value={radiusKm}
            onChange={(e) => onRadiusChange(Number(e.target.value))}
            aria-label="Nearby radius in kilometers"
            className="px-3 py-2.5 rounded-[12px] border border-[#c9b3bb] bg-white text-[16px] text-[#14291f]"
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
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-[12px] border border-[#c9b3bb] bg-white text-[16px] font-medium text-[#14291f] hover:-translate-y-[3px] hover:-rotate-1 transition-transform disabled:opacity-50"
        >
          <span className={isFetching ? "inline-block animate-spin" : ""}>🔄</span>
          <span>Refresh</span>
        </button>
      </div>

      {geoStatus === "requesting" && (
        <p className="text-xs text-[#5d6b64]">Requesting approximate browser location...</p>
      )}
      {geoStatus === "denied" && (
        <p className="text-xs text-[#14291f] bg-[#fff3c4] border border-[#e9c98f] rounded-[12px] px-4 py-2">
          Location permission was denied. Showing the regular community board instead.
        </p>
      )}
      {geoStatus === "unavailable" && (
        <p className="text-xs text-[#14291f] bg-[#fff3c4] border border-[#e9c98f] rounded-[12px] px-4 py-2">
          Location is unavailable on this device. Showing the regular community board.
        </p>
      )}
    </div>
  );
}
