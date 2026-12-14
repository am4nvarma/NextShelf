import { 
  combineAuthorInterests,
  buildUserAuthorInterestProfile,
  searchAuthorsByInterest,  
  discoverAuthorsFromBooks,
  mergeAuthorCandidates, 
  excludeFavoriteAuthors, 
} from "../services/authorDiscovery";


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

const userProfile = buildUserAuthorInterestProfile(
  ["Fantasy", "Romance", "Mystery", "Fantasy"],
  combined,
);

console.log("\nUSER AUTHOR INTEREST PROFILE:");
console.log(JSON.stringify(userProfile, null, 2));

console.log("COMBINED AUTHOR INTEREST PROFILE:");
console.table(combined.interests);

console.log("Source authors:", combined.sourceAuthorCount);

async function testAuthorSearch() {
  try {
    const authors = await searchAuthorsByInterest("fantasy");

    console.log("\nFANTASY AUTHOR SEARCH:");
    console.table(authors.slice(0, 10));
  } catch (error) {
    console.error("Author search failed:", error);
  }
}

testAuthorSearch();

async function testBookBasedAuthorDiscovery() {
  try {
    const authors = await discoverAuthorsFromBooks(
  "fantasy",
  "genre",
);

    console.log("\nAUTHORS DISCOVERED THROUGH FANTASY BOOKS:");
    console.table(authors.slice(0, 15));
    console.log("Total author entries:", authors.length);
  } catch (error) {
    console.error("Book-based discovery failed:", error);
  }
}

testBookBasedAuthorDiscovery();

async function testMultipleInterestDiscovery() {
  try {
    const [fantasyAuthors, mysteryAuthors] = await Promise.all([
      discoverAuthorsFromBooks("fantasy", "genre"),
      discoverAuthorsFromBooks("mystery", "genre"),
    ]);

    const mergedAuthors = mergeAuthorCandidates([
      fantasyAuthors,
      mysteryAuthors,
    ]);

    console.log("\nMERGED AUTHOR DISCOVERY:");

    console.table(
      mergedAuthors.slice(0, 20).map((author) => ({
        name: author.name,
        genres: author.matchedGenres.join(", "),
        themes: author.matchedThemes.join(", "),
        sources: author.discoverySources.join(", "),
      })),
    );

    console.log("Fantasy candidates:", fantasyAuthors.length);
    console.log("Mystery candidates:", mysteryAuthors.length);
    console.log("Unique merged candidates:", mergedAuthors.length);
  } catch (error) {
    console.error("Multiple interest discovery failed:", error);
  }
}

testMultipleInterestDiscovery();

async function testFavoriteAuthorExclusion() {
  try {
    const [fantasyAuthors, mysteryAuthors] = await Promise.all([
      discoverAuthorsFromBooks("fantasy", "genre"),
      discoverAuthorsFromBooks("mystery", "genre"),
    ]);

    const mergedAuthors = mergeAuthorCandidates([
      fantasyAuthors,
      mysteryAuthors,
    ]);

    // Temporary test favourites.
    const favoriteAuthorKeys = [
      "OL1394865A", // Brandon Sanderson
      "OL26320A",   // J.R.R. Tolkien
    ];

    const newAuthors = excludeFavoriteAuthors(
      mergedAuthors,
      favoriteAuthorKeys,
    );

    console.log("\nFAVORITE AUTHOR EXCLUSION:");

    console.log("Before exclusion:", mergedAuthors.length);
    console.log("After exclusion:", newAuthors.length);

    console.log(
      "Remaining favourite authors:",
      newAuthors.filter((author) =>
        favoriteAuthorKeys.includes(author.authorKey),
      ),
    );

    console.table(
      newAuthors.slice(0, 10).map((author) => ({
        name: author.name,
        authorKey: author.authorKey,
      })),
    );
  } catch (error) {
    console.error("Favorite exclusion test failed:", error);
  }
}

testFavoriteAuthorExclusion();