import { supabase } from "../lib/supabase";

import type {
  AuthorRecommendation,
  AuthorSpotlightData,
  RecommendedBookInterest,
} from "../types/author";

import { generateAuthorSpotlight } from "./authorDiscovery";

// --------------------------------------------------
// 1. Build a preference signature
// --------------------------------------------------

export function buildAuthorSpotlightPreferenceSignature(
  selectedGenres: string[],
  selectedAuthors: string[],
): string {
  const normalize = (values: string[]) =>
    [...new Set(values.map((value) => value.trim().toLowerCase()))].sort();

  return JSON.stringify({
    genres: normalize(selectedGenres),
    authors: normalize(selectedAuthors),
  });
}

// --------------------------------------------------
// 2. Retrieve today's saved Author Spotlight
// --------------------------------------------------

export async function getSavedAuthorSpotlight(
  userId: string,
  date: string,
  preferenceSignature: string,
): Promise<AuthorSpotlightData | null> {
  const { data, error } = await supabase
    .from("user_author_spotlights")
    .select("spotlight_date, preference_signature, authors")
    .eq("user_id", userId)
    .eq("spotlight_date", date)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  if (!data) {
    return null;
  }

  // Preferences changed since this spotlight was generated.
  if (data.preference_signature !== preferenceSignature) {
    return null;
  }

  return {
    date: data.spotlight_date,
    authors: data.authors as AuthorRecommendation[],
  };
}

// --------------------------------------------------
// 3. Save or update today's Author Spotlight
// --------------------------------------------------

export async function saveAuthorSpotlight(
  userId: string,
  preferenceSignature: string,
  spotlight: AuthorSpotlightData,
): Promise<void> {
  const { error } = await supabase.from("user_author_spotlights").upsert(
    {
      user_id: userId,
      spotlight_date: spotlight.date,
      preference_signature: preferenceSignature,
      authors: spotlight.authors,
    },
    {
      onConflict: "user_id,spotlight_date",
    },
  );

  if (error) {
    throw new Error(error.message);
  }
}

// --------------------------------------------------
// 4. Retrieve yesterday's new authors
// --------------------------------------------------

export async function getPreviousNewAuthorKeys(
  userId: string,
  currentDate: string,
): Promise<string[]> {
  const previousDate = new Date(`${currentDate}T00:00:00.000Z`);

  previousDate.setUTCDate(previousDate.getUTCDate() - 1);

  const previousDateString = previousDate.toISOString().split("T")[0];

  const { data, error } = await supabase
    .from("user_author_spotlights")
    .select("authors")
    .eq("user_id", userId)
    .eq("spotlight_date", previousDateString)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  if (!data) {
    return [];
  }

  const previousAuthors = data.authors as AuthorRecommendation[];

  return previousAuthors
    .filter((author) => !author.isFavorite)
    .map((author) => author.authorKey);
}

type FavoriteAuthor = {
  authorKey: string;
  name: string;
};

type GetOrGenerateAuthorSpotlightParams = {
  userId: string;
  selectedGenres: string[];
  favoriteAuthors: FavoriteAuthor[];
  recommendedInterests: RecommendedBookInterest;
  date: string;
  signal?: AbortSignal;
};

export async function getOrGenerateAuthorSpotlight({
  userId,
  selectedGenres,
  favoriteAuthors,
  recommendedInterests,
  date,
  signal,
}: GetOrGenerateAuthorSpotlightParams): Promise<AuthorSpotlightData> {

  // 1. Build a signature from current preferences.
  const preferenceSignature =
    buildAuthorSpotlightPreferenceSignature(
      selectedGenres,
      favoriteAuthors.map((author) => author.authorKey),
    );

  // 2. Check whether today's recommendations already exist.
  const savedSpotlight = await getSavedAuthorSpotlight(
    userId,
    date,
    preferenceSignature,
  );

  if (signal?.aborted) {
    throw new Error("Author Spotlight generation was cancelled");
  }

  // 3. Return saved recommendations if still valid.
  if (savedSpotlight) {
    return savedSpotlight;
  }

  // 4. Retrieve yesterday's new authors.
  const previousNewAuthorKeys = await getPreviousNewAuthorKeys(
    userId,
    date,
  );

  if (signal?.aborted) {
    throw new Error("Author Spotlight generation was cancelled");
  }

  // 5. Generate fresh recommendations.
  const spotlight = await generateAuthorSpotlight(
    selectedGenres,
    favoriteAuthors,
    recommendedInterests,
    previousNewAuthorKeys,
    date,
    signal,
  );

  if (signal?.aborted) {
    throw new Error("Author Spotlight generation was cancelled");
  }

  // 6. Save today's recommendations.
  await saveAuthorSpotlight(
    userId,
    preferenceSignature,
    spotlight,
  );

  return spotlight;
}
