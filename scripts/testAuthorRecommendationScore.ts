import { calculateAuthorRecommendationScore } from "../services/authorDiscovery";

function testAuthorRecommendationScore() {
  const interestMatch = {
    matchedGenres: ["fantasy"],
    matchedThemes: ["magic"],
    genreMatchScore: 1 / 3,
    authorInterestMatchScore: 1,
  };

  const recommendedBookOverlapScore = 0.75;
  const catalogueDepthScore = 0.8;

  const result = calculateAuthorRecommendationScore(
    interestMatch,
    recommendedBookOverlapScore,
    catalogueDepthScore,
  );

  console.log("\nFINAL AUTHOR RECOMMENDATION SCORE:");
  console.log(JSON.stringify(result, null, 2));
}

testAuthorRecommendationScore();