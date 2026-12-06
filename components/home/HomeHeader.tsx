
import { View, Text, Pressable } from "react-native";

type HomeHeaderProps = {
  username: string;
  onEditPreferences: () => void;
};

export default function HomeHeader({
  username,
  onEditPreferences,
}: HomeHeaderProps) {
  return (
    <View className="mb-7 mt-2 px-5">
      <View className="flex-row items-start justify-between">
        <View className="flex-1 pr-3">
          <Text className="text-2xl font-bold tracking-wide text-[#9fca76]">
            @{username}
          </Text>

          <Text className="mt-1 text-sm leading-[21px] text-[#AAAAAA]">
            Ready to discover your next favourite book?
          </Text>
        </View>

        <Pressable
          onPress={onEditPreferences}
          accessibilityRole="button"
          accessibilityLabel="Edit reading preferences"
          className="rounded-full border border-[#285F55] px-3 py-2"
        >
          <Text className="text-xs font-semibold text-[#40C4AA]">
            Edit taste
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
