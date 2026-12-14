const testCases = [
  {
    name: "Fantasy author",
    genreMatchScore: 0.8,
    authorInterestMatchScore: 0.5,
    bookOverlap: 0.2,
  },
  {
    name: "Theme-matched author",
    genreMatchScore: 0,
    authorInterestMatchScore: 0.6,
    bookOverlap: 0,
  },
  {
    name: "Book-overlap author",
    genreMatchScore: 0,
    authorInterestMatchScore: 0,
    bookOverlap: 0.4,
  },
  {
    name: "Unrelated popular author",
    genreMatchScore: 0,
    authorInterestMatchScore: 0,
    bookOverlap: 0,
  },
];

console.log("\nAUTHOR RELEVANCE FILTER:");

for (const author of testCases) {
  const isRelevant =
    author.genreMatchScore > 0 ||
    author.authorInterestMatchScore > 0 ||
    author.bookOverlap > 0;

  console.log({
    author: author.name,
    result: isRelevant ? "KEEP" : "REJECT",
  });
}