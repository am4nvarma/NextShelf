import type { DailyBookRecommendation } from "../services/dailyBookRecommendationApi";
import TodaysRecommendation from "../components/home/TodaysRecommendation";
import { getOrGenerateDailyRecommendation } from "../services/dailyBookRecommendationApi";
import PickedForYouGrid from "../components/home/PickedForYouGrid";
import AuthorSpotlight from "../components/AuthorSpotlight/AuthorSpotlight";
import {
  View,
  StyleSheet,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../contexts/AuthContext";
import { useEffect, useState, useMemo, useRef } from "react";
import { getUserPreferences } from "../services/preferencesApi";
import {
  getPersonalizedBooksByGenres,
  getAuthorDetails,
  getPopularBooksByGenres,
} from "../services/bookApi";
import type { OpenLibraryBook, BookAuthor } from "../types/book";
import { useRouter } from "expo-router";

import HomeHeader from "../components/home/HomeHeader";
import PersonalizedBooksSection from "../components/home/PersonalizedBooksSection";
import MoreInYourGenres from "../components/home/MoreInYourGenres";
import { extractRecommendedBookInterests } from "../services/authorDiscovery";

import { getOrGenerateAuthorSpotlight } from "../services/authorSpotlightApi";

import type { AuthorSpotlightData } from "../types/author";

function getLocalDateString(): string {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export default function HomeScreen() {
  const { user } = useAuth();

  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);
  const [isLoadingPreferences, setIsLoadingPreferences] = useState(true);

  const [recommendedBooks, setRecommendedBooks] = useState<OpenLibraryBook[]>(
    [],
  );
  const [isLoadingBooks, setIsLoadingBooks] = useState(false);
  const [booksError, setBooksError] = useState(false);

  const [selectedAuthors, setSelectedAuthors] = useState<string[]>([]);
  const [favoriteAuthors, setFavoriteAuthors] = useState<BookAuthor[]>([]);
  const [isLoadingAuthors, setIsLoadingAuthors] = useState(false);
  const [isLoadingMoreHomeBooks, setIsLoadingMoreHomeBooks] = useState(false);
  const isLoadingMoreHomeBooksRef = useRef(false);

  // Author Spotlight
  const [authorSpotlight, setAuthorSpotlight] =
    useState<AuthorSpotlightData | null>(null);

  const [isLoadingAuthorSpotlight, setIsLoadingAuthorSpotlight] =
    useState(false);

  const [authorSpotlightError, setAuthorSpotlightError] = useState(false);

  const [moreGenreBooks, setMoreGenreBooks] = useState<OpenLibraryBook[]>([]);
  const [isLoadingMoreBooks, setIsLoadingMoreBooks] = useState(true);

  // Today's Recommendation
const [dailyRecommendation, setDailyRecommendation] =
  useState<DailyBookRecommendation | null>(null);

const [isLoadingDailyRecommendation, setIsLoadingDailyRecommendation] =
  useState(false);

const [dailyRecommendationError, setDailyRecommendationError] =
  useState(false);

  // Picked for you pagination
  const [nextRecommendedOffset, setNextRecommendedOffset] = useState(20);
  const [isFetchingMoreRecommended, setIsFetchingMoreRecommended] =
    useState(false);
  const [hasMoreRecommended, setHasMoreRecommended] = useState(true);

  // More in your genres pagination
  const [nextMoreGenreOffset, setNextMoreGenreOffset] = useState(40);
  const [isFetchingMoreGenreBooks, setIsFetchingMoreGenreBooks] =
    useState(false);
  const [hasMoreGenreBooks, setHasMoreGenreBooks] = useState(true);

  const router = useRouter();

  const username = user?.user_metadata?.username?.trim() || "Reader";
  
  // Combine both book collections and remove duplicates.
const allHomeBooks = useMemo(() => {
  const uniqueBooks = new Map<string, OpenLibraryBook>();

  [...recommendedBooks, ...moreGenreBooks].forEach((book) => {
    if (!uniqueBooks.has(book.key)) {
      uniqueBooks.set(book.key, book);
    }
  });

  return Array.from(uniqueBooks.values());
}, [recommendedBooks, moreGenreBooks]);

  useEffect(() => {
    let isMounted = true;

    async function loadPreferences() {
      if (!user) {
        setIsLoadingPreferences(false);
        return;
      }

      try {
        const preferences = await getUserPreferences(user.id);

        if (isMounted && preferences) {
          const genres = preferences.selected_genres ?? [];
          const authors = preferences.selected_authors ?? [];

          setRecommendedBooks([]);
          setFavoriteAuthors([]);
          setAuthorSpotlight(null);

          // Prepare loading states before triggering dependent effects.
          setIsLoadingBooks(genres.length > 0);
          setIsLoadingAuthors(authors.length > 0);

          setSelectedGenres(genres);
          setSelectedAuthors(authors);

          setNextRecommendedOffset(20);
          setNextMoreGenreOffset(40);

          setHasMoreRecommended(true);
          setHasMoreGenreBooks(true);
        }
      } catch (error) {
        console.error("Home preferences loading failed:", error);
      } finally {
        if (isMounted) {
          setIsLoadingPreferences(false);
        }
      }
    }

    loadPreferences();

    return () => {
      isMounted = false;
    };
  }, [user?.id]);

  useEffect(() => {
    if (isLoadingPreferences) return;

    if (selectedGenres.length === 0) {
      setRecommendedBooks([]);
      setIsLoadingBooks(false);
      return;
    }

    const controller = new AbortController();

    async function loadRecommendations() {
      try {
        setIsLoadingBooks(true);
        setBooksError(false);

        const books = await getPersonalizedBooksByGenres(
          selectedGenres,
          controller.signal,
        );

        if (!controller.signal.aborted) {
          setRecommendedBooks(books);
        }
      } catch (error) {
        if (controller.signal.aborted) return;

        console.error("Loading personalized books failed:", error);
        setBooksError(true);
      } finally {
        if (!controller.signal.aborted) {
          setIsLoadingBooks(false);
        }
      }
    }

    loadRecommendations();

    return () => {
      controller.abort();
    };
  }, [selectedGenres, isLoadingPreferences]);

  // Generate or retrieve the daily Author Spotlight.
  useEffect(() => {
    if (isLoadingPreferences || isLoadingBooks || isLoadingAuthors) {
      return;
    }

    if (!user || selectedGenres.length === 0) {
      setAuthorSpotlight(null);
      setAuthorSpotlightError(false);
      setIsLoadingAuthorSpotlight(false);
      return;
    }

    const controller = new AbortController();

    async function loadAuthorSpotlight() {
      try {
        setIsLoadingAuthorSpotlight(true);
        setAuthorSpotlightError(false);

        // Extract interests from actual recommended books.
        const recommendedInterests =
          extractRecommendedBookInterests(recommendedBooks);

        // Convert saved favourite authors into the format
        // expected by the recommendation algorithm.
        const favoriteAuthorInputs = favoriteAuthors.map((author) => ({
          authorKey: author.key,
          name: author.name,
        }));

        const spotlight = await getOrGenerateAuthorSpotlight({
          userId: user!.id,
          selectedGenres,
          favoriteAuthors: favoriteAuthorInputs,
          recommendedInterests,
          date: getLocalDateString(),
          signal: controller.signal,
        });

        if (!controller.signal.aborted) {

          

          setAuthorSpotlight(spotlight);
        }
      } catch (error) {
        if (controller.signal.aborted) return;

        console.error("Author Spotlight loading failed:", error);
        setAuthorSpotlightError(true);
      } finally {
        if (!controller.signal.aborted) {
          setIsLoadingAuthorSpotlight(false);
        }
      }
    }

    loadAuthorSpotlight();

    return () => {
      controller.abort();
    };
  }, [
    user?.id,
    selectedGenres,
    favoriteAuthors,
    recommendedBooks,
    isLoadingPreferences,
    isLoadingBooks,
    isLoadingAuthors,
  ]);

  // Generate or retrieve Today's Recommendation.
useEffect(() => {
  if (isLoadingPreferences || isLoadingBooks || isLoadingAuthors) {
    return;
  }

  if (!user || selectedGenres.length === 0) {
    setDailyRecommendation(null);
    setIsLoadingDailyRecommendation(false);
    setDailyRecommendationError(false);
    return;
  }

  if (booksError) {
    setDailyRecommendationError(true);
    return;
  }

  if (recommendedBooks.length === 0) {
    setDailyRecommendation(null);
    setIsLoadingDailyRecommendation(false);
    return;
  }

  const controller = new AbortController();

  async function loadDailyRecommendation() {
    try {
      setIsLoadingDailyRecommendation(true);
      setDailyRecommendationError(false);

      const favoriteAuthorInputs = favoriteAuthors.map((author) => ({
        authorKey: author.key,
        name: author.name,
      }));

      const recommendation = await getOrGenerateDailyRecommendation({
        userId: user!.id,
        books: recommendedBooks,
        selectedGenres,
        favoriteAuthors: favoriteAuthorInputs,
        date: getLocalDateString(),
        signal: controller.signal,
      });

      if (!controller.signal.aborted) {
        setDailyRecommendation(recommendation);
      }
    } catch (error) {
      if (controller.signal.aborted) return;

      console.error("Today's Recommendation loading failed:", error);
      setDailyRecommendationError(true);
    } finally {
      if (!controller.signal.aborted) {
        setIsLoadingDailyRecommendation(false);
      }
    }
  }

  loadDailyRecommendation();

  return () => {
    controller.abort();
  };
}, [
  user?.id,
  selectedGenres,
  favoriteAuthors,
  recommendedBooks,
  isLoadingPreferences,
  isLoadingBooks,
  isLoadingAuthors,
  booksError,
]);

  useEffect(() => {
    if (isLoadingPreferences) return;

    if (selectedGenres.length === 0) {
      setMoreGenreBooks([]);
      setIsLoadingMoreBooks(false);
      return;
    }

    const controller = new AbortController();

    async function loadMoreGenreBooks() {
      try {
        setIsLoadingMoreBooks(true);

        const excludedBookKeys = recommendedBooks.map((book) => book.key);

        const books = await getPopularBooksByGenres(
          selectedGenres,
          excludedBookKeys,
          controller.signal,
        );

        setMoreGenreBooks(books);
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error("Loading more genre books failed:", error);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoadingMoreBooks(false);
        }
      }
    }

    loadMoreGenreBooks();

    return () => {
      controller.abort();
    };
  }, [selectedGenres, recommendedBooks, isLoadingPreferences]);

  useEffect(() => {
    if (isLoadingPreferences) return;

    if (selectedAuthors.length === 0) {
      setFavoriteAuthors([]);
      setIsLoadingAuthors(false);
      return;
    }

    let isMounted = true;

    async function loadFavoriteAuthors() {
      try {
        setIsLoadingAuthors(true);

        const authors = await Promise.all(
          selectedAuthors.map((authorKey) => getAuthorDetails(authorKey)),
        );

        if (isMounted) {
          setFavoriteAuthors(authors);
        }
      } catch (error) {
        console.error("Loading favorite authors failed:", error);
      } finally {
        if (isMounted) {
          setIsLoadingAuthors(false);
        }
      }
    }

    loadFavoriteAuthors();

    return () => {
      isMounted = false;
    };
  }, [selectedAuthors, isLoadingPreferences]);

  const handleBookPress = (item: OpenLibraryBook) => {
    router.push({
      pathname: "/book/[id]",
      params: {
        id: item.key.replace("/works/", ""),
        coverId: item.cover_i?.toString() ?? "",
      },
    });
  };

  const loadMoreRecommendedBooks = async () => {
    if (
      isFetchingMoreRecommended ||
      !hasMoreRecommended ||
      isLoadingBooks ||
      selectedGenres.length === 0
    ) {
      return;
    }

    try {
      setIsFetchingMoreRecommended(true);

      const books = await getPersonalizedBooksByGenres(
        selectedGenres,
        undefined,
        nextRecommendedOffset,
      );

      setRecommendedBooks((previousBooks) => {
        const existingKeys = new Set(previousBooks.map((book) => book.key));

        const uniqueBooks = books.filter((book) => !existingKeys.has(book.key));

        return [...previousBooks, ...uniqueBooks];
      });

      setNextRecommendedOffset((previousOffset) => previousOffset + 20);

      if (books.length < 12) {
        setHasMoreRecommended(false);
      }
    } catch (error) {
      console.error("Loading more recommendations failed:", error);
    } finally {
      setIsFetchingMoreRecommended(false);
    }
  };

  const loadMoreGenreBooks = async () => {
    if (
      isFetchingMoreGenreBooks ||
      !hasMoreGenreBooks ||
      isLoadingMoreBooks ||
      selectedGenres.length === 0
    ) {
      return;
    }

    try {
      setIsFetchingMoreGenreBooks(true);

      // Exclude books already displayed in either carousel.
      const excludedBookKeys = [
        ...recommendedBooks.map((book) => book.key),
        ...moreGenreBooks.map((book) => book.key),
      ];

      const books = await getPopularBooksByGenres(
        selectedGenres,
        excludedBookKeys,
        undefined,
        nextMoreGenreOffset,
      );

      setMoreGenreBooks((previousBooks) => {
        const existingKeys = new Set([
          ...recommendedBooks.map((book) => book.key),
          ...previousBooks.map((book) => book.key),
        ]);

        const uniqueBooks = books.filter((book) => !existingKeys.has(book.key));

        return [...previousBooks, ...uniqueBooks];
      });

      setNextMoreGenreOffset((previousOffset) => previousOffset + 20);

      // Continue if this batch returned books, even if fewer than 12.
      if (books.length === 0) {
        setHasMoreGenreBooks(false);
      }
    } catch (error) {
      console.error("Loading more genre books failed:", error);
    } finally {
      setIsFetchingMoreGenreBooks(false);
    }
  };

  const loadMoreHomeBooks = async () => {
  if (isLoadingMoreHomeBooksRef.current) return;

  if (!hasMoreRecommended && !hasMoreGenreBooks) return;

  isLoadingMoreHomeBooksRef.current = true;
  setIsLoadingMoreHomeBooks(true);

  try {
    await Promise.all([
      hasMoreRecommended
        ? loadMoreRecommendedBooks()
        : Promise.resolve(),

      hasMoreGenreBooks
        ? loadMoreGenreBooks()
        : Promise.resolve(),
    ]);
  } finally {
    isLoadingMoreHomeBooksRef.current = false;
    setIsLoadingMoreHomeBooks(false);
  }
};

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <HomeHeader
          username={username}
          onEditPreferences={() => router.push("/genres")}
        />

<TodaysRecommendation
  recommendation={dailyRecommendation}
  isLoading={isLoadingDailyRecommendation}
  hasError={dailyRecommendationError}
  onPress={() => {
    if (dailyRecommendation) {
      handleBookPress(dailyRecommendation.book);
    }
  }}
/>

        {/* <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your Reading Taste</Text>

          {isLoadingPreferences ? (
            <Text style={styles.secondaryText}>
              Loading your preferences...
            </Text>
          ) : selectedGenres.length > 0 ? (
            <View style={styles.genreContainer}>
              {selectedGenres.map((genre) => (
                <View key={genre} style={styles.genreChip}>
                  <Text style={styles.genreText}>{genre}</Text>
                </View>
              ))}
            </View>
          ) : (
            <Text style={styles.secondaryText}>
              Your reading preferences will appear here.
            </Text>
          )}
        </View> */}

<PickedForYouGrid
  books={allHomeBooks}
  isLoading={isLoadingBooks}
  isLoadingMore={isLoadingMoreHomeBooks}
  onBookPress={handleBookPress}
  onLoadMore={loadMoreHomeBooks}
/>

{/* Daily Author Spotlight */}
<AuthorSpotlight
  spotlight={authorSpotlight}
  isLoading={isLoadingAuthorSpotlight}
  hasError={authorSpotlightError}
/>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#080000",
  },

  welcomeSection: {
    paddingHorizontal: 20,
    marginTop: 5,
    marginBottom: 30,
  },

  greeting: {
    fontSize: 26,
    fontWeight: "700",
    color: "#9fca76",
    letterSpacing: 0.2,
  },

  subtitle: {
    color: "#AAAAAA",
    fontSize: 14,
    lineHeight: 21,
    marginTop: 1,
  },

  section: {
    paddingHorizontal: 20,
    marginBottom: 10,
  },
  sectionTitle: {
    color: "#FFFFFF",
    fontSize: 21,
    fontWeight: "700",
    marginBottom: 18,
    letterSpacing: 0.3,
  },
  secondaryText: {
    color: "#999999",
    fontSize: 14,
    lineHeight: 21,
  },
  genreContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  genreChip: {
    backgroundColor: "#191919",
    borderWidth: 1,
    borderColor: "#285F55",
    paddingHorizontal: 15,
    paddingVertical: 9,
    borderRadius: 20,
  },

  genreText: {
    color: "#40C4AA",
    fontSize: 13,
    fontWeight: "600",
  },

  bookCarousel: {
    paddingRight: 10,
  },

  bookCardWrapper: {
    width: 175,
    marginRight: 14,
  },

  authorCard: {
    width: 125,
    marginRight: 14,
    alignItems: "center",
    backgroundColor: "#191919",
    borderRadius: 14,
    padding: 12,
  },

  authorImage: {
    width: 95,
    height: 110,
    borderRadius: 12,
    backgroundColor: "#292929",
  },

  authorPlaceholder: {
    width: 95,
    height: 110,
    borderRadius: 12,
    backgroundColor: "#292929",
    justifyContent: "center",
    alignItems: "center",
  },

  authorInitial: {
    color: "#40C4AA",
    fontSize: 36,
    fontWeight: "bold",
  },

  authorName: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "600",
    textAlign: "center",
    marginTop: 10,
  },
});
