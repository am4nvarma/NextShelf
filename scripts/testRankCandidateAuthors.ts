import {
  discoverAuthorsFromBooks,
  mergeAuthorCandidates,
  excludeFavoriteAuthors,
  combineAuthorInterests,
  buildUserAuthorInterestProfile,
  rankCandidateAuthors,
} from "../services/authorDiscovery";

async function testRankCandidateAuthors() {
  try {
    // 1. Discover authors through different genres.
    const [fantasyAuthors, mysteryAuthors] = await Promise.all([
      discoverAuthorsFromBooks("fantasy", "genre"),
      discoverAuthorsFromBooks("mystery", "genre"),
    ]);

    // 2. Merge duplicate candidates.
    const mergedCandidates = mergeAuthorCandidates([
      fantasyAuthors,
      mysteryAuthors,
    ]);

    // 3. Exclude existing favourite authors.
    const candidates = excludeFavoriteAuthors(
      mergedCandidates,
      ["OL1394865A", "OL26320A"],
    );

    // 4. Create a sample user interest profile.
    const combinedInterests = combineAuthorInterests([
      [
        {
          name: "fantasy",
          category: "genre",
          frequency: 5,
          score: 1,
        },
        {
          name: "adventure",
          category: "genre",
          frequency: 3,
          score: 0.6,
        },
        {
          name: "magic",
          category: "theme",
          frequency: 2,
          score: 0.4,
        },
      ],
    ]);

    const userProfile = buildUserAuthorInterestProfile(
      ["fantasy", "romance", "mystery"],
      combinedInterests,
    );

    // 5. Sample interests from recommended books.
    const recommendedInterests = {
      genres: ["fantasy", "romance"],
      themes: ["magic", "friendship"],
    };

    // 6. Rank the first five candidates for this test.
    const rankedAuthors = await rankCandidateAuthors(
      candidates.slice(0, 5),
      userProfile,
      recommendedInterests,
    );

    console.log("\nRANKED AUTHOR RESULTS:");
    console.log("Candidates tested:", 5);
    console.log("Successfully ranked:", rankedAuthors.length);

    console.table(
      rankedAuthors.map((author, index) => ({
        rank: index + 1,
        name: author.candidate.name,
        genres: author.profile.genres.join(", "),
        matchedGenres: author.match.matchedGenres.join(", "),
        matchedThemes: author.match.matchedThemes.join(", "),
        finalScore: author.recommendationScore.finalScore,
      })),
    );

  } catch (error) {
    console.error("Author ranking test failed:", error);
  }
}

testRankCandidateAuthors();