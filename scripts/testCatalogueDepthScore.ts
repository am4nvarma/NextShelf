import { calculateCatalogueDepthScore } from "../services/authorDiscovery";

function testCatalogueDepthScore() {
  const testCases = [0, 1, 2, 3, 5, 6, 10, 11, 17, 20, 21, 50];

  console.log("\nCATALOGUE DEPTH SCORE:");

  for (const worksCount of testCases) {
    const score = calculateCatalogueDepthScore(worksCount);

    console.log({
      worksAnalysed: worksCount,
      score,
      percentage: `${(score * 100).toFixed(0)}%`,
    });
  }
}

testCatalogueDepthScore();