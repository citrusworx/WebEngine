import { useRouter } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { Button } from "@/components/Button";
import { Screen } from "@/components/Screen";
import { colors, fonts, spacing } from "@/theme";

export default function NotFoundScreen() {
  const router = useRouter();

  return (
    <Screen>
      <View style={styles.wrap}>
        <Text style={styles.eyebrow}>404</Text>
        <Text style={styles.title}>That page isn't in the kitchen</Text>
        <Text style={styles.note}>
          The link may be old, or the recipe may have been taken off the shelf.
        </Text>
        <Button label="Back home" onPress={() => router.replace("/")} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.md,
  },
  eyebrow: {
    color: colors.coralText,
    fontFamily: fonts.bodySemiBold,
    fontSize: 11,
    letterSpacing: 1.2,
    textTransform: "uppercase",
  },
  title: {
    color: colors.heading,
    fontFamily: fonts.heading,
    fontSize: 30,
  },
  note: {
    color: colors.textMuted,
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 21,
  },
});
