import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TextInput,
  ActivityIndicator,
  Pressable,
  ScrollView,
} from "react-native";

import BookCard from "../components/BookCard";
import { Ionicons } from "@expo/vector-icons";
import { useState, useEffect, useRef, useCallback } from "react";
import { searchBooks, searchBooksByGenre } from "../services/bookApi";
import type { OpenLibraryBook } from "../types/book";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { CurrentRenderContext } from "expo-router/build/react-navigation";
import FeaturedCollection from "../components/FeaturedCollection";

const GENRES = [
  "Fiction",
  "Fantasy",
  "Mystery",
  "Romance",
  "Self-Help",
  "Science Fiction",
];

export default function DiscoveryScreen() {
  const [searchQuery, setSearchQuery] = useState("");
  const isSearching = searchQuery.trim().length > 0;

  const [selectedGenre ,setSelectedGenre] = useState<string | null>(null);
  const isBrowsingGenre = selectedGenre !== null;

  const [books, setBooks] = useState<OpenLibraryBook[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState(false);

  const [offset, setOffset] = useState(0);
  const [totalBooks, setTotalBooks] = useState(0);

  const router = useRouter();



  // Prevent multiple pagination requests at the same time.
  const isLoadingMoreRef = useRef(false);

  // Track which search request is currently active.
  const searchVersionRef = useRef(0);

  // Keep a reference to the current pagination request.
  const paginationControllerRef = useRef<AbortController | null>(null);

  const loadBooks = useCallback(
    async (
      query: string,
      signal?: AbortSignal,
      nextOffset: number = 0,
      requestVersion: number = searchVersionRef.current,
      requestType: "search" | "genre" = "search"
    ) => {
      try {
        if (nextOffset === 0) {
          setIsLoading(true);
          setError(false);
        }

        console.log("--------------------------------");
        console.log("📚 NEXTSHELF API REQUEST");
        console.log("Search query:", query);
        console.log("Requested offset:", nextOffset);
        console.log("Requested limit:", 20);
        console.log("Expected books:", 20);

        console.log("⏳ FETCH STARTED:", {
          query,
          offset: nextOffset,
          version: requestVersion,
        });
        const result = 
        requestType === "genre" 
        ? await searchBooksByGenre(query, signal, nextOffset)
        : await searchBooks(query, signal, nextOffset);

        console.log("📥 API RESPONSE");
        console.log("Books actually returned:", result.docs.length);
        console.log("Total books reported by API:", result.numFound);
        console.log("Next offset will be:", nextOffset + result.docs.length);
        console.log("--------------------------------");

        // Ignore outdated or cancelled requests.
        if (signal?.aborted || requestVersion !== searchVersionRef.current) {
          return;
        }

        if (nextOffset === 0) {
          setBooks(result.docs);
        } else {
          setBooks((previousBooks) => {
            const existingKeys = new Set(previousBooks.map((book) => book.key));

            const newBooks = result.docs.filter(
              (book) => !existingKeys.has(book.key),
            );

            return [...previousBooks, ...newBooks];
          });
        }

        setTotalBooks(result.numFound);

        // Advance by the number of raw results returned by the API.
        // If the API returns no results, stop further pagination.
        setOffset(
          result.docs.length === 0
            ? result.numFound
            : nextOffset + result.docs.length,
        );
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }

        if (requestVersion !== searchVersionRef.current) {
          return;
        }

        console.log("Failed to load books:", err);
        setError(true);
      } finally {
        if (requestVersion === searchVersionRef.current) {
          if (nextOffset === 0) {
            setIsLoading(false);
          } else {
            setIsLoadingMore(false);
            isLoadingMoreRef.current = false;
            paginationControllerRef.current = null;
          }
        }
      }
    },
    [],
  );

  // Load the next page when the user scrolls.
  const loadMoreBooks = useCallback(() => {
    if (
      isLoading ||
      isLoadingMoreRef.current ||
      books.length === 0 ||
      offset >= totalBooks
    ) {
      return;
    }

    // Lock immediately to prevent repeated requests.
    isLoadingMoreRef.current = true;
    setIsLoadingMore(true);

    const controller = new AbortController();
    paginationControllerRef.current = controller;

    console.log("🚀 PAGINATION REQUEST STARTED");
    console.log("Offset being sent:", offset);
    console.log("Displayed books:", books.length);
    console.log("Total available:", totalBooks);

    const query = searchQuery.trim();

const requestType = query
  ? "search"
  : selectedGenre
    ? "genre"
    : "search";

const requestQuery = query || selectedGenre || "atomic habits";

    loadBooks(
      requestQuery,
      controller.signal,
      offset,
      searchVersionRef.current,
      requestType
    );
  }, [isLoading, books.length, offset, totalBooks, searchQuery, selectedGenre, loadBooks]);

 // Handle text searches and genre browsing.
useEffect (() => {
  const controller = new AbortController();

  // Give this request a new version
  searchVersionRef.current += 1;

  const currentVersion = searchVersionRef.current;
  const query = searchQuery.trim();

  // Decide Which Type of Request to Make 
  const requestType = query ? "search" : selectedGenre ? "genre" : "search";

  // Determine the actual Api query.
  const requestQuery = query || selectedGenre || "atomic habits";

    console.log("🔎 EXPLORE REQUEST STARTED:", {
    query: requestQuery,
    requestType,
    version: currentVersion,
  });

  // Cancel Any Ongoing pagination request.
  paginationControllerRef.current?.abort();
  paginationControllerRef.current = null;

  isLoadingMoreRef.current = false;

  // Reset Pagination For the new Request
  setOffset(0)
  setTotalBooks(0)
  setBooks([])
  setIsLoading(true);
  setIsLoadingMore(false);
  setError(false);

  const timer = setTimeout (() => {
    console.log(" Debounce Finished:", {
      query: requestQuery,
      requestType,
      version: currentVersion,
    });

    loadBooks(
      requestQuery,
      controller.signal,
      0,
      currentVersion,
      requestType,
    );
  }, 750);

  return () => {
    clearTimeout(timer);
    controller.abort();
    paginationControllerRef.current?.abort();
  };
}, [searchQuery, selectedGenre, loadBooks])


  // Retry the current search if it fails.
const handleRetry = () => {
  const controller = new AbortController();

  const query = searchQuery.trim();

  const requestType = query
    ? "search"
    : selectedGenre
      ? "genre"
      : "search";

  const requestQuery = query || selectedGenre || "atomic habits";

  loadBooks(
    requestQuery,
    controller.signal,
    0,
    searchVersionRef.current,
    requestType,
  );
};

  const handleBookPress = useCallback(
    (item: OpenLibraryBook) => {
      router.push({
        pathname: "/book/[id]",
        params: {
          id: item.key.replace("/works/", ""),
          coverId: item.cover_i?.toString() ?? "",
        },
      });
    },
    [router],
  );

  const renderBookItem = useCallback(
    ({ item }: { item: OpenLibraryBook }) => (
      <BookCard
        title={item.title}
        author={item.author_name?.join(", ") ?? "Unknown author"}
        publishedYear={item.first_publish_year}
        coverId={item.cover_i}
        cardWidth="48%"
        onPress={() => handleBookPress(item)}
      />
    ),
    [handleBookPress],
  );

  return (
    <SafeAreaView style={styles.container}>
      
    {/* Explore-Header */}
    <View style = {styles.exploreHeader}>
      <View>
        <Text style = {styles.exploreTitle}>Explore</Text>
        <Text style = {styles.exploreSubtitle}>
          Find Your Next Read...
        </Text>
      </View>
    </View>

    {/* Search-Bar */}
    <View style = {styles.searchContainer}>
    <Ionicons 
    name = "search-outline"
    size = {22}
    color = "#999999"
    />

    <TextInput
    style={styles.searchInput} 
    placeholder= "Search books, authors or genres"
    placeholderTextColor="#999999"
    value = {searchQuery}
    onChangeText={setSearchQuery}
    returnKeyType="search"
    />

    {searchQuery.length > 0 && (
      <Pressable onPress = {() => setSearchQuery("")}>
        <Ionicons 
        name="close-circle"
        size= {20}
        color="#999999"
        />
      </Pressable>
    )}
    </View>
    {/* Browse by Genre */}
{!isSearching && (
  <View style={styles.genreSection}>
    <View style={styles.genreHeader}>
      <Text style={styles.sectionTitle}>Browse by Genre</Text>
    </View>

    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.genreList}
    >
      {GENRES.map((genre) => {
        const isSelected = selectedGenre === genre;
          

        return (
          <Pressable
            key={genre}
            style={[
              styles.genreChip,
              isSelected && styles.selectedGenreChip,
            ]}
            onPress={() => {
              setSelectedGenre((CurrentGenre) => 
              CurrentGenre === genre ? null : genre);
            }}
          >
            <Text
              style={[
                styles.genreChipText,
                isSelected && styles.selectedGenreChipText,
              ]}
            >
              {genre}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  </View>
)}



      {isLoading ? (
        <ActivityIndicator size="large" color="#40C4AA" />
      ) : error ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>
            Something went wrong. Please check your internet connection.
          </Text>

          <Text style={styles.retryButton} onPress={handleRetry}>
            Try Again
          </Text>
        </View>
      ) : (
        <FlatList
          style = {{ flex: 1 }}
          data={books}
          ListHeaderComponent={
  !isSearching && !isBrowsingGenre ? (
    <View style={styles.discoveryContent}>
      <FeaturedCollection />

      <Text style={styles.sectionTitle}>
        Discover Books
      </Text>

      <Text style={styles.discoverySubtitle}>
        Explore something new and find your next favourite read.
      </Text>
    </View>
  ) : null
}
          keyExtractor={(item) => item.key}
          numColumns={2}
          // Performance optimizations
          removeClippedSubviews={true}
          initialNumToRender={6}
          maxToRenderPerBatch={6}
          updateCellsBatchingPeriod={50}
          windowSize={5}
          onEndReached={loadMoreBooks}
          onEndReachedThreshold={0.5}
          columnWrapperStyle={{
            justifyContent: "space-between",
            alignItems:"flex-start"
          }}
          contentContainerStyle={{
            paddingBottom: 20,
          }}
          ListFooterComponent={
            isLoadingMore ? (
              <ActivityIndicator
                size="large"
                color="#40C4AA"
                style={{ marginVertical: 20 }}
              />
            ) : null
          }
          renderItem={renderBookItem}
          ListEmptyComponent={
            <Text style={styles.emptySearch}>
              No Books Found. Try another search
            </Text>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: "100%",
    backgroundColor: "#0b0000",
    padding: 16,
  },
  heading: {
    fontSize: 20,
    fontWeight: "bold",
    color: "rgb(249, 249, 249)",
    marginBottom: 20,
    marginLeft: 5,
  },
  brand: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#40C4AA",
    marginLeft: 5,
    marginTop: -25,
  },
  searchContainer: {
  flexDirection: "row",
  alignItems: "center",
  backgroundColor: "#191919",
  borderWidth: 1,
  borderColor: "#333333",
  borderRadius: 28,
  height: 56,
  paddingHorizontal: 18,
  marginBottom: 30,
  },
  searchInput: {
    flex: 1,
    color: "#FFFFFF",
    fontSize: 15,
    marginLeft: 12,
    paddingVertical:10,
  },
  emptySearch: {
    color: "#AAAAAA",
    textAlign: "center",
    marginTop: 40,
    fontSize: 15,
  },
  errorContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: 40,
    paddingHorizontal: 20,
  },
  errorText: {
    color: "#AAAAAA",
    textAlign: "center",
    fontSize: 15,
    marginBottom: 15,
  },
  retryButton: {
    color: "#40C4AA",
    fontSize: 16,
    fontWeight: "bold",
  },
  exploreHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom:20,
  },
  exploreTitle: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "800",
    letterSpacing: 1
  },
  exploreSubtitle: {
    color: "#A0A0A0",
    fontSize:15,
    fontWeight:"500",
    marginTop: 2,
    letterSpacing: 0.5
  },
  genreSection: {
  marginBottom: 24,
},

genreHeader: {
  marginBottom: 14,
},

sectionTitle: {
  color: "#FFFFFF",
  fontSize: 20,
  fontWeight: "700",
},

genreList: {
  paddingRight: 16,
},

genreChip: {
  backgroundColor: "#191919",
  borderWidth: 1,
  borderColor: "#333333",
  borderRadius: 24,
  paddingHorizontal: 20,
  paddingVertical: 11,
  marginRight: 10,
},

selectedGenreChip: {
  backgroundColor: "#40C4AA",
  borderColor: "#40C4AA",
},

genreChipText: {
  color: "#C0C0C0",
  fontSize: 14,
  fontWeight: "600",
},

selectedGenreChipText: {
  color: "#0B0B0B",
},
discoveryContent: {
  marginTop: 10,
  marginBottom: 18,
},

discoverySubtitle: {
  color: "#A0A0A0",
  fontSize: 13,
  marginTop: 6,
},
});
