import { View, Text, Pressable } from "react-native";
import { Image } from "expo-image";
import type { DailyBookRecommendation } from "../../services/dailyBookRecommendationApi";

type TodaysRecommendationProps = {
  recommendation: DailyBookRecommendation | null;
  isLoading: boolean;
  hasError: boolean;
  onPress: () => void;
};

export default function TodaysRecommendation({
  recommendation,
  isLoading,
  hasError,
  onPress,
}: TodaysRecommendationProps) {
  if (isLoading) {
    return (
      <View className="mx-5 mb-8 rounded-3xl bg-[#171310] p-5">
        <Text className="mb-3 text-xs font-bold uppercase tracking-[3px] text-[#C49A65]">
          Today's Recommendation
        </Text>

        <View className="h-48 items-center justify-center rounded-2xl bg-[#24201C]">
          <Text className="text-sm text-[#AAA19A]">
            Finding your next great read...
          </Text>
        </View>
      </View>
    );
  }

  if (hasError) {
    return (
      <View className="mx-5 mb-8 rounded-3xl bg-[#171310] p-5">
        <Text className="mb-2 text-xs font-bold uppercase tracking-[3px] text-[#C49A65]">
          Today's Recommendation
        </Text>

        <Text className="text-sm leading-6 text-[#AAA19A]">
          We couldn't load your recommendation right now. Please try again
          later.
        </Text>
      </View>
    );
  }

  if (!recommendation) return null;

  const book = recommendation.book;

  const coverUrl = book.cover_i
    ? `https://covers.openlibrary.org/b/id/${book.cover_i}-L.jpg`
    : null;

  const authorNames = book.author_name?.join(", ") || "Unknown author";

  return (
    <View className="mx-5 mb-8 overflow-hidden rounded-3xl bg-[#171310]">
      {/* Section heading */}
      <View className="px-5 pt-6">
        <Text className="text-xs font-bold uppercase tracking-[3px] text-[#C49A65]">
          Today's Recommendation
        </Text>

        <Text className="mt-2 text-2xl font-bold text-[#F5EBDD]">
          Your next great read.
        </Text>

        <Text className="mt-1 text-sm text-[#AAA19A]">
          A book selected around your reading taste.
        </Text>
      </View>

      {/* Book details */}
      <View className="mt-6 flex-row px-5">
        <View className="h-52 w-36 overflow-hidden rounded-xl bg-[#29231E]">
          {coverUrl ? (
            <Image
              source={{ uri: coverUrl }}
              style={{ width: "100%", height: "100%" }}
              contentFit="cover"
              transition={300}
            />
          ) : (
            <View className="flex-1 items-center justify-center p-3">
              <Text className="text-center text-xs text-[#AAA19A]">
                Cover unavailable
              </Text>
            </View>
          )}
        </View>

        <View className="ml-5 flex-1 justify-center">
          <Text className="text-xl font-bold leading-7 text-[#F5EBDD]">
            {book.title}
          </Text>

          <Text className="mt-2 text-sm text-[#C49A65]">
            {authorNames}
          </Text>

          {book.first_publish_year ? (
            <Text className="mt-2 text-xs text-[#AAA19A]">
              First published {book.first_publish_year}
            </Text>
          ) : null}
        </View>
      </View>

      {/* Personalised explanation */}
      <View className="mx-5 mt-6 rounded-2xl bg-[#24201C] p-4">
        <Text className="mb-2 text-xs font-bold uppercase tracking-widest text-[#C49A65]">
          Why we picked this
        </Text>

        <Text className="text-sm leading-6 text-[#E0D5C8]">
          {recommendation.recommendationReason}
        </Text>
      </View>

      {/* Matching genres */}
      {recommendation.matchedGenres.length > 0 && (
        <View className="mt-5 px-5">
          <Text className="mb-3 text-xs font-semibold uppercase tracking-widest text-[#AAA19A]">
            Matches your interests
          </Text>

          <View className="flex-row flex-wrap gap-2">
            {recommendation.matchedGenres.map((genre) => (
              <View
                key={genre}
                className="rounded-full border border-[#725638] px-3 py-2"
              >
                <Text className="text-xs capitalize text-[#D8B88D]">
                  {genre}
                </Text>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* Discover button */}
      <Pressable
        onPress={onPress}
        className="mx-5 mb-6 mt-6 items-center rounded-xl bg-[#C49A65] py-4 active:opacity-80"
      >
        <Text className="font-bold text-[#171310]">
          Discover This Book →
        </Text>
      </Pressable>
    </View>
  );
}