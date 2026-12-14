import {
  buildUserAuthorInterestProfile,
  getAuthorDiscoveryInterests,
} from "../services/authorDiscovery";

import type {
  CombinedAuthorInterestProfile,
} from "../types/author";

const authorInterests: CombinedAuthorInterestProfile = {
  sourceAuthorCount: 2,
  interests: [
    { name: "magic", category: "theme", frequency: 2, score: 1 },
    { name: "fantasy", category: "genre", frequency: 2, score: 0.9 },
    { name: "adventure", category: "genre", frequency: 1, score: 0.7 },
    { name: "friendship", category: "theme", frequency: 1, score: 0.6 },
    { name: "mystery", category: "genre", frequency: 1, score: 0.5 },
  ],
};

const userProfile = buildUserAuthorInterestProfile(
  ["Fantasy", "Mystery", "Romance"],
  authorInterests,
);

const result = getAuthorDiscoveryInterests(userProfile);

console.log("DISCOVERY INTERESTS:");
console.table(result);

console.log("Total:", result.length);