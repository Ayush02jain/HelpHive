export const COMMUNITIES = [
  { id: "campus-demo", name: "Demo Campus" },
  { id: "residency-demo", name: "Demo Residency" },
];

export const COMMUNITY_IDS = COMMUNITIES.map((c) => c.id);

export function isValidCommunity(id) {
  return COMMUNITY_IDS.includes(id);
}
