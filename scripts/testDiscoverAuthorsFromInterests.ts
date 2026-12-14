import {
  discoverAuthorsFromInterests,
  selectCandidatesForRanking,
  buildUserAuthorInterestProfile,
  rankCandidateAuthors,
  selectAuthorSpotlightAuthors,
  hydrateAuthorRecommendation,
} from "../services/authorDiscovery";

import type {
  AuthorDiscoveryInterest,
  CombinedAuthorInterestProfile,
} from "../types/author";

async function test() {
  // ==========================================
  // 1. DISCOVER AUTHORS
  // ==========================================

  const interests: AuthorDiscoveryInterest[] = [
    { name: "fantasy", category: "genre" },
    { name: "mystery", category: "genre" },
    { name: "magic", category: "theme" },
  ];

  console.log("Searching authors for:", interests);

  const favoriteAuthorKeys = [
    "OL1394865A", // Brandon Sanderson
    "OL26320A",   // J.R.R. Tolkien
  ];

  const candidates = await discoverAuthorsFromInterests(
    interests,
    favoriteAuthorKeys,
  );

  console.log("\nDISCOVERED AUTHORS:");
  console.log("Total unique authors:", candidates.length);

  console.table(
    candidates.slice(0, 20).map((author) => ({
      name: author.name,
      authorKey: author.authorKey,
      matchedGenres: author.matchedGenres.join(", "),
      matchedThemes: author.matchedThemes.join(", "),
      discoverySources: author.discoverySources.join(", "),
    })),
  );

  // ==========================================
  // 2. VALIDATE DISCOVERY
  // ==========================================

  const uniqueKeys = new Set(
    candidates.map((author) => author.authorKey),
  );

  console.log("\nDISCOVERY VALIDATION:");

  console.log(
    "Favourite authors excluded:",
    candidates.every(
      (author) =>
        !favoriteAuthorKeys.includes(author.authorKey),
    ),
  );

  console.log(
    "No duplicate author keys:",
    uniqueKeys.size === candidates.length,
  );

  console.log(
    "Candidates have discovery sources:",
    candidates.every(
      (author) => author.discoverySources.length > 0,
    ),
  );

  // ==========================================
  // 3. SELECT CANDIDATES FOR RANKING
  // ==========================================

  const selectedCandidates = selectCandidatesForRanking(
    candidates,
    30,
  );

  console.log("\nCANDIDATES SELECTED FOR RANKING:");
  console.log("Selected:", selectedCandidates.length);

  // ==========================================
  // 4. BUILD USER INTEREST PROFILE
  // ==========================================

  const authorInterests: CombinedAuthorInterestProfile = {
    sourceAuthorCount: 2,
    interests: [
      {
        name: "magic",
        category: "theme",
        frequency: 2,
        score: 1,
      },
      {
        name: "adventure",
        category: "genre",
        frequency: 1,
        score: 0.7,
      },
      {
        name: "friendship",
        category: "theme",
        frequency: 1,
        score: 0.6,
      },
    ],
  };

  const userProfile = buildUserAuthorInterestProfile(
    ["fantasy", "mystery", "romance"],
    authorInterests,
  );

  // ==========================================
  // 5. RANK CANDIDATE AUTHORS
  // ==========================================

  // Initially rank only five to keep API requests manageable.

  const rankedAuthors = await rankCandidateAuthors(
    selectedCandidates.slice(0, 5),
    userProfile,
    {
      genres: ["fantasy", "mystery"],
      themes: ["magic", "friendship"],
    },
  );

  console.log("\nRANKED AUTHORS:");
  console.log("Successfully ranked:", rankedAuthors.length);

  console.table(
    rankedAuthors.map((author, index) => ({
      rank: index + 1,
      name: author.candidate.name,
      matchedGenres: author.match.matchedGenres.join(", "),
      matchedThemes: author.match.matchedThemes.join(", "),
      finalScore: author.recommendationScore.finalScore,
    })),
  );

  // ==========================================
  // 6. SELECT FAMILIAR AND NEW AUTHORS
  // ==========================================

  const favoriteAuthors = [
    {
      authorKey: "OL1394865A",
      name: "Brandon Sanderson",
    },
    {
      authorKey: "OL26320A",
      name: "J.R.R. Tolkien",
    },
  ];

  const today = new Date().toISOString().slice(0, 10);

  // Temporary test data representing yesterday's discoveries.

  const previousNewAuthorKeys = [
    "OL2801083A",
  ];

  const selectedAuthors = selectAuthorSpotlightAuthors(
    favoriteAuthors,
    rankedAuthors,
    previousNewAuthorKeys,
    today,
  );

  console.log("\nAUTHOR SPOTLIGHT SELECTION:");
  console.log("Selected authors:", selectedAuthors.length);

  console.table(
    selectedAuthors.map((author) => ({
      name: author.name,
      isFavorite: author.isFavorite,
      score: author.score,
      matchedGenres: author.matchedGenres.join(", "),
      matchedThemes: author.matchedThemes.join(", "),
    })),
  );

  // ==========================================
  // 7. HYDRATE AUTHOR RECOMMENDATIONS
  // ==========================================

  console.log("\nHYDRATING AUTHOR RECOMMENDATIONS...");

  const hydratedAuthors = await Promise.all(
    selectedAuthors.map((author) =>
      hydrateAuthorRecommendation(
        author,
        author.matchedGenres,
        author.matchedThemes,
      ),
    ),
  );

  console.log("\nHYDRATED AUTHOR RECOMMENDATIONS:");

  console.table(
    hydratedAuthors.map((author) => ({
      name: author.name,
      isFavorite: author.isFavorite,
      hasPhoto: Boolean(author.photoUrl),
      hasBio: Boolean(author.bio),
      featuredBook:
        author.featuredBook?.title ?? "Unavailable",
      reason: author.recommendationReason,
      score: author.score,
    })),
  );

  // ==========================================
  // 8. FINAL VALIDATION
  // ==========================================

  console.log("\nFINAL VALIDATION:");

  console.log(
    "Selection contains no duplicate authors:",
    new Set(
      selectedAuthors.map((author) => author.authorKey),
    ).size === selectedAuthors.length,
  );

  console.log(
    "Hydration count matches selection:",
    hydratedAuthors.length === selectedAuthors.length,
  );

  console.log(
    "All recommendations have names:",
    hydratedAuthors.every((author) => Boolean(author.name)),
  );

  console.log(
    "All recommendations have recommendation reasons:",
    hydratedAuthors.every(
      (author) => Boolean(author.recommendationReason),
    ),
  );
}

test().catch((error) => {
  console.error("\nAUTHOR SPOTLIGHT TEST FAILED:");
  console.error(error);
});