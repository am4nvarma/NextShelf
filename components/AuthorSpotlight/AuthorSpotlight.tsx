import { View, Text, ScrollView, Pressable } from "react-native";

import FeaturedAuthorCard from "./FeaturedAuthorCard";
import AuthorMiniCard from "./AuthorMiniCard";

import type { AuthorSpotlightData } from "../../types/author";

type AuthorSpotlightProps = {
  spotlight: AuthorSpotlightData | null;
  isLoading: boolean;
  hasError: boolean;
  onRetry?: () => void;
};

export default function AuthorSpotlight({
  spotlight,
  isLoading,
  hasError,
  onRetry,
}: AuthorSpotlightProps) {
  // Loading state
  if (isLoading) {
    return (
      <View className="mt-8 px-5">
        <Text className="text-2xl font-bold text-white">
          Author Spotlight
        </Text>

        <View className="mt-4 h-72 items-center justify-center rounded-3xl bg-[#1C2428]">
          <Text className="text-sm text-gray-400">
            Discovering authors for you...
          </Text>
        </View>
      </View>
    );
  }

  // Error state
  if (hasError) {
    return (
      <View className="mt-8 px-5">
        <Text className="text-2xl font-bold text-white">
          Author Spotlight
        </Text>

        <View className="mt-4 items-center rounded-3xl bg-[#1C2428] p-6">
          <Text className="text-center text-sm text-gray-400">
            We couldn't load your author recommendations.
          </Text>

          {onRetry && (
            <Pressable
              onPress={onRetry}
              className="mt-4 rounded-full bg-emerald-500 px-5 py-2"
            >
              <Text className="font-semibold text-black">
                Try Again
              </Text>
            </Pressable>
          )}
        </View>
      </View>
    );
  }

  // Empty state
  if (!spotlight || spotlight.authors.length === 0) {
    return null;
  }

  // Prefer a new discovery for the large featured card.
  const featuredAuthor =
    spotlight.authors.find((author) => !author.isFavorite) ??
    spotlight.authors[0];

  // Display all remaining authors in the smaller cards.
  const otherAuthors = spotlight.authors.filter(
    (author) => author.authorKey !== featuredAuthor.authorKey,
  );

  return (
    <View className="mt-8">
      {/* Section heading */}
      <View className="mb-4 px-5">
        <Text className="text-2xl font-bold text-white">
          Author Spotlight
        </Text>

        <Text className="mt-1 text-sm text-gray-400">
          Authors worth discovering, chosen around your reading taste.
        </Text>
      </View>

      {/* Featured author */}
      <View className="px-5">
        <FeaturedAuthorCard author={featuredAuthor} />
      </View>

      {/* Other authors */}
      {otherAuthors.length > 0 && (
        <View className="mt-6">
          <Text className="mb-3 px-5 text-lg font-semibold text-white">
            More authors to explore
          </Text>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            className="pl-5"
          >
            {otherAuthors.map((author) => (
              <View
                key={author.authorKey}
                className="mr-3"
              >
                <AuthorMiniCard author={author} />
              </View>
            ))}
          </ScrollView>
        </View>
      )}
    </View>
  );
}