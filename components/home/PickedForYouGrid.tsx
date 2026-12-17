import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  StyleSheet,
} from "react-native";

import type { OpenLibraryBook } from "../../types/book";
import BookCard from "../BookCard";

type PickedForYouGridProps = {
  books: OpenLibraryBook[];
  isLoading: boolean;
  isLoadingMore: boolean;
  onBookPress: (book: OpenLibraryBook) => void;
  onLoadMore: () => void;
};

export default function PickedForYouGrid({
  books,
  isLoading,
  isLoadingMore,
  onBookPress,
  onLoadMore,
}: PickedForYouGridProps) {
  // Distribute alternating books between the two rows.
  const firstRowBooks = books.filter((_, index) => index % 2 === 0);
  const secondRowBooks = books.filter((_, index) => index % 2 !== 0);

const renderBook = ({ item }: { item: OpenLibraryBook }) => (
  <BookCard
    title={item.title}
    author={item.author_name?.[0] ?? "Unknown Author"}
    publishedYear={item.first_publish_year}
    coverId={item.cover_i}
    cardWidth={132}
    compact
    onPress={() => onBookPress(item)}
  />
);

  if (isLoading && books.length === 0) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#D6A76C" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.heading}>
        <Text style={styles.title}>Picked For You</Text>
        <Text style={styles.subtitle}>
          Books selected around your reading taste.
        </Text>
      </View>

      {books.length === 0 ? (
        <Text style={styles.emptyText}>
          No books available right now.
        </Text>
      ) : (
        <>
          <FlatList
            horizontal
            style={{ marginBottom: 24 }}
            data={firstRowBooks}
            renderItem={renderBook}
            keyExtractor={(item) => item.key}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.rowContent}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
            onEndReached={onLoadMore}
            onEndReachedThreshold={0.5}
          />

          <FlatList
            horizontal
            data={secondRowBooks}
            renderItem={renderBook}
            keyExtractor={(item) => item.key}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.rowContent}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
            onEndReached={onLoadMore}
            onEndReachedThreshold={0.5}
          />

          {isLoadingMore && (
            <ActivityIndicator
              size="small"
              color="#D6A76C"
              style={styles.loadingMore}
            />
          )}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 28,
    marginBottom: 20,
  },
  heading: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  title: {
    color: "#F5EBDD",
    fontSize: 22,
    fontWeight: "700",
  },
  subtitle: {
    color: "#99918A",
    fontSize: 13,
    marginTop: 5,
  },
  rowContent: {
    paddingHorizontal: 20,
  },
  separator: {
    width: 16,
  },
  loading: {
    paddingVertical: 40,
  },
  loadingMore: {
    marginVertical: 16,
  },
  emptyText: {
    color: "#99918A",
    paddingHorizontal: 20,
  },
});