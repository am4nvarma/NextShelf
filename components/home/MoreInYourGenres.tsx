import { View, Text, FlatList } from "react-native";

import BookCard from "../BookCard";
import BookCardSkeleton from "../BookCardSkeleton";

import type { OpenLibraryBook } from "../../types/book";

type MoreInYourGenresProps = {
  isLoadingMoreBooks: boolean;
  moreGenreBooks: OpenLibraryBook[];
  loadMoreGenreBooks: () => void;
  onBookPress: (item: OpenLibraryBook) => void;
};

export default function MoreInYourGenres({
  isLoadingMoreBooks,
  moreGenreBooks,
  loadMoreGenreBooks,
  onBookPress,
}: MoreInYourGenresProps) {
  return (
    <View className="mb-[10px] px-5">
      <Text className="mb-[18px] text-[21px] font-bold tracking-[0.3px] text-white">
        More in Your Genres
      </Text>

      {isLoadingMoreBooks ? (
        <FlatList
          data={[1, 2, 3]}
          keyExtractor={(item) => item.toString()}
          horizontal
          scrollEnabled={false}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingRight: 10 }}
          renderItem={() => <BookCardSkeleton />}
        />
      ) : moreGenreBooks.length > 0 ? (
        <FlatList
          key="more-genre-books-carousel"
          data={moreGenreBooks}
          horizontal
          keyExtractor={(item) => item.key}
          showsHorizontalScrollIndicator={false}
          onEndReached={loadMoreGenreBooks}
          onEndReachedThreshold={0.5}
          contentContainerStyle={{ paddingRight: 10 }}
          renderItem={({ item }) => (
            <View style={{ width: 175, marginRight: 14 }}>
              <BookCard
                title={item.title}
                author={item.author_name?.[0] ?? "Unknown Author"}
                publishedYear={item.first_publish_year}
                coverId={item.cover_i}
                cardWidth={160}
                onPress={() => onBookPress(item)}
              />
            </View>
          )}
        />
      ) : (
        <Text className="text-sm leading-[21px] text-[#999999]">
          No additional books found in your selected genres.
        </Text>
      )}
    </View>
  );
}
