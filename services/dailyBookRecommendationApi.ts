import { supabase } from "../lib/supabase";

import type { OpenLibraryBook } from "../types/book";

import {
  selectDailyRecommendation,
} from "./dailyBookRecommendation";

import type {
  BookRecommendationScore,
} from "./bookRecommendation";

// --------------------------------------------------
// 1. Types
// --------------------------------------------------

type FavoriteAuthor = {
  authorKey: string;
  name: string;
};

export type DailyBookRecommendation = {
  date: string;
  book: OpenLibraryBook;
  score: number;
  matchedGenres: string[];
  matchedAuthors: string[];
  recommendationReason: string;
};

type GetOrGenerateParams = {
  userId: string;
  books: OpenLibraryBook[];
  selectedGenres: string[];
  favoriteAuthors: FavoriteAuthor[];
  date: string;
  signal?: AbortSignal;
};

// --------------------------------------------------
// 2. Build preference signature
// --------------------------------------------------

export function buildDailyBookPreferenceSignature(
  selectedGenres: string[],
  favoriteAuthors: FavoriteAuthor[],
): string {
  const normalize = (values: string[]) =>
    [...new Set(values.map((value) => value.trim().toLowerCase()))]
      .sort();

  return JSON.stringify({
    genres: normalize(selectedGenres),
    authors: normalize(
      favoriteAuthors.map((author) => author.authorKey),
    ),
  });
}

// --------------------------------------------------
// 3. Generate recommendation reason
// --------------------------------------------------

export function buildBookRecommendationReason(
  result: BookRecommendationScore,
): string {
  const { matchedGenres, matchedAuthors } = result;

  if (matchedAuthors.length > 0 && matchedGenres.length > 0) {
    return `We thought you might enjoy this because it matches your interest in ${matchedGenres.join(", ")} and features an author you love.`;
  }

  if (matchedAuthors.length > 0) {
    return "We selected this book because it's written by one of your favourite authors.";
  }

  if (matchedGenres.length > 0) {
    return `We selected this book based on your interest in ${matchedGenres.join(", ")}.`;
  }

  return "Here's something new for you to discover. We hope you enjoy it!";
}

// --------------------------------------------------
// 4. Retrieve today's saved recommendation
// --------------------------------------------------

export async function getSavedDailyRecommendation(
  userId: string,
  date: string,
  preferenceSignature: string,
): Promise<DailyBookRecommendation | null> {
  const { data, error } = await supabase
    .from("user_daily_recommendations")
    .select("recommendation_date, preference_signature, book, recommendation_reason")
    .eq("user_id", userId)
    .eq("recommendation_date", date)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  if (!data) {
    return null;
  }

  if (data.preference_signature !== preferenceSignature) {
    return null;
  }

  const saved = data.book as {
  book: OpenLibraryBook;
  score: number;
  matchedGenres: string[];
  matchedAuthors: string[];
};

return {
  book: saved.book,
  score: saved.score,
  matchedGenres: saved.matchedGenres,
  matchedAuthors: saved.matchedAuthors,
  date: data.recommendation_date,
  recommendationReason: data.recommendation_reason,
};
}

// --------------------------------------------------
// 5. Save today's recommendation
// --------------------------------------------------

export async function saveDailyRecommendation(
  userId: string,
  preferenceSignature: string,
  recommendation: DailyBookRecommendation,
): Promise<void> {
  const { error } = await supabase
    .from("user_daily_recommendations")
    .upsert(
      {
        user_id: userId,
        recommendation_date: recommendation.date,
        preference_signature: preferenceSignature,
        book: {
          book: recommendation.book,
          score: recommendation.score,
          matchedGenres: recommendation.matchedGenres,
          matchedAuthors: recommendation.matchedAuthors,
        },
        recommendation_reason: recommendation.recommendationReason,
      },
      {
        onConflict: "user_id,recommendation_date",
      },
    );

  if (error) {
    throw new Error(error.message);
  }
}

// --------------------------------------------------
// 6. Retrieve yesterday's recommendation
// --------------------------------------------------

export async function getPreviousRecommendedBookKey(
  userId: string,
  currentDate: string,
): Promise<string | null> {
  const previousDate = new Date(`${currentDate}T00:00:00.000Z`);

  previousDate.setUTCDate(previousDate.getUTCDate() - 1);

  const previousDateString = previousDate.toISOString().split("T")[0];

  const { data, error } = await supabase
    .from("user_daily_recommendations")
    .select("book")
    .eq("user_id", userId)
    .eq("recommendation_date", previousDateString)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  if (!data) {
    return null;
  }

  const previousRecommendation = data.book as {
    book?: OpenLibraryBook;
  };

  return previousRecommendation.book?.key ?? null;
}

// --------------------------------------------------
// 7. Get or generate today's recommendation
// --------------------------------------------------

export async function getOrGenerateDailyRecommendation({
  userId,
  books,
  selectedGenres,
  favoriteAuthors,
  date,
  signal,
}: GetOrGenerateParams): Promise<DailyBookRecommendation> {

  const preferenceSignature =
    buildDailyBookPreferenceSignature(
      selectedGenres,
      favoriteAuthors,
    );

  // Check for an existing recommendation.
  const savedRecommendation =
    await getSavedDailyRecommendation(
      userId,
      date,
      preferenceSignature,
    );

  if (signal?.aborted) {
    throw new Error("Daily recommendation generation was cancelled");
  }

  if (savedRecommendation) {
    return savedRecommendation;
  }

  // Retrieve yesterday's recommendation.
  const previousBookKey =
    await getPreviousRecommendedBookKey(userId, date);

  if (signal?.aborted) {
    throw new Error("Daily recommendation generation was cancelled");
  }

  // Select a new recommendation.
  const selected = selectDailyRecommendation({
    books,
    selectedGenres,
    favoriteAuthors: favoriteAuthors.map((author) => author.name),
    previousBookKey,
  });

  if (!selected) {
    throw new Error("No books available for today's recommendation");
  }

  const recommendation: DailyBookRecommendation = {
    date,
    book: selected.book,
    score: selected.score,
    matchedGenres: selected.matchedGenres,
    matchedAuthors: selected.matchedAuthors,
    recommendationReason:
      buildBookRecommendationReason(selected),
  };

  if (signal?.aborted) {
    throw new Error("Daily recommendation generation was cancelled");
  }

  // Save today's recommendation.
  await saveDailyRecommendation(
    userId,
    preferenceSignature,
    recommendation,
  );

  return recommendation;
}