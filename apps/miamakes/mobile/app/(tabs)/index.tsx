import { useRouter } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { BannerArt } from "@/components/BannerArt";
import { Button } from "@/components/Button";
import { Screen } from "@/components/Screen";
import { CATEGORIES } from "@/lib/categories";
import { useSession } from "@/session/SessionProvider";
import { colors, fonts, radii, spacing } from "@/theme";

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useSession();

  return (
    <Screen header>
      <BannerArt surface="mm-photo-extra" height={320} radius={radii.xl}>
        <View style={styles.hero}>
          <Text style={styles.eyebrow}>Mia's kitchen</Text>
          <Text style={styles.title}>Recipes, and the memories behind them.</Text>
          <Text style={styles.lead}>
            A shared recipe box for the people who cook together. Browse the shelves, add a dish,
            and leave the story beside it.
          </Text>
          <View style={styles.actions}>
            <Button label="Open the recipe box" onPress={() => router.navigate("/recipes")} />
            {!user ? (
              <Button
                label="Make an account"
                tone="ghostLight"
                onPress={() => router.push("/register")}
              />
            ) : null}
          </View>
        </View>
      </BannerArt>

      <Text style={styles.sectionTitle}>Shelves</Text>
      <Text style={styles.sectionLead}>Three places to start. Every recipe lands on one of them.</Text>

      {CATEGORIES.map((category) => (
        <Pressable
          key={category.id}
          accessibilityRole="button"
          accessibilityLabel={`${category.label}. ${category.blurb}`}
          onPress={() =>
            router.navigate({ pathname: "/recipes", params: { category: category.id } })
          }
        >
          <BannerArt surface={category.surface} height={150} radius={radii.lg}>
            <View style={styles.shelf}>
              <Text style={styles.shelfLabel}>{category.label}</Text>
              <Text style={styles.shelfBlurb}>{category.blurb}</Text>
            </View>
          </BannerArt>
        </Pressable>
      ))}

      <Text style={styles.sectionTitle}>Cook together, remember together</Text>

      <View style={styles.howCard}>
        <Text style={styles.howTitle}>Keep the recipe</Text>
        <Text style={styles.howBody}>
          Write down the dish the way it actually gets made, not the way a magazine would print it.
        </Text>
      </View>
      <View style={styles.howCard}>
        <Text style={styles.howTitle}>Share the shelf</Text>
        <Text style={styles.howBody}>
          Everyone who signs in can read the shared recipes. Drafts stay private until you publish
          them.
        </Text>
      </View>
      <View style={styles.howCard}>
        <Text style={styles.howTitle}>Leave the memory</Text>
        <Text style={styles.howBody}>
          The first cold night, the too-thick cinnamon rolls, the person who always asked for
          seconds.
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    flex: 1,
    justifyContent: "flex-end",
    padding: spacing.lg,
    paddingTop: spacing.xl,
    gap: spacing.sm,
  },
  eyebrow: {
    color: "#ffe1e1",
    fontFamily: fonts.bodySemiBold,
    fontSize: 11,
    letterSpacing: 1.2,
    textTransform: "uppercase",
  },
  title: {
    color: "#ffffff",
    fontFamily: fonts.heading,
    fontSize: 32,
    lineHeight: 38,
    textShadowColor: "rgba(0, 0, 0, 0.45)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 8,
  },
  lead: {
    color: "rgba(255,255,255,0.94)",
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 21,
    textShadowColor: "rgba(0, 0, 0, 0.35)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 5,
  },
  actions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  sectionTitle: {
    marginTop: spacing.md,
    color: colors.heading,
    fontFamily: fonts.heading,
    fontSize: 26,
  },
  sectionLead: {
    marginTop: -spacing.sm,
    color: colors.textMuted,
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 21,
  },
  shelf: {
    flex: 1,
    justifyContent: "flex-end",
    padding: spacing.lg,
    gap: spacing.xs,
  },
  shelfLabel: {
    color: "#ffffff",
    fontFamily: fonts.heading,
    fontSize: 26,
  },
  shelfBlurb: {
    color: "rgba(255,255,255,0.94)",
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 19,
  },
  howCard: {
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    backgroundColor: colors.surface,
    gap: spacing.xs,
  },
  howTitle: {
    color: colors.heading,
    fontFamily: fonts.heading,
    fontSize: 20,
  },
  howBody: {
    color: colors.textMuted,
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 21,
  },
});
