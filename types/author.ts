
export type FeaturedAuthorBook = {
  key: string;
  title: string;
  coverId?: number;
  firstPublishYear?: number;
};

export type AuthorRecommendation = {
  authorKey: string;
  name: string;

  photoUrl: string | null;
  bio: string | null;

  isFavorite: boolean;

  matchedGenres: string[];
  recommendationReason: string;

  featuredBook: FeaturedAuthorBook | null;

  score: number;
};

export type AuthorSpotlightData = {
    date: string;
    authors: AuthorRecommendation[] 
};


export type AuthorWork = {
  key: string;
  title: string;
  subjects?: string[];
  covers?: number[];
  first_publish_date?: string;
};

export type AuthorWorksResponse = {
  size: number;
  entries: AuthorWork[];
  links?: {
    self?: string;
    author?: string;
    next?: string;
    prev?: string;
  };
};

export type AuthorSubject = {
  subject: string;
  count: number;
};

export type AuthorSubjectProfile = {
  authorKey: string;
  subjects: AuthorSubject[];
  worksAnalysed: number;
};

export type AuthorSubjectClassification = {
  genres: string[];
  themes: string[];
  audience: string[];
  ignored: string[];
  unknown: string[];
};

export type ClassifiedAuthorProfile = {
  authorKey: string;
  genres: string[];
  themes: string[];
  audience: string[];
  worksAnalysed: number;
};

export type WeightedAuthorInterest = {
  name: string;
  category: "genre" | "theme";
  frequency: number;
  score: number;
};

export type CombinedAuthorInterestProfile = {
  interests: WeightedAuthorInterest[];
  sourceAuthorCount: number;
};

export type UserAuthorInterestProfile = {
  selectedGenres: string[];
  authorInterests: CombinedAuthorInterestProfile;
};

export type AuthorCandidate = {
  authorKey: string;
  name: string;

  matchedGenres: string[];
  matchedThemes: string[];

  discoverySources: string[];
};

export type CandidateAuthorProfile = {
  authorKey: string;
  name: string;

  genres: string[];
  themes: string[];

  weightedInterests: WeightedAuthorInterest[];

  worksAnalysed: number;
};

export type AuthorInterestMatch = {
  matchedGenres: string[];
  matchedThemes: string[];

  genreMatchScore: number;
  authorInterestMatchScore: number;
};

export type RecommendedBookInterest = {
  genres: string[];
  themes: string[];
};


export type AuthorRecommendationScore = {
  genreMatchScore: number;
  authorInterestMatchScore: number;
  recommendedBookOverlapScore: number;
  catalogueDepthScore: number;
  finalScore: number;
};

export type RankedAuthor = {
  candidate: AuthorCandidate;
  profile: CandidateAuthorProfile;
  match: AuthorInterestMatch;
  recommendationScore: AuthorRecommendationScore;
};

export type AuthorSpotlightSelection = {
  authorKey: string;
  name: string;
  isFavorite: boolean;
  score: number;
  matchedGenres: string[];
  matchedThemes: string[];
};

export type AuthorDiscoveryInterest = {
  name: string;
  category: "genre" | "theme";
};