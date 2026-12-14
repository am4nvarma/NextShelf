import { getCandidateAuthorProfile } from "../services/authorDiscovery";

async function testCandidateProfile() {
  try {
    const profile = await getCandidateAuthorProfile(
      "OL2801083A",
      "Joe Abercrombie",
    );

    console.log("\nCANDIDATE AUTHOR PROFILE:");
    console.log(JSON.stringify(profile, null, 2));

  } catch (error) {
    console.error("Candidate profile test failed:", error);
  }
}

testCandidateProfile();