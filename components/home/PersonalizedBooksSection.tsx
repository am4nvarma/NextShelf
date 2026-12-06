
import { View, Text, FlatList } from "react-native";

import BookCard from "../BookCard";
import BookCardSkeleton from "../BookCardSkeleton";

import type { OpenLibraryBook } from "../../types/book";

type PersonalizedBooksSectionProps = {
  recommendedBooks: OpenLibraryBook[];
  isLoadingBooks: boolean;
  booksError: boolean;
  onLoadMore: () => void;
  onBookPress: (item: OpenLibraryBook) => void;
};

export default function PersonalizedBooksSection({
  recommendedBooks,
  isLoadingBooks,
  booksError,
  onLoadMore,
  onBookPress,
}: PersonalizedBooksSectionProps) {
  return (
    <View className="mb-[10px] px-5">
      <Text className="mb-[18px] text-[21px] font-bold tracking-[0.3px] text-white">
        Picked For You
      </Text>

      {isLoadingBooks ? (
        <FlatList
          data={[1, 2, 3]}
          keyExtractor={(item) => item.toString()}
          horizontal
          scrollEnabled={false}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingRight: 10 }}
          renderItem={() => <BookCardSkeleton />}
        />
      ) : booksError ? (
        <Text className="text-sm leading-[21px] text-[#999999]">
          Unable to load recommendations. Please try again later.
        </Text>
      ) : recommendedBooks.length > 0 ? (
        <FlatList
          key="picked-for-you-carousel"
          data={recommendedBooks}
          keyExtractor={(item) => item.key}
          horizontal
          showsHorizontalScrollIndicator={false}
          nestedScrollEnabled
          onEndReached={onLoadMore}
          onEndReachedThreshold={0.5}
          contentContainerStyle={{ paddingRight: 10 }}
          renderItem={({ item }) => (
            <View style={{ width: 175, marginRight: 14 }}>
              <BookCard
                title={item.title}
                author={item.author_name?.join(", ") ?? "Unknown author"}
                publishedYear={item.first_publish_year}
                coverId={item.cover_i}
                onPress={() => onBookPress(item)}
                cardWidth={160}
              />
            </View>
          )}
        />
      ) : (
        <Text className="text-sm leading-[21px] text-[#999999]">
          No recommendations available yet.
        </Text>
      )}
    </View>
  );
}
