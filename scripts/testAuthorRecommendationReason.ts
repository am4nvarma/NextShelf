import { buildAuthorRecommendationReason } from "../services/authorDiscovery";

const testCases = [
  {
    name: "Familiar author",
    isFavorite: true,
    matchedGenres: ["fantasy"],
    matchedThemes: ["magic"],
  },
  {
    name: "Genre and theme match",
    isFavorite: false,
    matchedGenres: ["fantasy"],
    matchedThemes: ["magic"],
  },
  {
    name: "Genre-only match",
    isFavorite: false,
    matchedGenres: ["romance"],
    matchedThemes: [],
  },
  {
    name: "Theme-only match",
    isFavorite: false,
    matchedGenres: [],
    matchedThemes: ["friendship"],
  },
  {
    name: "No match",
    isFavorite: false,
    matchedGenres: [],
    matchedThemes: [],
  },
];

console.log("\nAUTHOR RECOMMENDATION REASONS:");

for (const test of testCases) {
  const reason = buildAuthorRecommendationReason(
    test.isFavorite,
    test.matchedGenres,
    test.matchedThemes,
  );

  console.log({
    test: test.name,
    reason,
  });
}