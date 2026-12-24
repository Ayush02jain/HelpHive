import { useState } from "react";
import { MapPin, X } from "lucide-react";
import { CATEGORIES } from "../lib/constants.js";
import { ErrorBanner } from "./Feedback.jsx";

export function ErrandForm({
  initialValues = {},
  isEdit = false,
  hasExistingLocation = false,
  isPending = false,
  apiError = null,
  onSubmit,
  onCancel,
}) {
  const [title, setTitle] = useState(initialValues.title || "");
  const [description, setDescription] = useState(initialValues.description || "");
  const [category, setCategory] = useState(initialValues.category || "CAMPUS");
  const [areaLabel, setAreaLabel] = useState(initialValues.areaLabel || "");

  // locationMode: "unchanged" | "set" | "remove" | "none"
  const [locationMode, setLocationMode] = useState(
    isEdit && hasExistingLocation ? "unchanged" : "none"
  );
  const [coords, setCoords] = useState(null);
  const [geoState, setGeoState] = useState("idle"); // idle | requesting | allowed | denied | unavailable
  const [clientError, setClientError] = useState("");

  const handleUseLocation = () => {
    if (!navigator.geolocation) {
      setGeoState("unavailable");
      return;
    }
    setGeoState("requesting");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Math.round(pos.coords.latitude * 100) / 100;
        const lng = Math.round(pos.coords.longitude * 100) / 100;
        setCoords({ lat, lng });
        setLocationMode("set");
        setGeoState("allowed");
      },
      () => {
        setGeoState("denied");
      },
      { timeout: 10000, maximumAge: 60000 }
    );
  };

  const handleRemoveLocation = () => {
    setCoords(null);
    setGeoState("idle");
    setLocationMode(isEdit && hasExistingLocation ? "remove" : "none");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setClientError("");
    const t = title.trim();
    const d = description.trim();
    const a = areaLabel.trim();

    if (t.length < 5 || t.length > 80) {
      setClientError("Title must be between 5 and 80 characters.");
      return;
    }
    if (d.length < 10 || d.length > 500) {
      setClientError("Description must be between 10 and 500 characters.");
      return;
    }
    if (a.length < 2 || a.length > 80) {
      setClientError("Area label must be between 2 and 80 characters.");
      return;
    }

    const payload = {
      title: t,
      description: d,
      category,
      areaLabel: a,
    };

    if (locationMode === "set" && coords) {
      payload.location = coords;
    } else if (isEdit && locationMode === "remove") {
      payload.location = null;
    }

    onSubmit(payload);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <ErrorBanner message={clientError || apiError} />

      <div>
        <div className="flex justify-between items-baseline">
          <label htmlFor="title" className="block text-sm font-medium text-hive-text">
            Title <span className="text-hive-danger">*</span>
          </label>
          <span className="text-xs text-hive-muted">{title.trim().length}/80</span>
        </div>
        <input
          id="title"
          type="text"
          required
          minLength={5}
          maxLength={80}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Borrow a scientific calculator for class"
          className="mt-1.5 w-full px-3 py-2 rounded-lg border border-hive-border bg-white text-sm text-hive-text"
        />
      </div>

      <div>
        <div className="flex justify-between items-baseline">
          <label htmlFor="description" className="block text-sm font-medium text-hive-text">
            Description <span className="text-hive-danger">*</span>
          </label>
          <span className="text-xs text-hive-muted">{description.trim().length}/500</span>
        </div>
        <textarea
          id="description"
          required
          minLength={10}
          maxLength={500}
          rows={4}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Explain what you need and when/where you'd like to meet."
          className="mt-1.5 w-full px-3 py-2 rounded-lg border border-hive-border bg-white text-sm text-hive-text"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="category" className="block text-sm font-medium text-hive-text">
            Category <span className="text-hive-danger">*</span>
          </label>
          <select
            id="category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="mt-1.5 w-full px-3 py-2 rounded-lg border border-hive-border bg-white text-sm text-hive-text"
          >
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="areaLabel" className="block text-sm font-medium text-hive-text">
            Public area landmark <span className="text-hive-danger">*</span>
          </label>
          <input
            id="areaLabel"
            type="text"
            required
            minLength={2}
            maxLength={80}
            value={areaLabel}
            onChange={(e) => setAreaLabel(e.target.value)}
            placeholder="e.g. Main Library Entrance"
            className="mt-1.5 w-full px-3 py-2 rounded-lg border border-hive-border bg-white text-sm text-hive-text"
          />
          <p className="mt-1 text-xs text-hive-muted">
            Use a public landmark only — never share a home address or room number.
          </p>
        </div>
      </div>

      <div className="bg-hive-bg border border-hive-border rounded-xl p-4 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-sm font-medium text-hive-text">
              Approximate location (optional)
            </p>
            <p className="text-xs text-hive-muted">
              Coordinates are rounded to ~1 km for privacy and never shown on cards.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleUseLocation}
              disabled={geoState === "requesting"}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-hive-border bg-white text-xs font-medium text-hive-text hover:bg-hive-bg disabled:opacity-50"
            >
              <MapPin className="w-3.5 h-3.5 text-hive-primary" aria-hidden="true" />
              {geoState === "requesting"
                ? "Locating..."
                : locationMode === "set" || locationMode === "unchanged"
                ? "Update approximate location"
                : "Use approximate location"}
            </button>

            {(locationMode === "set" || locationMode === "unchanged") && (
              <button
                type="button"
                onClick={handleRemoveLocation}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-hive-border bg-white text-xs font-medium text-hive-danger hover:bg-red-50"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
                Remove
              </button>
            )}
          </div>
        </div>

        {locationMode === "unchanged" && (
          <p className="text-xs text-hive-primary font-medium">
            Approximate location is currently attached.
          </p>
        )}
        {locationMode === "set" && coords && (
          <p className="text-xs text-hive-primary font-medium">
            Approximate location attached (rounded to ~1 km).
          </p>
        )}
        {locationMode === "remove" && (
          <p className="text-xs text-hive-muted">
            Approximate location will be removed when you save.
          </p>
        )}
        {geoState === "denied" && (
          <p className="text-xs text-amber-800">
            Location permission was denied. You can still post without location.
          </p>
        )}
        {geoState === "unavailable" && (
          <p className="text-xs text-amber-800">
            Geolocation is unavailable in this browser.
          </p>
        )}
      </div>

      <div className="flex items-center justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          disabled={isPending}
          className="px-4 py-2 rounded-lg border border-hive-border text-sm font-medium text-hive-text hover:bg-hive-bg disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isPending}
          className="px-5 py-2 rounded-lg bg-hive-primary hover:bg-hive-primary-hover text-white text-sm font-semibold disabled:opacity-50"
        >
          {isPending ? "Saving..." : isEdit ? "Save changes" : "Post request"}
        </button>
      </div>
    </form>
  );
}
