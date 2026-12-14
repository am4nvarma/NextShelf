import {
  calculateRecommendedBookOverlap,
  getCandidateAuthorProfile,
} from "../services/authorDiscovery";

async function testRecommendedBookOverlap() {
  try {
    const recommendedInterests = {
      genres: ["fantasy", "romance"],
      themes: ["magic", "friendship"],
    };

    const candidateProfile = await getCandidateAuthorProfile(
      "OL2801083A",
      "Joe Abercrombie",
    );

    const overlap = calculateRecommendedBookOverlap(
      recommendedInterests,
      candidateProfile,
    );

    console.log("\nRECOMMENDED BOOK OVERLAP:");
    console.log("Candidate:", candidateProfile.name);
    console.log("Recommended interests:", recommendedInterests);
    console.log("Overlap score:", overlap);
    console.log("Overlap percentage:", `${(overlap * 100).toFixed(1)}%`);

  } catch (error) {
    console.error("Recommended book overlap test failed:", error);
  }
}

testRecommendedBookOverlap();