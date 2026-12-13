import {
    createContext,
    ReactNode,
    useContext,
    useEffect,
    useState,
} from "react";

import AsyncStorage from "@react-native-async-storage/async-storage";
import { useColorScheme } from "react-native";
import { Colors } from "../constants/theme";

type ThemeContextType = {
  isDark: boolean;
  colors: typeof Colors.light;
  toggleTheme: () => void;
};

const ThemeContext = createContext<ThemeContextType | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const systemTheme = useColorScheme();

  const [isDark, setIsDark] = useState(systemTheme === "dark");

  useEffect(() => {
    async function loadTheme() {
      try {
        const savedTheme = await AsyncStorage.getItem("weathergo_theme");

        if (savedTheme !== null) {
          setIsDark(savedTheme === "dark");
        }
      } catch (error) {
        console.error("Erreur chargement thème :", error);
      }
    }

    loadTheme();
  }, []);

  async function toggleTheme() {
    const newTheme = !isDark;

    setIsDark(newTheme);

    try {
      await AsyncStorage.setItem(
        "weathergo_theme",
        newTheme ? "dark" : "light",
      );
    } catch (error) {
      console.error("Erreur sauvegarde thème :", error);
    }
  }

  return (
    <ThemeContext.Provider
      value={{
        isDark,
        colors: isDark ? Colors.dark : Colors.light,
        toggleTheme,
      }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useThemeContext() {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error("ThemeProvider manquant");
  }

  return context;
}
