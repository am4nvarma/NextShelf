import { getAuthorWorks, getAuthorDetails } from "./bookApi";

import type {
  AuthorSubjectProfile,
  AuthorSubjectClassification,
  WeightedAuthorInterest,
  CombinedAuthorInterestProfile,
  UserAuthorInterestProfile,
  AuthorCandidate,
  CandidateAuthorProfile,
  AuthorInterestMatch,
  RecommendedBookInterest,
  AuthorRecommendationScore,
  RankedAuthor,
  AuthorSpotlightSelection,
  AuthorRecommendation,
  FeaturedAuthorBook,
  AuthorWorksResponse,
  AuthorDiscoveryInterest,
  AuthorSpotlightData,
} from "../types/author";

import type { OpenLibraryBook } from "../types/book";

const GENRE_ALIASES: Record<string, string> = {
  fantasy: "fantasy",
  "fantasy fiction": "fantasy",
  adventure: "adventure",
  "adventure fiction": "adventure",
  mystery: "mystery",
  "detective fiction": "mystery",
  romance: "romance",
  "romance fiction": "romance",
  horror: "horror",
  thriller: "thriller",
  "science fiction": "science fiction",
  "historical fiction": "historical fiction",

  "fantasy & magic": "fantasy",
  "fiction, fantasy, general": "fantasy",
  "english fantasy fiction": "fantasy",
  "novela fantástica": "fantasy",
  "roman fantastique": "fantasy",
  "action & adventure": "adventure",
  "adventure and adventurers, fiction": "adventure",
  "fiction, action & adventure": "adventure",
  "bengali detective and mystery stories": "mystery",
  "science fiction & fantasy": "fantasy",
};

const THEME_ALIASES: Record<string, string> = {
  // Magic and supernatural
  magic: "magic",
  magia: "magic",
  magos: "magic",
  magi: "magic",
  magie: "magic",
  wizards: "magic",
  wizard: "magic",
  sorcerers: "magic",
  sorciers: "magic",
  hechiceros: "magic",
  witches: "witchcraft",
  witchcraft: "witchcraft",
  sorcellerie: "witchcraft",
  supernatural: "supernatural",
  ghosts: "supernatural",
  vampires: "supernatural",

  // Relationships and personal development
  friendship: "friendship",
  freundschaft: "friendship",
  family: "family",
  "interpersonal relations": "relationships",
  "teacher-student relationships": "relationships",
  "coming of age": "coming of age",
  adolescence: "coming of age",

  // Conflict and morality
  "good and evil": "good and evil",
  hate: "conflict",
  "challenges and overcoming obstacles": "overcoming challenges",

  // Fantasy elements
  monsters: "monsters",
  "mythical animals": "mythical creatures",
  alchemy: "alchemy",

  // Other narrative themes
  cleverness: "cleverness",
  orphans: "family and belonging",
  "orphans & foster homes": "family and belonging",
  "foster homes": "family and belonging",
  "school life": "school life",

  "magic in fiction": "magic",
  "magic, fiction": "magic",
  "magic - fiction": "magic",
  "witches in fiction": "witchcraft",
  "witchcraft, fiction": "witchcraft",
  "witches and warlocks": "witchcraft",
  "friendship, fiction": "friendship",
  "coming of age - fiction": "coming of age",
  "school stories": "school life",
  "good and evil -- juvenile drama": "good and evil",
  "mythical creatures": "mythical creatures",
};

function normalizeSubject(subject: string): string {
  return subject.trim().toLowerCase().replace(/\s+/g, " ");
}

type SubjectCategory = "genre" | "theme" | "audience" | "ignored" | "unknown";

function classifySubject(subject: string): SubjectCategory {
  const normalized = normalizeSubject(subject);

  if (GENRE_ALIASES[normalized]) {
    return "genre";
  }

  if (THEME_ALIASES[normalized]) {
    return "theme";
  }

  if (
    normalized.includes("juvenile fiction") ||
    normalized.includes("teen fiction") ||
    normalized.includes("young adult") ||
    normalized.includes("children's fiction") ||
    normalized.includes("juvenile literature")
  ) {
    return "audience";
  }

  // Metadata that doesn't help identify an author's writing interests
  if (
    normalized.includes("fictitious character") ||
    normalized.includes("fictional character") ||
    normalized.includes("imaginary organization") ||
    normalized.includes("imaginary place") ||
    normalized.includes("reading level") ||
    normalized.includes("bestseller") ||
    normalized.includes("award:") ||
    normalized.includes("language materials") ||
    normalized.includes("translations") ||
    normalized.includes("nyt:") ||
    normalized.startsWith("series:")
  ) {
    return "ignored";
  }

  return "unknown";
}

export function extractRecommendedBookInterests(
  books: OpenLibraryBook[],
): RecommendedBookInterest {
  const genres = new Set<string>();
  const themes = new Set<string>();

  for (const book of books) {
    if (!book.subject) continue;

    for (const subject of book.subject) {
      const normalized = normalizeSubject(subject);
      const category = classifySubject(subject);

      if (category === "genre") {
        genres.add(GENRE_ALIASES[normalized]);
      }

      if (category === "theme") {
        themes.add(THEME_ALIASES[normalized]);
      }
    }
  }

  return {
    genres: [...genres],
    themes: [...themes],
  };
}

export async function getAuthorSubjectProfile(
  authorKey: string,
  signal?: AbortSignal,
): Promise<AuthorSubjectProfile> {
  const data = await getAuthorWorks(authorKey, signal, 50);

  const subjectCounts = new Map<string, number>();

  const worksWithSubjects = data.entries.filter(
    (work) => work.subjects && work.subjects.length > 0,
  );

  for (const work of worksWithSubjects) {
    const uniqueSubjects = new Set((work.subjects ?? []).map(normalizeSubject));

    for (const subject of uniqueSubjects) {
      if (!subject) continue;

      subjectCounts.set(subject, (subjectCounts.get(subject) ?? 0) + 1);
    }
  }

  const subjects = Array.from(subjectCounts.entries())
    .map(([subject, count]) => ({
      subject,
      count,
    }))
    .sort((a, b) => b.count - a.count);

  return {
    authorKey,
    subjects,
    worksAnalysed: worksWithSubjects.length,
  };
}

export function classifyAuthorSubjects(
  profile: AuthorSubjectProfile,
): AuthorSubjectClassification {
  const genres = new Set<string>();
  const themes = new Set<string>();
  const audience = new Set<string>();
  const ignored = new Set<string>();
  const unknown = new Set<string>();

  for (const item of profile.subjects) {
    const normalized = normalizeSubject(item.subject);
    const category = classifySubject(normalized);

    switch (category) {
      case "genre":
        genres.add(GENRE_ALIASES[normalized]);
        break;

      case "theme":
        themes.add(THEME_ALIASES[normalized]);
        break;

      case "audience":
        if (
          normalized.includes("juvenile") ||
          normalized.includes("children")
        ) {
          audience.add("juvenile");
        } else if (normalized.includes("teen")) {
          audience.add("teen");
        } else {
          audience.add("young adult");
        }
        break;

      case "ignored":
        ignored.add(normalized);
        break;

      case "unknown":
        unknown.add(normalized);
        break;
    }
  }

  return {
    genres: Array.from(genres),
    themes: Array.from(themes),
    audience: Array.from(audience),
    ignored: Array.from(ignored),
    unknown: Array.from(unknown),
  };
}

export function getWeightedAuthorInterests(
  profile: AuthorSubjectProfile,
): WeightedAuthorInterest[] {
  const interestCounts = new Map<
    string,
    {
      name: string;
      category: "genre" | "theme";
      frequency: number;
    }
  >();

  for (const item of profile.subjects) {
    const normalized = normalizeSubject(item.subject);
    const category = classifySubject(normalized);

    if (category !== "genre" && category !== "theme") {
      continue;
    }

    const name =
      category === "genre"
        ? GENRE_ALIASES[normalized]
        : THEME_ALIASES[normalized];

    const key = `${category}:${name}`;

    const existing = interestCounts.get(key);

    if (!existing || item.count > existing.frequency) {
      interestCounts.set(key, {
        name,
        category,
        frequency: item.count,
      });
    }
  }

  const interests = Array.from(interestCounts.values());

  const highestFrequency = Math.max(
    ...interests.map((interest) => interest.frequency),
    0,
  );

  return interests
    .map((interest) => ({
      ...interest,
      score:
        highestFrequency > 0
          ? Number((interest.frequency / highestFrequency).toFixed(2))
          : 0,
    }))
    .sort((a, b) => b.score - a.score);
}

export function combineAuthorInterests(
  authorProfiles: WeightedAuthorInterest[][],
): CombinedAuthorInterestProfile {
  const interestMap = new Map<
    string,
    {
      name: string;
      category: "genre" | "theme";
      totalScore: number;
      authorCount: number;
    }
  >();

  for (const profile of authorProfiles) {
    // Prevent one author from contributing twice to the same interest.
    const uniqueInterests = new Map<string, WeightedAuthorInterest>();

    for (const interest of profile) {
      const key = `${interest.category}:${interest.name}`;

      const existing = uniqueInterests.get(key);

      if (!existing || interest.score > existing.score) {
        uniqueInterests.set(key, interest);
      }
    }

    for (const interest of uniqueInterests.values()) {
      const key = `${interest.category}:${interest.name}`;

      const existing = interestMap.get(key);

      if (existing) {
        existing.totalScore += interest.score;
        existing.authorCount += 1;
      } else {
        interestMap.set(key, {
          name: interest.name,
          category: interest.category,
          totalScore: interest.score,
          authorCount: 1,
        });
      }
    }
  }

  const sourceAuthorCount = authorProfiles.length;

  const interests: WeightedAuthorInterest[] = Array.from(interestMap.values())
    .map((interest) => ({
      name: interest.name,
      category: interest.category,
      frequency: interest.authorCount,
      score:
        sourceAuthorCount > 0
          ? Number((interest.totalScore / sourceAuthorCount).toFixed(2))
          : 0,
    }))
    .sort((a, b) => b.score - a.score);

  return {
    interests,
    sourceAuthorCount,
  };
}

export function buildUserAuthorInterestProfile(
  selectedGenres: string[],
  authorInterests: CombinedAuthorInterestProfile,
): UserAuthorInterestProfile {
  const normalizedGenres = [
    ...new Set(selectedGenres.map((genre) => genre.trim().toLowerCase())),
  ];

  return {
    selectedGenres: normalizedGenres,
    authorInterests,
  };
}

export async function searchAuthorsByInterest(
  interest: string,
  signal?: AbortSignal,
): Promise<AuthorCandidate[]> {
  const url = `https://openlibrary.org/search/authors.json?q=${encodeURIComponent(
    interest,
  )}&limit=20`;

  const response = await fetch(url, { signal });

  if (!response.ok) {
    throw new Error(`Failed to search authors for: ${interest}`);
  }

  const data = await response.json();

  return (data.docs ?? [])
    .filter((author: any) => author.key && author.name)
    .map((author: any) => ({
      authorKey: author.key,
      name: author.name,
      matchedGenres: [],
      matchedThemes: [],
      discoverySources: [interest],
    }));
}

export async function discoverAuthorsFromBooks(
  interest: string,
  category: "genre" | "theme",
  signal?: AbortSignal,
): Promise<AuthorCandidate[]> {
  const url =
    `https://openlibrary.org/search.json` +
    `?subject=${encodeURIComponent(interest)}` +
    `&fields=author_key,author_name` +
    `&limit=50`;

  const response = await fetch(url, { signal });

  if (!response.ok) {
    throw new Error(`Failed to discover authors for: ${interest}`);
  }

  const data = await response.json();

  const candidates = new Map<string, AuthorCandidate>();

  for (const book of data.docs ?? []) {
    const authorKeys: string[] = book.author_key ?? [];
    const authorNames: string[] = book.author_name ?? [];

    for (let index = 0; index < authorKeys.length; index++) {
      const authorKey = authorKeys[index];
      const name = authorNames[index];

      if (!authorKey || !name) continue;

      const existing = candidates.get(authorKey);

      if (existing) {
        if (!existing.discoverySources.includes(interest)) {
          existing.discoverySources.push(interest);
        }

        const matchedList =
          category === "genre"
            ? existing.matchedGenres
            : existing.matchedThemes;

        if (!matchedList.includes(interest)) {
          matchedList.push(interest);
        }
      } else {
        candidates.set(authorKey, {
          authorKey,
          name,
          matchedGenres: category === "genre" ? [interest] : [],
          matchedThemes: category === "theme" ? [interest] : [],
          discoverySources: [interest],
        });
      }
    }
  }

  return Array.from(candidates.values());
}

export function mergeAuthorCandidates(
  candidateGroups: AuthorCandidate[][],
): AuthorCandidate[] {
  const authorMap = new Map<string, AuthorCandidate>();

  for (const group of candidateGroups) {
    for (const candidate of group) {
      const existing = authorMap.get(candidate.authorKey);

      if (existing) {
        // Merge matched genres.
        for (const genre of candidate.matchedGenres) {
          if (!existing.matchedGenres.includes(genre)) {
            existing.matchedGenres.push(genre);
          }
        }

        // Merge matched themes.
        for (const theme of candidate.matchedThemes) {
          if (!existing.matchedThemes.includes(theme)) {
            existing.matchedThemes.push(theme);
          }
        }

        // Merge discovery sources.
        for (const source of candidate.discoverySources) {
          if (!existing.discoverySources.includes(source)) {
            existing.discoverySources.push(source);
          }
        }
      } else {
        authorMap.set(candidate.authorKey, {
          ...candidate,
          matchedGenres: [...candidate.matchedGenres],
          matchedThemes: [...candidate.matchedThemes],
          discoverySources: [...candidate.discoverySources],
        });
      }
    }
  }

  return Array.from(authorMap.values());
}

export function excludeFavoriteAuthors(
  candidates: AuthorCandidate[],
  favoriteAuthorKeys: string[],
): AuthorCandidate[] {
  const favoriteKeys = new Set(
    favoriteAuthorKeys.map((key) =>
      key.replace("/authors/", "").trim().toLowerCase(),
    ),
  );

  return candidates.filter((candidate) => {
    const normalizedKey = candidate.authorKey
      .replace("/authors/", "")
      .trim()
      .toLowerCase();

    return !favoriteKeys.has(normalizedKey);
  });
}

export async function getCandidateAuthorProfile(
  authorKey: string,
  name: string,
  signal?: AbortSignal,
): Promise<CandidateAuthorProfile> {
  // 1. Fetch the author's works and their subjects.
  const subjectProfile = await getAuthorSubjectProfile(authorKey, signal);

  // 2. Classify raw subjects into genres, themes, etc.
  const classifiedProfile = classifyAuthorSubjects(subjectProfile);

  // 3. Calculate weighted interests.
  const weightedInterests = getWeightedAuthorInterests(subjectProfile);

  // 4. Return the candidate's complete interest profile.
  return {
    authorKey,
    name,
    genres: classifiedProfile.genres,
    themes: classifiedProfile.themes,
    weightedInterests,
    worksAnalysed: subjectProfile.worksAnalysed,
  };
}

export function calculateAuthorInterestMatch(
  userProfile: UserAuthorInterestProfile,
  candidateProfile: CandidateAuthorProfile,
): AuthorInterestMatch {
  const selectedGenres = new Set(
    userProfile.selectedGenres.map((genre) => genre.toLowerCase().trim()),
  );

  const matchedGenres = candidateProfile.genres.filter((genre) =>
    selectedGenres.has(genre.toLowerCase().trim()),
  );

  const favoriteInterests = userProfile.authorInterests.interests;
  const candidateInterests = candidateProfile.weightedInterests;

  const matchedFavoriteInterests = favoriteInterests.filter((interest) =>
    candidateInterests.some(
      (candidateInterest) =>
        candidateInterest.name === interest.name &&
        candidateInterest.category === interest.category,
    ),
  );

  const matchedThemes = matchedFavoriteInterests
    .filter((interest) => interest.category === "theme")
    .map((interest) => interest.name);

  const totalInterestWeight = favoriteInterests.reduce(
    (total, interest) => total + interest.score,
    0,
  );

  const matchedInterestWeight = matchedFavoriteInterests.reduce(
    (total, interest) => total + interest.score,
    0,
  );

  return {
    matchedGenres,
    matchedThemes,

    genreMatchScore:
      selectedGenres.size > 0 ? matchedGenres.length / selectedGenres.size : 0,

    authorInterestMatchScore:
      totalInterestWeight > 0 ? matchedInterestWeight / totalInterestWeight : 0,
  };
}

export function calculateRecommendedBookOverlap(
  recommendedInterests: RecommendedBookInterest,
  candidateProfile: CandidateAuthorProfile,
): number {
  const bookInterests = [
    ...recommendedInterests.genres,
    ...recommendedInterests.themes,
  ].map((interest) => interest.toLowerCase().trim());

  const candidateInterests = candidateProfile.weightedInterests.map(
    (interest) => interest.name.toLowerCase().trim(),
  );

  const uniqueBookInterests = [...new Set(bookInterests)];

  if (uniqueBookInterests.length === 0) {
    return 0;
  }

  const matchedInterests = uniqueBookInterests.filter((interest) =>
    candidateInterests.includes(interest),
  );

  return matchedInterests.length / uniqueBookInterests.length;
}

export function calculateCatalogueDepthScore(worksAnalysed: number): number {
  if (worksAnalysed <= 0) return 0;
  if (worksAnalysed <= 2) return 0.2;
  if (worksAnalysed <= 5) return 0.4;
  if (worksAnalysed <= 10) return 0.6;
  if (worksAnalysed <= 20) return 0.8;

  return 1;
}

export function calculateAuthorRecommendationScore(
  interestMatch: AuthorInterestMatch,
  recommendedBookOverlapScore: number,
  catalogueDepthScore: number,
): AuthorRecommendationScore {
  const weights = {
    genreMatch: 0.4,
    authorInterest: 0.35,
    recommendedBookOverlap: 0.15,
    catalogueDepth: 0.1,
  };

  const finalScore =
    interestMatch.genreMatchScore * weights.genreMatch +
    interestMatch.authorInterestMatchScore * weights.authorInterest +
    recommendedBookOverlapScore * weights.recommendedBookOverlap +
    catalogueDepthScore * weights.catalogueDepth;

  return {
    genreMatchScore: interestMatch.genreMatchScore,
    authorInterestMatchScore: interestMatch.authorInterestMatchScore,
    recommendedBookOverlapScore,
    catalogueDepthScore,
    finalScore: Number(finalScore.toFixed(4)),
  };
}

export function selectCandidatesForRanking(
  candidates: AuthorCandidate[],
  maxCandidates: number = 30,
): AuthorCandidate[] {
  return [...candidates]
    .sort((a, b) => {
      // Prioritise authors discovered through multiple interests.
      const aSourceCount = new Set(a.discoverySources).size;
      const bSourceCount = new Set(b.discoverySources).size;

      if (aSourceCount !== bSourceCount) {
        return bSourceCount - aSourceCount;
      }

      // Then prioritise authors matching more genres and themes.
      const aMatchCount =
        a.matchedGenres.length + a.matchedThemes.length;

      const bMatchCount =
        b.matchedGenres.length + b.matchedThemes.length;

      return bMatchCount - aMatchCount;
    })
    .slice(0, maxCandidates);
}

export async function rankCandidateAuthors(
  candidates: AuthorCandidate[],
  userProfile: UserAuthorInterestProfile,
  recommendedInterests: RecommendedBookInterest,
  signal?: AbortSignal,
): Promise<RankedAuthor[]> {
  const rankedAuthors: RankedAuthor[] = [];

  const batchSize = 5;

  for (let i = 0; i < candidates.length; i += batchSize) {
    const batch = candidates.slice(i, i + batchSize);

    const batchResults = await Promise.all(
      batch.map(async (candidate) => {
        try {
          // 1. Analyse candidate's works.
          const profile = await getCandidateAuthorProfile(
            candidate.authorKey,
            candidate.name,
            signal,
          );

          // 2. Compare candidate with user interests.
          const match = calculateAuthorInterestMatch(userProfile, profile);

          // 3. Calculate recommended-book overlap.
          const bookOverlap = calculateRecommendedBookOverlap(
            recommendedInterests,
            profile,
          );

          // 4. Calculate catalogue-depth score.
          const catalogueDepth = calculateCatalogueDepthScore(
            profile.worksAnalysed,
          );

          // 5. Calculate final recommendation score.
          const recommendationScore = calculateAuthorRecommendationScore(
            match,
            bookOverlap,
            catalogueDepth,
          );

          // 6. Exclude candidates with no meaningful interest match.
          const hasRelevantMatch =
            match.genreMatchScore > 0 ||
            match.authorInterestMatchScore > 0 ||
            bookOverlap > 0;

          if (!hasRelevantMatch) {
            return null;
          }

          return {
            candidate,
            profile,
            match,
            recommendationScore,
          } satisfies RankedAuthor;
        } catch (error) {
          // Stop the entire ranking process if it was cancelled.
          if (
            signal?.aborted ||
            (error instanceof Error && error.name === "AbortError")
          ) {
            throw error;
          }

          // Ignore individual author failures and continue ranking others.
          console.warn(`Unable to rank author: ${candidate.name}`, error);

          return null;
        }
      }),
    );

    rankedAuthors.push(
      ...batchResults.filter(
        (result): result is RankedAuthor => result !== null,
      ),
    );
  }

  // Highest recommendation score first.
  return rankedAuthors.sort(
    (a, b) =>
      b.recommendationScore.finalScore - a.recommendationScore.finalScore,
  );
}

type FavoriteAuthor = {
  authorKey: string;
  name: string;
};

export function selectAuthorSpotlightAuthors(
  favoriteAuthors: FavoriteAuthor[],
  rankedAuthors: RankedAuthor[],
  previousNewAuthorKeys: string[],
  date: string,
): AuthorSpotlightSelection[] {
  const dayNumber = Math.floor(
    (new Date(`${date}T00:00:00Z`).getTime() -
      Date.UTC(new Date(`${date}T00:00:00Z`).getUTCFullYear(), 0, 0)) /
      (1000 * 60 * 60 * 24),
  );

  const familiarCount = dayNumber % 2 === 0 ? 1 : 2;

  const selected: AuthorSpotlightSelection[] = [];
  const selectedKeys = new Set<string>();

  const normalizeKey = (key: string) =>
    key
      .replace(/^\/authors\//i, "")
      .trim()
      .toLowerCase();

  // Add an author only if they haven't already been selected.
  const addAuthor = (author: AuthorSpotlightSelection) => {
    const normalizedKey = normalizeKey(author.authorKey);

    if (!normalizedKey || selectedKeys.has(normalizedKey)) {
      return;
    }

    selectedKeys.add(normalizedKey);
    selected.push(author);
  };

  // 1. Add familiar authors.
  for (const author of favoriteAuthors) {
    if (selected.filter((item) => item.isFavorite).length >= familiarCount) {
      break;
    }

    addAuthor({
      authorKey: author.authorKey,
      name: author.name,
      isFavorite: true,
      score: 1,
      matchedGenres: [],
      matchedThemes: [],
    });
  }

  // 2. Add new discoveries, avoiding yesterday's authors.
  const previousKeys = new Set(previousNewAuthorKeys.map(normalizeKey));

  for (const author of rankedAuthors) {
    if (
      selected.filter((item) => !item.isFavorite).length >=
      5 - familiarCount
    ) {
      break;
    }

    const authorKey = normalizeKey(author.candidate.authorKey);

    if (previousKeys.has(authorKey)) {
      continue;
    }

    addAuthor({
      authorKey: author.candidate.authorKey,
      name: author.candidate.name,
      isFavorite: false,
      score: author.recommendationScore.finalScore,
      matchedGenres: author.match.matchedGenres,
      matchedThemes: author.match.matchedThemes,
    });
  }

  // 3. Fallback: use remaining ranked authors if yesterday's exclusion
  // leaves us with fewer than five.
  for (const author of rankedAuthors) {
    if (selected.length >= 5) {
      break;
    }

    addAuthor({
      authorKey: author.candidate.authorKey,
      name: author.candidate.name,
      isFavorite: false,
      score: author.recommendationScore.finalScore,
      matchedGenres: author.match.matchedGenres,
      matchedThemes: author.match.matchedThemes,
    });
  }

  return selected.slice(0, 5);
}

export function selectFeaturedAuthorBook(
  works: AuthorWorksResponse,
): FeaturedAuthorBook | null {
  const suitableWorks = works.entries.filter(
    (work) => work.title && work.covers && work.covers.length > 0,
  );

  if (suitableWorks.length === 0) {
    return null;
  }

  const selectedWork = suitableWorks[0];

  return {
    key: selectedWork.key,
    title: selectedWork.title,
    coverId: selectedWork.covers?.[0],
    firstPublishYear: selectedWork.first_publish_date
      ? Number(selectedWork.first_publish_date.match(/\d{4}/)?.[0]) || undefined
      : undefined,
  };
}

export function buildAuthorRecommendationReason(
  isFavorite: boolean,
  matchedGenres: string[],
  matchedThemes: string[],
): string {
  if (isFavorite) {
    return "An author you already enjoy. Discover more of their work.";
  }

  if (matchedGenres.length > 0 && matchedThemes.length > 0) {
    return `Recommended for your love of ${matchedGenres[0]} and ${matchedThemes[0]}.`;
  }

  if (matchedGenres.length > 0) {
    return `A discovery based on your interest in ${matchedGenres[0]}.`;
  }

  if (matchedThemes.length > 0) {
    return `Recommended because you enjoy themes like ${matchedThemes[0]}.`;
  }

  return "A new author to explore on your reading journey.";
}

export function getAuthorDiscoveryInterests(
  userProfile: UserAuthorInterestProfile,
  maxInterests: number = 8,
): AuthorDiscoveryInterest[] {
  const interests: AuthorDiscoveryInterest[] = [];
  const seen = new Set<string>();

  const addInterest = (interest: AuthorDiscoveryInterest) => {
    const normalizedName = interest.name.trim().toLowerCase();

    if (!normalizedName) {
      return;
    }

    const key = `${interest.category}:${normalizedName}`;

    if (seen.has(key)) {
      return;
    }

    seen.add(key);

    interests.push({
      name: normalizedName,
      category: interest.category,
    });
  };

  // 1. Prioritise the user's selected genres.
  for (const genre of userProfile.selectedGenres) {
    addInterest({
      name: genre,
      category: "genre",
    });
  }

  // 2. Add the strongest interests from favourite authors.
  for (const interest of userProfile.authorInterests.interests) {
    if (interests.length >= maxInterests) {
      break;
    }

    addInterest({
      name: interest.name,
      category: interest.category,
    });
  }

  return interests.slice(0, maxInterests);
}

export async function discoverAuthorsFromInterests(
  interests: AuthorDiscoveryInterest[],
  favoriteAuthorKeys: string[] = [],
  signal?: AbortSignal,
): Promise<AuthorCandidate[]> {
  const candidateGroups: AuthorCandidate[][] = [];

  const batchSize = 3;

  for (let i = 0; i < interests.length; i += batchSize) {
    if (signal?.aborted) {
      throw new Error("Author discovery was cancelled");
    }

    const batch = interests.slice(i, i + batchSize);

    const results = await Promise.all(
      batch.map((interest) =>
        discoverAuthorsFromBooks(
          interest.name,
          interest.category,
          signal,
        ),
      ),
    );

    candidateGroups.push(...results);
  }

  const mergedCandidates = mergeAuthorCandidates(candidateGroups);

return excludeFavoriteAuthors(
  mergedCandidates,
  favoriteAuthorKeys,
);
}

export async function hydrateAuthorRecommendation(
  selection: AuthorSpotlightSelection,
  matchedGenres: string[],
  matchedThemes: string[],
  signal?: AbortSignal,
): Promise<AuthorRecommendation> {
  const [authorDetailsResult, authorWorksResult] = await Promise.allSettled([
    getAuthorDetails(selection.authorKey),
    getAuthorWorks(selection.authorKey, signal),
  ]);

  if (signal?.aborted) {
    throw new Error("Author hydration was cancelled");
  }

  const authorDetails =
    authorDetailsResult.status === "fulfilled"
      ? authorDetailsResult.value
      : null;

  const authorWorks =
    authorWorksResult.status === "fulfilled" ? authorWorksResult.value : null;

  const bio =
    typeof authorDetails?.bio === "string"
      ? authorDetails.bio
      : (authorDetails?.bio?.value ?? null);

  const photoId = authorDetails?.photos?.[0];

  const photoUrl = photoId
    ? `https://covers.openlibrary.org/a/id/${photoId}-M.jpg`
    : null;

  const featuredBook = authorWorks
    ? selectFeaturedAuthorBook(authorWorks)
    : null;

  const recommendationReason = buildAuthorRecommendationReason(
    selection.isFavorite,
    matchedGenres,
    matchedThemes,
  );

  return {
    authorKey: selection.authorKey,
    name: authorDetails?.name || selection.name,
    photoUrl,
    bio,
    isFavorite: selection.isFavorite,
    matchedGenres,
    recommendationReason,
    featuredBook,
    score: selection.score,
  };
}


export async function generateAuthorSpotlight(
  selectedGenres: string[],
  favoriteAuthors: FavoriteAuthor[],
  recommendedInterests: RecommendedBookInterest,
  previousNewAuthorKeys: string[],
  date: string,
  signal?: AbortSignal,
): Promise<AuthorSpotlightData> {

  if (signal?.aborted) {
    throw new Error("Author Spotlight generation was cancelled");
  }

  // Remove duplicate favourite authors.
  const uniqueFavoriteAuthors = Array.from(
    new Map(
      favoriteAuthors.map((author) => [
        author.authorKey
          .replace(/^\/authors\//i, "")
          .trim()
          .toLowerCase(),
        author,
      ]),
    ).values(),
  );

  // 1. Analyse favourite authors.
  const favoriteInterestProfiles = await Promise.all(
    uniqueFavoriteAuthors.map(async (author) => {
      try {
        const profile = await getAuthorSubjectProfile(
          author.authorKey,
          signal,
        );

        return getWeightedAuthorInterests(profile);
      } catch (error) {
        if (
          signal?.aborted ||
          (error instanceof Error && error.name === "AbortError")
        ) {
          throw error;
        }

        console.warn(
          `Unable to analyse favourite author: ${author.name}`,
          error,
        );

        return [];
      }
    }),
  );

  // 2. Combine favourite-author interests.
  const combinedInterests = combineAuthorInterests(
    favoriteInterestProfiles,
  );

  // 3. Build the user's complete interest profile.
  const userProfile = buildUserAuthorInterestProfile(
    selectedGenres,
    combinedInterests,
  );

  // 4. Determine discovery search interests.
  const discoveryInterests = getAuthorDiscoveryInterests(
    userProfile,
    8,
  );

  // 5. Discover candidate authors.
  const discoveredAuthors = await discoverAuthorsFromInterests(
    discoveryInterests,
    uniqueFavoriteAuthors.map((author) => author.authorKey),
    signal,
  );

  // 6. Select the strongest candidates.
  const candidates = selectCandidatesForRanking(
    discoveredAuthors,
    30,
  );

  // 7. Rank candidates.
  const rankedAuthors = await rankCandidateAuthors(
    candidates,
    userProfile,
    recommendedInterests,
    signal,
  );

  // 8. Select familiar and new authors.
  const selectedAuthors = selectAuthorSpotlightAuthors(
    uniqueFavoriteAuthors,
    rankedAuthors,
    previousNewAuthorKeys,
    date,
  );

  // 9. Hydrate selected authors.
  const hydratedAuthors = await Promise.all(
    selectedAuthors.map((author) =>
      hydrateAuthorRecommendation(
        author,
        author.matchedGenres,
        author.matchedThemes,
        signal,
      ),
    ),
  );

  // 10. Return complete Spotlight data.
  return {
    date,
    authors: hydratedAuthors,
  };
}