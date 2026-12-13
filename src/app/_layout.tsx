import { Stack } from "expo-router";
import { ThemeProvider } from "../context/ThemeContext";
import { useAppTheme } from "../hooks/useAppTheme";

function RootNavigator() {
  const { colors } = useAppTheme();

  return (
    <Stack
      screenOptions={{
        contentStyle: {
          backgroundColor: colors.background,
        },
      }}>
      <Stack.Screen
        name="(tabs)"
        options={{
          headerShown: false,
        }}
      />

      <Stack.Screen
        name="weather-details"
        options={{
          title: "Détails météo",
          headerStyle: {
            backgroundColor: colors.header,
          },
          headerTintColor: "#ffffff",
        }}
      />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <RootNavigator />
    </ThemeProvider>
  );
}
