import type { OpenLibraryBook } from "../types/book";

export type BookRecommendationScore = {
  book: OpenLibraryBook;
  score: number;
  matchedGenres: string[];
  matchedAuthors: string[];
};

type ScoreBookParams = {
  books: OpenLibraryBook[];
  selectedGenres: string[];
  favoriteAuthors: string[];
};

export function calculateBookRecommendationScores({
  books,
  selectedGenres,
  favoriteAuthors,
}: ScoreBookParams): BookRecommendationScore[] {
  const normalizedGenres = selectedGenres.map((genre) =>
    genre.toLowerCase().trim()
  );

  const normalizedAuthors = favoriteAuthors.map((author) =>
    author.toLowerCase().trim()
  );

  return books.map((book) => {
    const bookSubjects = (book.subject ?? []).map((subject) =>
      subject.toLowerCase().trim()
    );

    const bookAuthors = (book.author_name ?? []).map((author) =>
      author.toLowerCase().trim()
    );

    const matchedGenres = normalizedGenres.filter((genre) =>
      bookSubjects.some(
        (subject) =>
          subject === genre ||
          subject.includes(genre) ||
          genre.includes(subject)
      )
    );

    const matchedAuthors = normalizedAuthors.filter((author) =>
      bookAuthors.some(
        (bookAuthor) =>
          bookAuthor === author ||
          bookAuthor.includes(author) ||
          author.includes(bookAuthor)
      )
    );

    let score = 0;

    // Selected genre relevance: 60 points maximum.
    if (normalizedGenres.length > 0) {
      score +=
        (matchedGenres.length / normalizedGenres.length) * 60;
    }

    // Favourite author match: 30 points.
    if (matchedAuthors.length > 0) {
      score += 30;
    }

    // Cover availability: 10 points.
    if (book.cover_i) {
      score += 10;
    }

    return {
      book,
      score: Math.round(score),
      matchedGenres,
      matchedAuthors,
    };
  }).sort((a, b) => b.score - a.score);
}