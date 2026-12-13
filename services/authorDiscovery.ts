import { getAuthorWorks } from "./bookApi";

import type {
  AuthorSubjectProfile,
  AuthorSubjectClassification,
  WeightedAuthorInterest,
  CombinedAuthorInterestProfile,

} from "../types/author";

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
          ? Number(
              (interest.frequency / highestFrequency).toFixed(2),
            )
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

  const interests: WeightedAuthorInterest[] = Array.from(
    interestMap.values(),
  )
    .map((interest) => ({
      name: interest.name,
      category: interest.category,
      frequency: interest.authorCount,
      score:
        sourceAuthorCount > 0
          ? Number(
              (interest.totalScore / sourceAuthorCount).toFixed(2),
            )
          : 0,
    }))
    .sort((a, b) => b.score - a.score);

  return {
    interests,
    sourceAuthorCount,
  };
}