import { useEffect, useState } from "react";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { ActivityIndicator, Alert, StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import type { Recipe } from "@citrusworx/miamakes-shared";
import { deleteRecipe, getRecipeBySlug } from "@/api/recipes";
import { BannerArt } from "@/components/BannerArt";
import { Button } from "@/components/Button";
import { MemoryThread } from "@/components/MemoryThread";
import { Screen } from "@/components/Screen";
import { categoryLabel, categorySurface } from "@/lib/categories";
import { formatTotal } from "@/lib/format";
import { useSession } from "@/session/SessionProvider";
import { colors, fonts, radii, spacing } from "@/theme";

function messageOf(reason: unknown, fallback: string): string {
  return reason instanceof Error ? reason.message : fallback;
}

export default function RecipeDetailScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const router = useRouter();
  const { user } = useSession();
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!slug) {
      return;
    }

    let active = true;
    setRecipe(null);
    setError("");

    void getRecipeBySlug(slug)
      .then((row) => {
        if (active) {
          setRecipe(row);
        }
      })
      .catch((reason: unknown) => {
        if (active) {
          setError(messageOf(reason, "That recipe isn't on the shelf."));
        }
      });

    return () => {
      active = false;
    };
  }, [slug]);

  async function remove(current: Recipe): Promise<void> {
    setDeleting(true);
    try {
      await deleteRecipe(current.id);
      router.replace("/recipes");
    } catch (reason) {
      setError(messageOf(reason, "Could not delete that recipe."));
      setDeleting(false);
    }
  }

  function confirmDelete(current: Recipe): void {
    Alert.alert("Take this recipe off the shelf?", undefined, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          void remove(current);
        },
      },
    ]);
  }

  if (!recipe) {
    return (
      <Screen>
        <Stack.Screen options={{ title: "Recipe" }} />
        {error ? (
          <View style={styles.gate}>
            <Text style={styles.gateTitle}>Recipe not found</Text>
            <Text style={styles.note}>{error}</Text>
            <Button label="Back to recipes" onPress={() => router.replace("/recipes")} />
          </View>
        ) : (
          <View style={styles.loading}>
            <ActivityIndicator color={colors.purple} />
            <Text style={styles.note}>Setting a place at the table…</Text>
          </View>
        )}
      </Screen>
    );
  }

  const owner = Boolean(user && user.id === recipe.owner_id);

  return (
    <Screen>
      <Stack.Screen options={{ title: recipe.name }} />

      <BannerArt surface={categorySurface(recipe.category)} height={230} radius={radii.lg}>
        {recipe.photo_url ? (
          <Image
            source={{ uri: recipe.photo_url }}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
          />
        ) : null}
        <View style={styles.bannerCopy}>
          <Text style={styles.bannerMeta}>{categoryLabel(recipe.category)}</Text>
          <Text style={styles.bannerTitle}>{recipe.name}</Text>
        </View>
      </BannerArt>

      <View style={styles.metaRow}>
        <Text style={styles.meta}>{recipe.author || "Mia"}</Text>
        <Text style={styles.meta}>{formatTotal(recipe.prep_minutes, recipe.cook_minutes)}</Text>
        {recipe.visibility === "private" ? <Text style={styles.badge}>Private</Text> : null}
      </View>

      <Text style={styles.lede}>{recipe.description || "No note written down yet."}</Text>

      <View style={styles.panel}>
        <View style={styles.panelBar}>
          <Text style={styles.panelTitle}>What you will need</Text>
        </View>
        <View style={styles.panelBody}>
          {recipe.ingredients.length === 0 ? (
            <Text style={styles.note}>No ingredients written down.</Text>
          ) : (
            recipe.ingredients.map((item, index) => (
              <Text key={`ingredient-${index}`} style={styles.ingredient}>
                • {item}
              </Text>
            ))
          )}
        </View>
      </View>

      <View style={styles.panel}>
        <View style={styles.panelBar}>
          <Text style={styles.panelTitle}>Before you begin</Text>
        </View>
        <View style={styles.panelBody}>
          <Text style={styles.note}>{recipe.before_you_begin || "No notes for this one yet."}</Text>
        </View>
      </View>

      <View style={styles.panel}>
        <View style={styles.panelBar}>
          <Text style={styles.panelTitle}>Steps</Text>
        </View>
        <View style={styles.panelBody}>
          {recipe.steps.length === 0 ? (
            <Text style={styles.note}>No steps yet.</Text>
          ) : (
            recipe.steps.map((item, index) => (
              <Text key={`step-${index}`} style={styles.step}>
                {index + 1}. {item}
              </Text>
            ))
          )}
        </View>
      </View>

      {recipe.nutrition ? <Text style={styles.nutrition}>{recipe.nutrition}</Text> : null}

      {error ? <Text style={styles.error}>{error}</Text> : null}

      {owner ? (
        <View style={styles.ownerActions}>
          <Button
            label="Edit recipe"
            tone="ghost"
            onPress={() => router.push(`/recipe/${recipe.slug}/edit`)}
          />
          <Button
            label={deleting ? "Taking it off…" : "Delete recipe"}
            tone="ghost"
            disabled={deleting}
            onPress={() => confirmDelete(recipe)}
          />
        </View>
      ) : null}

      <MemoryThread recipeId={recipe.id} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  loading: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  note: {
    color: colors.textSoft,
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 21,
  },
  gate: {
    gap: spacing.md,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    backgroundColor: colors.surface,
  },
  gateTitle: {
    color: colors.heading,
    fontFamily: fonts.heading,
    fontSize: 24,
  },
  bannerCopy: {
    flex: 1,
    justifyContent: "flex-end",
    padding: spacing.lg,
    gap: spacing.xs,
  },
  bannerMeta: {
    color: "rgba(255,255,255,0.92)",
    fontFamily: fonts.bodySemiBold,
    fontSize: 11,
    letterSpacing: 1.2,
    textTransform: "uppercase",
  },
  bannerTitle: {
    color: "#ffffff",
    fontFamily: fonts.heading,
    fontSize: 30,
    lineHeight: 36,
    textShadowColor: "rgba(0, 0, 0, 0.45)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 8,
  },
  metaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: spacing.md,
  },
  meta: {
    color: colors.textMuted,
    fontFamily: fonts.body,
    fontSize: 13,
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
  lede: {
    color: colors.text,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 24,
  },
  panel: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    overflow: "hidden",
    backgroundColor: colors.surface,
  },
  panelBar: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    backgroundColor: colors.purple,
  },
  panelTitle: {
    color: "#ffffff",
    fontFamily: fonts.heading,
    fontSize: 19,
  },
  panelBody: {
    padding: spacing.lg,
    gap: spacing.sm,
  },
  ingredient: {
    color: colors.text,
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 22,
  },
  step: {
    color: colors.text,
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 23,
  },
  nutrition: {
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.greenSoft,
    borderRadius: radii.sm,
    backgroundColor: colors.greenTint,
    color: "#245c2a",
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 21,
  },
  error: {
    padding: spacing.md,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: "#f0c9c9",
    backgroundColor: "#fff1f1",
    color: "#a32b2b",
    fontFamily: fonts.body,
    fontSize: 13,
  },
  ownerActions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
});
