import { View, Text, Pressable } from "react-native";
import { Image } from "expo-image";

import type { AuthorRecommendation } from "../../types/author";

type AuthorMiniCardProps = {
  author: AuthorRecommendation;
  onPress?: () => void;
};

export default function AuthorMiniCard({
  author,
  onPress,
}: AuthorMiniCardProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      className="w-40 overflow-hidden rounded-2xl bg-[#1C2428]"
    >
      {/* Author portrait */}
      <View className="h-40 w-full items-center justify-center bg-[#293438]">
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
              console.log("AUTHOR IMAGE FAILED:", author.name, event.error);
            }}
          />
        ) : (
          <Text className="text-5xl font-bold text-[#8CA19B]">
            {author.name.charAt(0)}
          </Text>
        )}
      </View>

      {/* Author details */}
      <View className="p-3">
        <Text numberOfLines={1} className="text-base font-bold text-white">
          {author.name}
        </Text>

        <Text className="mt-1 text-xs font-medium text-emerald-400">
          {author.isFavorite ? "Your favourite" : "New discovery"}
        </Text>

        <Text
          numberOfLines={2}
          className="mt-2 text-xs leading-5 text-gray-400"
        >
          {author.recommendationReason}
        </Text>

        {author.featuredBook && (
          <View className="mt-3 border-t border-gray-700 pt-2">
            <Text className="text-xs text-gray-500">Featured book</Text>

            <Text
              numberOfLines={2}
              className="mt-1 text-xs font-semibold text-gray-200"
            >
              {author.featuredBook.title}
            </Text>
          </View>
        )}
      </View>
    </Pressable>
  );
}
