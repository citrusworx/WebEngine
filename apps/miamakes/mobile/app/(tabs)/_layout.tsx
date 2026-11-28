import { FontAwesome } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { colors, fonts } from "@/theme";

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: "#ffffff",
        tabBarInactiveTintColor: "rgba(255,255,255,0.72)",
        tabBarStyle: { backgroundColor: colors.coralSolid, borderTopWidth: 0 },
        tabBarLabelStyle: { fontFamily: fonts.bodyMedium, fontSize: 11 },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarIcon: ({ color, size }) => (
            <FontAwesome
              name="home"
              size={size}
              color={typeof color === "string" ? color : "#ffffff"}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="recipes"
        options={{
          title: "Recipes",
          tabBarIcon: ({ color, size }) => (
            <FontAwesome
              name="book"
              size={size}
              color={typeof color === "string" ? color : "#ffffff"}
            />
          ),
        }}
      />
    </Tabs>
  );
}
