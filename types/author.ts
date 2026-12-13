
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