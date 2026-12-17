import { selectDailyRecommendation } from "../services/dailyBookRecommendation";

import type { OpenLibraryBook } from "../types/book";

const books: OpenLibraryBook[] = [
  {
    key: "/works/1",
    title: "The Fantasy Kingdom",
    author_name: ["J. R. R. Tolkien"],
    subject: ["Fantasy"],
    cover_i: 123,
  },
  {
    key: "/works/2",
    title: "The Mystery Case",
    author_name: ["Agatha Christie"],
    subject: ["Mystery"],
    cover_i: 456,
  },
  {
    key: "/works/3",
    title: "The Forgotten World",
    author_name: ["Brandon Sanderson"],
    subject: ["Fantasy"],
  },
];

const result = selectDailyRecommendation({
  books,
  selectedGenres: ["fantasy", "mystery"],
  favoriteAuthors: ["Agatha Christie"],
  previousBookKey: "/works/2",
});

console.log("\nTODAY'S RECOMMENDATION:\n");

if (result) {
  console.log({
    title: result.book.title,
    score: result.score,
    matchedGenres: result.matchedGenres,
    matchedAuthors: result.matchedAuthors,
  });
} else {
  console.log("No recommendation available.");
}