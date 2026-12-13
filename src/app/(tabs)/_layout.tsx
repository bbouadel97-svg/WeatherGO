import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { Pressable } from "react-native";
import { useAppTheme } from "../../hooks/useAppTheme";

export default function TabsLayout() {
  const { colors, isDark, toggleTheme } = useAppTheme();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.secondaryText,

        tabBarStyle: {
          backgroundColor: colors.card,
          borderTopColor: colors.border,
        },

        headerStyle: {
          backgroundColor: colors.header,
        },

        headerTintColor: "#ffffff",
        headerTitleAlign: "center",
        headerRight: () => (
          <Pressable
            onPress={toggleTheme}
            style={{ paddingHorizontal: 20 }}
            accessibilityRole="button"
            accessibilityLabel={
              isDark ? "Activer le mode clair" : "Activer le mode sombre"
            }>
            <Ionicons
              name={isDark ? "sunny-outline" : "moon-outline"}
              size={25}
              color="#ffffff"
            />
          </Pressable>
        ),
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: "Accueil",
          tabBarIcon: ({ color, size }) => (
            <Ionicons
              name="home-outline"
              size={size}
              color={typeof color === "string" ? color : colors.secondaryText}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="search"
        options={{
          title: "Recherche",
          tabBarIcon: ({ color, size }) => (
            <Ionicons
              name="search-outline"
              size={size}
              color={typeof color === "string" ? color : colors.secondaryText}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="favorites"
        options={{
          title: "Favoris",
          tabBarIcon: ({ color, size }) => (
            <Ionicons
              name="heart-outline"
              size={size}
              color={typeof color === "string" ? color : colors.secondaryText}
            />
          ),
        }}
      />
    </Tabs>
  );
}
