import {
  calculateBookRecommendationScores,
} from "./bookRecommendation";

import type {
  BookRecommendationScore,
} from "./bookRecommendation";

import type {
  OpenLibraryBook,
} from "../types/book";

type SelectDailyRecommendationParams = {
  books: OpenLibraryBook[];
  selectedGenres: string[];
  favoriteAuthors: string[];
  previousBookKey?: string | null;
};

export function selectDailyRecommendation({
  books,
  selectedGenres,
  favoriteAuthors,
  previousBookKey,
}: SelectDailyRecommendationParams): BookRecommendationScore | null {

  const rankedBooks = calculateBookRecommendationScores({
    books,
    selectedGenres,
    favoriteAuthors,
  });

  if (rankedBooks.length === 0) {
    return null;
  }

  const freshBooks = rankedBooks.filter(
    (result) => result.book.key !== previousBookKey
  );

  return freshBooks[0] ?? rankedBooks[0];
}