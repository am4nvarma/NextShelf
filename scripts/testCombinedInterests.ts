import { combineAuthorInterests } from "../services/authorDiscovery";

const authorA = [
  { name: "fantasy", category: "genre" as const, frequency: 10, score: 1 },
  { name: "adventure", category: "genre" as const, frequency: 7, score: 0.7 },
  { name: "magic", category: "theme" as const, frequency: 10, score: 1 },
];

const authorB = [
  { name: "fantasy", category: "genre" as const, frequency: 8, score: 0.8 },
  { name: "adventure", category: "genre" as const, frequency: 9, score: 0.9 },
];

const authorC = [
  { name: "mystery", category: "genre" as const, frequency: 10, score: 1 },
];

const combined = combineAuthorInterests([
  authorA,
  authorB,
  authorC,
]);

console.log("COMBINED AUTHOR INTEREST PROFILE:");
console.table(combined.interests);

console.log("Source authors:", combined.sourceAuthorCount);