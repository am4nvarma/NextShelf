import {
  buildUserAuthorInterestProfile,
  combineAuthorInterests,
  getCandidateAuthorProfile,
  calculateAuthorInterestMatch,
} from "../services/authorDiscovery";

async function testAuthorInterestMatch() {
  try {
    // Simulate interests inferred from favourite authors.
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

    const candidateProfile = await getCandidateAuthorProfile(
      "OL2801083A",
      "Joe Abercrombie",
    );

    const match = calculateAuthorInterestMatch(
      userProfile,
      candidateProfile,
    );

    console.log("\nAUTHOR INTEREST MATCH:");
    console.log(JSON.stringify(match, null, 2));

  } catch (error) {
    console.error("Author interest match test failed:", error);
  }
}

testAuthorInterestMatch();