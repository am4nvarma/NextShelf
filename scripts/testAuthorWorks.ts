import {
  getAuthorSubjectProfile,
  classifyAuthorSubjects,
  getWeightedAuthorInterests,
} from "../services/authorDiscovery";

async function testAuthorClassification() {
  try {
    const profile = await getAuthorSubjectProfile("OL23919A");

    const classification = classifyAuthorSubjects(profile);
    const weightedInterests = getWeightedAuthorInterests(profile);

    console.log("\nWEIGHTED AUTHOR INTERESTS:");
    console.table(weightedInterests);

    console.log("\nRAW AUTHOR SUBJECTS:");
    console.table(profile.subjects.slice(0, 20));

    console.log("\nCLASSIFIED AUTHOR PROFILE:");
    console.log(JSON.stringify(classification, null, 2));
  } catch (error) {
    console.error("Author classification test failed:", error);
  }
}

testAuthorClassification();
