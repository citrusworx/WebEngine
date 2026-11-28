import { useRouter } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useSession } from "@/session/SessionProvider";
import { colors, fonts, spacing } from "@/theme";

export function ScreenHeader() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, signOut } = useSession();

  return (
    <View style={[styles.header, { paddingTop: insets.top + spacing.sm }]}>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel="Mia Makes, home"
        onPress={() => router.navigate("/")}
      >
        <Text style={styles.brand}>Mia Makes</Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        onPress={() => {
          if (user) {
            void signOut();
          } else {
            router.push("/login");
          }
        }}
      >
        <Text style={styles.action}>{user ? `${user.display_name} · Sign out` : "Sign in"}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
    backgroundColor: colors.coralSolid,
  },
  brand: {
    color: "#ffffff",
    fontFamily: fonts.heading,
    fontSize: 22,
  },
  action: {
    color: "#ffffff",
    fontFamily: fonts.bodyMedium,
    fontSize: 13,
  },
});
