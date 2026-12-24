import { Link } from "react-router-dom";
import {
  BookOpen,
  Car,
  GraduationCap,
  MapPin,
  Package,
  ShoppingBasket,
  Tag,
} from "lucide-react";
import { CATEGORY_LABELS } from "../lib/constants.js";
import { StatusBadge } from "./StatusBadge.jsx";

const CATEGORY_ICONS = {
  GROCERIES: ShoppingBasket,
  TRANSPORT: Car,
  BORROW: BookOpen,
  CAMPUS: GraduationCap,
  DELIVERY: Package,
  OTHER: Tag,
};

export function ErrandCard({ errand, showHelper = false }) {
  const Icon = CATEGORY_ICONS[errand.category] || Tag;
  const catLabel = CATEGORY_LABELS[errand.category] || errand.category;

  return (
    <article className="bg-hive-surface border border-hive-border rounded-xl p-5 flex flex-col justify-between gap-4 shadow-sm hover:border-hive-primary/40 transition-colors">
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-hive-muted bg-hive-bg px-2.5 py-1 rounded-md border border-hive-border">
            <Icon className="w-3.5 h-3.5 text-hive-primary" aria-hidden="true" />
            {catLabel}
          </span>
          <StatusBadge status={errand.status} />
        </div>

        <div>
          <h3 className="text-base font-semibold text-hive-text leading-snug line-clamp-2">
            {errand.title}
          </h3>
          <p className="mt-1.5 text-sm text-hive-muted line-clamp-2">
            {errand.description}
          </p>
        </div>
      </div>

      <div className="space-y-3 pt-2 border-t border-hive-border/60">
        <div className="flex items-center justify-between gap-2 text-xs text-hive-muted">
          <span className="inline-flex items-center gap-1 truncate">
            <MapPin className="w-3.5 h-3.5 shrink-0 text-hive-primary" aria-hidden="true" />
            <span className="truncate">{errand.areaLabel}</span>
          </span>
          {typeof errand.distanceKm === "number" && (
            <span className="shrink-0 font-medium text-hive-text bg-hive-accent/25 px-2 py-0.5 rounded">
              ~{errand.distanceKm} km
            </span>
          )}
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="text-xs text-hive-muted truncate">
            <span>By {errand.requester?.name || "Member"}</span>
            {showHelper && errand.helper && (
              <span> · Helper: {errand.helper.name}</span>
            )}
          </div>
          <Link
            to={`/errands/${errand.id}`}
            className="inline-flex items-center justify-center px-3 py-1.5 rounded-lg text-xs font-semibold bg-hive-primary text-white hover:bg-hive-primary-hover transition-colors shrink-0"
          >
            View request
          </Link>
        </div>
      </div>
    </article>
  );
}
