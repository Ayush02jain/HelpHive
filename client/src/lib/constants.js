export const CATEGORIES = [
  { value: "GROCERIES", label: "Groceries" },
  { value: "TRANSPORT", label: "Transport" },
  { value: "BORROW", label: "Borrow" },
  { value: "CAMPUS", label: "Campus" },
  { value: "DELIVERY", label: "Delivery" },
  { value: "OTHER", label: "Other" },
];

export const CATEGORY_LABELS = Object.fromEntries(
  CATEGORIES.map((c) => [c.value, c.label])
);

export const STATUS_META = {
  OPEN: {
    label: "Open",
    classes: "bg-emerald-50 text-emerald-800 border-emerald-200",
  },
  IN_PROGRESS: {
    label: "In progress",
    classes: "bg-amber-50 text-amber-900 border-amber-300",
  },
  AWAITING_CONFIRMATION: {
    label: "Awaiting confirmation",
    classes: "bg-amber-100 text-amber-950 border-amber-400",
  },
  COMPLETED: {
    label: "Completed",
    classes: "bg-slate-100 text-slate-800 border-slate-300",
  },
  CANCELLED: {
    label: "Cancelled",
    classes: "bg-red-50 text-red-800 border-red-200",
  },
};

export const RADIUS_OPTIONS = [1, 3, 5, 10];

export const COMMUNITY_NAMES = {
  "campus-demo": "Demo Campus",
  "residency-demo": "Demo Residency",
};
