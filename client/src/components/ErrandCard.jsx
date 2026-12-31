import { Link } from "react-router-dom";
import { CATEGORY_LABELS } from "../lib/constants.js";
import { StatusBadge } from "./StatusBadge.jsx";

export function ErrandCard({ errand, showHelper = false }) {
  const catLabel = CATEGORY_LABELS[errand.category] || errand.category;

  return (
    <article className="hh-card bg-white border-[3px] border-[#f3b6cb] rounded-[20px] p-[28px] flex flex-col gap-4 leading-[1.6] hover:-translate-y-[5px] transition-transform duration-200">
      <div className="flex items-center gap-4">
        <span className="inline-flex items-center text-[15px] font-normal text-[#14291f] bg-[#fff3c4] px-3 py-1 rounded-full">
          {catLabel}
        </span>
        {errand.status !== "OPEN" && <StatusBadge status={errand.status} />}
        <span className="hh-mini-cup ml-auto" aria-hidden="true" />
      </div>

      <h2 className="text-[20px] font-medium text-[#14291f] leading-[1.35] m-0">
        {errand.title}
      </h2>

      <p className="text-[16px] font-normal text-[#14291f] m-0">
        {errand.description}
      </p>

      <div className="mt-auto pt-3 flex items-center justify-between gap-2 text-[15px] font-normal text-[#5d6b64]">
        <span className="truncate">📍 {errand.areaLabel}</span>
        {typeof errand.distanceKm === "number" && (
          <span className="shrink-0 text-xs font-medium text-[#14291f] bg-[#fff3c4] px-2.5 py-0.5 rounded-full">
            ~{errand.distanceKm} km
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <span className="text-[15px] font-normal text-[#14291f] truncate">
          By {errand.requester?.name || "Member"}
          {showHelper && errand.helper ? ` · Helper: ${errand.helper.name}` : ""}
        </span>
        <Link
          to={`/errands/${errand.id}`}
          className="ml-auto inline-flex items-center justify-center px-4 py-2.5 rounded-[12px] border border-[#c9b3bb] bg-white text-[15px] font-medium text-[#14291f] hover:-translate-y-[3px] hover:-rotate-1 transition-transform shrink-0"
        >
          View request
        </Link>
      </div>
    </article>
  );
}
