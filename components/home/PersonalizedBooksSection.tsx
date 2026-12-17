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
    <View className="mb-8">
      {/* Section heading */}
      <View className="mb-4 px-5">
        <Text className="mb-1 text-[10px] font-bold uppercase tracking-[2.5px] text-[#C49A65]">
          Curated For Your Taste
        </Text>

        <Text className="text-[23px] font-bold text-[#F5EBDD]">
          Picked For You
        </Text>

        <Text className="mt-1 text-xs text-[#99918A]">
          Stories selected around your reading interests.
        </Text>
      </View>

      {/* Loading */}
      {isLoadingBooks ? (
        <FlatList
          data={[1, 2, 3]}
          keyExtractor={(item) => item.toString()}
          horizontal
          scrollEnabled={false}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{
            paddingLeft: 20,
            paddingRight: 20,
          }}
          renderItem={() => (
            <View style={{ width: 112, marginRight: 14 }}>
              <BookCardSkeleton />
            </View>
          )}
        />
      ) : booksError ? (
        <View className="mx-5">
          <Text className="text-sm text-[#99918A]">
            Unable to load recommendations. Please try again later.
          </Text>
        </View>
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
          contentContainerStyle={{
            paddingLeft: 20,
            paddingRight: 20,
          }}
          renderItem={({ item }) => (
            <View style={{ width: 112, marginRight: 14 }}>
              <BookCard
                title={item.title}
                author={item.author_name?.join(", ") ?? "Unknown author"}
                coverId={item.cover_i}
                onPress={() => onBookPress(item)}
                cardWidth={100}
                compact
              />
            </View>
          )}
        />
      ) : (
        <View className="mx-5">
          <Text className="text-sm text-[#99918A]">
            Your personalised books will appear here soon.
          </Text>
        </View>
      )}
    </View>
  );
}
