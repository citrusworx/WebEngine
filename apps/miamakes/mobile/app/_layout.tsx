import "react-native-gesture-handler";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ActivityIndicator, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SessionProvider } from "@/session/SessionProvider";
import { useAppFonts } from "@/theme/fonts";
import { colors, fonts } from "@/theme";

export default function RootLayout() {
  const [loaded, error] = useAppFonts();

  if (error) {
    throw error;
  }

  if (!loaded) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.page }}>
        <ActivityIndicator color={colors.purple} />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SessionProvider>
        <StatusBar style="light" />
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: colors.coralSolid },
            headerTintColor: "#ffffff",
            headerTitleStyle: { fontFamily: fonts.heading, fontSize: 18 },
            contentStyle: { backgroundColor: colors.page },
          }}
        >
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="login" options={{ title: "Sign in" }} />
          <Stack.Screen name="register" options={{ title: "Make an account" }} />
          <Stack.Screen name="recipe/new" options={{ title: "Add a recipe" }} />
          <Stack.Screen name="recipe/[slug]/index" options={{ title: "Recipe" }} />
          <Stack.Screen name="recipe/[slug]/edit" options={{ title: "Edit recipe" }} />
        </Stack>
      </SessionProvider>
    </GestureHandlerRootView>
  );
}
