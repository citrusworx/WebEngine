import { useRouter } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { Recipe } from "@citrusworx/miamakes-shared";
import { categoryLabel } from "@/lib/categories";
import { formatPair } from "@/lib/format";
import { colors, fonts, radii, spacing } from "@/theme";

export function RecipeCard({ recipe }: { recipe: Recipe }) {
  const router = useRouter();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${recipe.name}. Read recipe.`}
      onPress={() => router.push(`/recipe/${recipe.slug}`)}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.top}>
        <Text style={styles.category}>{categoryLabel(recipe.category)}</Text>
        {recipe.visibility === "private" ? <Text style={styles.badge}>Private</Text> : null}
      </View>
      <Text style={styles.title}>{recipe.name}</Text>
      <Text style={styles.author}>{recipe.author || "Mia"}</Text>
      <Text style={styles.description} numberOfLines={3}>
        {recipe.description || "No note written down yet."}
      </Text>
      <Text style={styles.meta}>{formatPair(recipe.prep_minutes, recipe.cook_minutes)}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.xs,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: "#e6e6e6",
    borderRadius: radii.lg,
    backgroundColor: colors.surface,
  },
  pressed: {
    borderColor: colors.coral,
    opacity: 0.95,
  },
  top: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  category: {
    color: colors.coralText,
    fontFamily: fonts.bodySemiBold,
    fontSize: 10,
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radii.pill,
    backgroundColor: colors.purpleSoft,
    color: colors.purpleStrong,
    fontFamily: fonts.bodySemiBold,
    fontSize: 10,
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  title: {
    color: colors.heading,
    fontFamily: fonts.heading,
    fontSize: 22,
  },
  author: {
    color: colors.textSoft,
    fontFamily: fonts.body,
    fontSize: 13,
  },
  description: {
    color: colors.textMuted,
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 21,
  },
  meta: {
    marginTop: spacing.xs,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    color: colors.textSoft,
    fontFamily: fonts.body,
    fontSize: 12,
  },
});
