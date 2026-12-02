import { View, Text, StyleSheet, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";

export default function FeaturedCollection() {
  return (
    <Pressable style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.eyebrow}>EDITOR'S PICKS</Text>

        <Text style={styles.title}>
          Stories worth getting lost in.
        </Text>

        <Text style={styles.subtitle}>
          Explore handpicked reads for your next reading adventure.
        </Text>

        <View style={styles.exploreButton}>
          <Text style={styles.buttonText}>Explore Collection</Text>
          <Ionicons name="arrow-forward" size={16} color="#0B0B0B" />
        </View>
      </View>

      <View style={styles.iconContainer}>
        <Ionicons name="library-outline" size={64} color="#40C4AA" />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#191F1E",
    borderWidth: 1,
    borderColor: "#29443F",
    borderRadius: 20,
    padding: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 20,
    marginBottom: 28,
    overflow: "hidden",
  },

  content: {
    flex: 1,
    paddingRight: 10,
  },

  eyebrow: {
    color: "#40C4AA",
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1.5,
    marginBottom: 10,
  },

  title: {
    color: "#FFFFFF",
    fontSize: 21,
    fontWeight: "800",
    lineHeight: 27,
    marginBottom: 8,
  },

  subtitle: {
    color: "#A0A0A0",
    fontSize: 12,
    lineHeight: 19,
    marginBottom: 18,
  },

  exploreButton: {
    backgroundColor: "#40C4AA",
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 10,
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  buttonText: {
    color: "#0B0B0B",
    fontSize: 12,
    fontWeight: "700",
  },

  iconContainer: {
    marginLeft: 5,
  },
});