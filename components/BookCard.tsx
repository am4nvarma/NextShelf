import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ActivityIndicator,
} from "react-native";
import { Image } from "expo-image";
import type { DimensionValue } from "react-native";

type BookCardProps = {
  title: string;
  author: string;
  publishedYear?: number;
  rating?: number;
  coverId?: number;
  onPress: () => void;
  cardWidth?: DimensionValue;
  compact?: boolean;
};

function BookCard({
  title,
  author,
  publishedYear,
  rating,
  coverId,
  onPress,
  cardWidth,
  compact = false,
}: BookCardProps) {
  const [imageLoaded, setImageLoaded] = React.useState(false);
  const [imageError, setImageError] = React.useState(false);

  React.useEffect(() => {
    setImageLoaded(false);
    setImageError(false);
  }, [coverId]);

  return (
    <Pressable
      style={[
        compact ? styles.compactCard : styles.card,
        cardWidth ? { width: cardWidth } : undefined,
      ]}
      onPress={onPress}
    >
      {coverId && !imageError ? (
        <View
          style={[
            styles.coverContainer,
            compact && styles.compactCoverContainer,
          ]}
        >
          {!imageLoaded && (
            <View style={styles.loadingPlaceholder}>
              <ActivityIndicator size="small" color="#C49A65" />
            </View>
          )}

          <Image
            source={{
              uri: `https://covers.openlibrary.org/b/id/${coverId}-M.jpg`,
            }}
            style={[
              styles.cover,
              { opacity: imageLoaded ? 1 : 0 },
            ]}
            contentFit="fill"
            cachePolicy="memory-disk"
            transition={200}
            contentPosition="center"
            onLoad={() => setImageLoaded(true)}
            onLoadStart={() => setImageLoaded(false)}
            onError={() => {
              setImageError(true);
              setImageLoaded(false);
            }}
          />
        </View>
      ) : (
        <View
          style={[
            styles.coverPlaceholder,
            compact && styles.compactCoverContainer,
          ]}
        >
          <Text style={styles.placeholderText}>No cover</Text>
        </View>
      )}

      <Text
        style={[
          styles.title,
          compact && styles.compactTitle,
        ]}
        numberOfLines={compact ? undefined : 2}
      >
        {title}
      </Text>

      <Text
        style={[
          styles.author,
          compact && styles.compactAuthor,
        ]}
      >
        {author}
      </Text>

      {!compact && (
        <View style={styles.footer}>
          {publishedYear !== undefined && (
            <Text style={styles.year}>{publishedYear}</Text>
          )}

          {rating !== undefined && (
            <Text style={styles.rating}>★ {rating}</Text>
          )}
        </View>
      )}
    </Pressable>
  );
}

export default React.memo(BookCard);

const styles = StyleSheet.create({
  // Existing standard card
  card: {
    width: "48%",
    padding: 12,
    marginVertical: 8,
    backgroundColor: "#191919",
    borderRadius: 12,
    minHeight: 320,
  },

  title: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#FFFFFF",
    minHeight: 40,
  },

  author: {
    fontSize: 14,
    color: "#AAAAAA",
    marginTop: 6,
  },

  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 12,
  },

  year: {
    fontSize: 12,
    color: "#40C4AA",
  },

  rating: {
    fontSize: 12,
    color: "#F5C451",
  },

  // Compact minimalist card
  compactCard: {
    width: 100,
    padding: 0,
    marginVertical: 0,
    backgroundColor: "transparent",
    borderRadius: 0,
    minHeight: undefined,
  },

  compactCoverContainer: {
    width: "100%",
    aspectRatio: 2 / 3,
    marginBottom: 8,
    borderRadius: 7,
    overflow: "hidden",
    backgroundColor: "#191919",
  },

  compactTitle: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: "600",
    color: "#F5EBDD",
    minHeight: undefined,
  },

  compactAuthor: {
    fontSize: 11,
    lineHeight: 15,
    color: "#99918A",
    marginTop: 3,
  },

  // Shared cover styles
  cover: {
    width: "100%",
    height: "100%",
  },

  coverPlaceholder: {
    width: "100%",
    aspectRatio: 2 / 3,
    borderRadius: 8,
    marginBottom: 10,
    backgroundColor: "#292929",
    alignItems: "center",
    justifyContent: "center",
  },

  placeholderText: {
    color: "#AAAAAA",
    fontSize: 13,
  },

  coverContainer: {
    width: "100%",
    aspectRatio: 2 / 3,
    marginBottom: 10,
    borderRadius: 10,
    overflow: "hidden",
    backgroundColor: "#292929",
  },

  loadingPlaceholder: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#292929",
  },
});