import { STATUS_META } from "../lib/constants.js";

export function StatusBadge({ status }) {
  const meta = STATUS_META[status] || {
    label: status,
    classes: "bg-slate-100 text-slate-800 border-slate-300",
  };
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${meta.classes}`}
    >
      {meta.label}
    </span>
  );
}
