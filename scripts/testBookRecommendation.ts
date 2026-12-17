import { calculateBookRecommendationScores } from "../services/bookRecommendation";

import type { OpenLibraryBook } from "../types/book";

const books: OpenLibraryBook[] = [
  {
    key: "/works/1",
    title: "The Fantasy Kingdom",
    author_name: ["J. R. R. Tolkien"],
    subject: ["Fantasy", "Adventure"],
    cover_i: 123,
  },
  {
    key: "/works/2",
    title: "The Mystery Case",
    author_name: ["Agatha Christie"],
    subject: ["Mystery", "Detective fiction"],
    cover_i: 456,
  },
  {
    key: "/works/3",
    title: "The Forgotten World",
    author_name: ["Brandon Sanderson"],
    subject: ["Fantasy", "Magic"],
  },
  {
    key: "/works/4",
    title: "The Romance Story",
    author_name: ["Jane Austen"],
    subject: ["Romance"],
    cover_i: 789,
  },
];

const results = calculateBookRecommendationScores({
  books,
  selectedGenres: ["fantasy", "mystery"],
  favoriteAuthors: ["Agatha Christie"],
});

console.log("\nBOOK RECOMMENDATION RANKINGS:\n");

console.table(
  results.map((result, index) => ({
    rank: index + 1,
    title: result.book.title,
    score: result.score,
    matchedGenres: result.matchedGenres.join(", "),
    matchedAuthors: result.matchedAuthors.join(", "),
  }))
);