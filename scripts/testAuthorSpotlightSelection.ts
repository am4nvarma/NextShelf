import { selectAuthorSpotlightAuthors } from "../services/authorDiscovery";

const favoriteAuthors = [
  { authorKey: "OL1A", name: "J.K. Rowling" },
  { authorKey: "OL2A", name: "Brandon Sanderson" },
];

const rankedAuthors = Array.from({ length: 8 }, (_, index) => ({
  candidate: {
    authorKey: `OL${index + 10}A`,
    name: `New Author ${index + 1}`,
    matchedGenres: ["fantasy"],
    matchedThemes: ["magic"],
    discoverySources: ["fantasy"],
  },
  profile: {
    authorKey: `OL${index + 10}A`,
    name: `New Author ${index + 1}`,
    genres: ["fantasy"],
    themes: ["magic"],
    weightedInterests: [],
    worksAnalysed: 10,
  },
  match: {
    matchedGenres: ["fantasy"],
    matchedThemes: ["magic"],
    genreMatchScore: 1,
    authorInterestMatchScore: 0.5,
  },
  recommendationScore: {
    genreMatchScore: 1,
    authorInterestMatchScore: 0.5,
    recommendedBookOverlapScore: 0.5,
    catalogueDepthScore: 0.6,
    finalScore: 0.7 - index * 0.05,
  },
}));

const previousNewAuthorKeys = ["OL10A", "OL11A"];

const dayA = selectAuthorSpotlightAuthors(
  favoriteAuthors,
  rankedAuthors,
  previousNewAuthorKeys,
  "2026-12-14",
);

const dayB = selectAuthorSpotlightAuthors(
  favoriteAuthors,
  rankedAuthors,
  previousNewAuthorKeys,
  "2026-12-15",
);

console.log("\nDAY A SELECTION:");
console.table(dayA);

console.log("\nDAY B SELECTION:");
console.table(dayB);

console.log("\nSELECTION COUNTS:");

console.log({
  dayA: {
    familiar: dayA.filter((author) => author.isFavorite).length,
    new: dayA.filter((author) => !author.isFavorite).length,
    total: dayA.length,
  },
  dayB: {
    familiar: dayB.filter((author) => author.isFavorite).length,
    new: dayB.filter((author) => !author.isFavorite).length,
    total: dayB.length,
  },
});

console.log("\nEDGE CASE TESTS:");

// Test 1: Only two new authors available.
const insufficientAuthors = selectAuthorSpotlightAuthors(
  favoriteAuthors,
  rankedAuthors.slice(0, 2),
  [],
  "2026-12-14",
);

console.log("Insufficient candidates:", {
  total: insufficientAuthors.length,
  authors: insufficientAuthors.map((author) => author.name),
});

// Test 2: Duplicate author keys in the candidate list.
const duplicateRankedAuthors = [
  rankedAuthors[0],
  rankedAuthors[0],
  rankedAuthors[1],
  rankedAuthors[2],
];

const duplicateTest = selectAuthorSpotlightAuthors(
  favoriteAuthors,
  duplicateRankedAuthors,
  [],
  "2026-12-14",
);

console.log("Duplicate protection:", {
  total: duplicateTest.length,
  uniqueKeys: new Set(
    duplicateTest.map((author) => author.authorKey.toLowerCase()),
  ).size,
  authors: duplicateTest.map((author) => author.name),
});