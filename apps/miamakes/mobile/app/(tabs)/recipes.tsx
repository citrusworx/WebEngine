import { useCallback, useEffect, useState } from "react";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import type { Recipe } from "@citrusworx/miamakes-shared";
import { listRecipes } from "@/api/recipes";
import { Button } from "@/components/Button";
import { RecipeCard } from "@/components/RecipeCard";
import { Screen } from "@/components/Screen";
import { CATEGORIES, categoryLabel, extraCategories } from "@/lib/categories";
import { useSession } from "@/session/SessionProvider";
import { colors, fonts, radii, spacing } from "@/theme";

function messageOf(reason: unknown, fallback: string): string {
  return reason instanceof Error ? reason.message : fallback;
}

export default function RecipesScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ category?: string }>();
  const { user, ready } = useSession();
  const [recipes, setRecipes] = useState<Recipe[] | null>(null);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState(params.category ?? "all");

  useEffect(() => {
    if (params.category) {
      setFilter(params.category);
    }
  }, [params.category]);

  useFocusEffect(
    useCallback(() => {
      if (!user) {
        setRecipes(null);
        return;
      }

      let active = true;
      setError("");

      void listRecipes()
        .then((rows) => {
          if (active) {
            setRecipes(rows);
          }
        })
        .catch((reason: unknown) => {
          if (active) {
            setError(messageOf(reason, "Could not load the recipe box."));
          }
        });

      return () => {
        active = false;
      };
    }, [user]),
  );

  if (!ready) {
    return (
      <Screen header>
        <View style={styles.loading}>
          <ActivityIndicator color={colors.purple} />
          <Text style={styles.note}>Checking your session…</Text>
        </View>
      </Screen>
    );
  }

  if (!user) {
    return (
      <Screen header>
        <View style={styles.gate}>
          <Text style={styles.gateTitle}>Sign in to open the recipe box</Text>
          <Text style={styles.note}>
            Recipes are shared between people. Sign in to browse the shelves and leave a memory.
          </Text>
          <Button label="Sign in" onPress={() => router.push("/login")} />
        </View>
      </Screen>
    );
  }

  const ids = [
    "all",
    ...CATEGORIES.map((category) => category.id),
    ...extraCategories((recipes ?? []).map((recipe) => recipe.category)),
  ];
  const visible =
    recipes === null
      ? null
      : filter === "all"
        ? recipes
        : recipes.filter((recipe) => recipe.category === filter);

  return (
    <Screen header>
      <Text style={styles.eyebrow}>The recipe box</Text>
      <Text style={styles.title}>Recipes</Text>
      <Text style={styles.lead}>
        Everything shared with the kitchen, plus your own private drafts.
      </Text>
      <Button label="Add a recipe" onPress={() => router.push("/recipe/new")} />

      <View style={styles.chips}>
        {ids.map((id) => (
          <Pressable
            key={id}
            accessibilityRole="button"
            accessibilityState={{ selected: filter === id }}
            onPress={() => setFilter(id)}
            style={[styles.chip, filter === id && styles.chipActive]}
          >
            <Text style={[styles.chipLabel, filter === id && styles.chipLabelActive]}>
              {id === "all" ? "All" : categoryLabel(id)}
            </Text>
          </Pressable>
        ))}
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      {visible === null ? (
        <View style={styles.loading}>
          <ActivityIndicator color={colors.purple} />
          <Text style={styles.note}>Looking through the recipe box…</Text>
        </View>
      ) : visible.length === 0 ? (
        <Text style={styles.note}>Nothing here yet. Add a recipe and it will wait on this shelf.</Text>
      ) : (
        <View style={styles.list}>
          {visible.map((recipe) => (
            <RecipeCard key={recipe.id} recipe={recipe} />
          ))}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  eyebrow: {
    color: colors.coralText,
    fontFamily: fonts.bodySemiBold,
    fontSize: 11,
    letterSpacing: 1.2,
    textTransform: "uppercase",
  },
  title: {
    marginTop: -spacing.sm,
    color: colors.heading,
    fontFamily: fonts.heading,
    fontSize: 32,
  },
  lead: {
    marginTop: -spacing.sm,
    color: colors.textMuted,
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 21,
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipActive: {
    backgroundColor: colors.purple,
    borderColor: colors.purple,
  },
  chipLabel: {
    color: colors.textMuted,
    fontFamily: fonts.bodyMedium,
    fontSize: 13,
  },
  chipLabelActive: {
    color: "#ffffff",
  },
  list: {
    gap: spacing.md,
  },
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
    fontSize: 26,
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
});
