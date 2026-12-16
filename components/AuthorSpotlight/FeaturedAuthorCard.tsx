import { View, Text, Pressable } from "react-native";
import { Image } from "expo-image";

import type { AuthorRecommendation } from "../../types/author";

type FeaturedAuthorCardProps = {
  author: AuthorRecommendation;
  onPress?: () => void;
};

export default function FeaturedAuthorCard({
  author,
  onPress,
}: FeaturedAuthorCardProps) {
  const cleanBio = author.bio
    ?.replace(/<[^>]*>/g, "")
    .replace(/\s+/g, " ")
    .trim();

  const shortBio =
    cleanBio && cleanBio.length > 180
      ? `${cleanBio.slice(0, 180).trim()}...`
      : cleanBio;

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      className="overflow-hidden rounded-3xl bg-[#1C2428]"
    >
      {/* Author portrait */}
      <View className="h-64 w-full bg-[#293438]">
        {author.photoUrl ? (
<Image
  source={{ uri: author.photoUrl }}
  style={{
    width: "100%",
    height: "100%",
  }}
  contentFit="cover"
  transition={300}
  onLoad={() => {
    console.log("AUTHOR IMAGE LOADED:", author.name);
  }}
  onError={(event) => {
    console.log(
      "AUTHOR IMAGE FAILED:",
      author.name,
      event.error
    );
  }}
/>
        ) : (
          <View className="flex-1 items-center justify-center">
            <Text className="text-6xl font-bold text-[#8CA19B]">
              {author.name.charAt(0)}
            </Text>
          </View>
        )}
      </View>

      {/* Author information */}
      <View className="p-5">
        <Text className="mb-2 text-xs font-semibold uppercase tracking-widest text-emerald-400">
          {author.isFavorite ? "From your favourites" : "Discover an author"}
        </Text>

        <Text className="text-2xl font-bold text-white">{author.name}</Text>

        {shortBio ? (
          <Text className="mt-3 text-sm leading-6 text-gray-300">
            {shortBio}
          </Text>
        ) : (
          <Text className="mt-3 text-sm italic text-gray-400">
            Discover the works of this author.
          </Text>
        )}

        <Text className="mt-4 text-sm leading-5 text-emerald-300">
          {author.recommendationReason}
        </Text>

        {/* Matched genres */}
        {author.matchedGenres.length > 0 && (
          <View className="mt-4 flex-row flex-wrap gap-2">
            {author.matchedGenres.map((genre) => (
              <View
                key={genre}
                className="rounded-full bg-[#303E42] px-3 py-1.5"
              >
                <Text className="text-xs capitalize text-gray-200">
                  {genre}
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* Featured book */}
        {author.featuredBook && (
          <View className="mt-5 border-t border-gray-700 pt-4">
            <Text className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">
              Featured book
            </Text>

            <Text className="text-base font-semibold text-white">
              {author.featuredBook.title}
            </Text>

            {author.featuredBook.firstPublishYear && (
              <Text className="mt-1 text-sm text-gray-400">
                {author.featuredBook.firstPublishYear}
              </Text>
            )}
          </View>
        )}
      </View>
    </Pressable>
  );
}
