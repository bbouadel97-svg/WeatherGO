import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useAppTheme } from "../hooks/useAppTheme";
import {
  addFavorite,
  isFavorite,
  removeFavorite,
} from "../services/favoritesService";

import { getWeather } from "../services/weatherService";

type DailyWeather = {
  time: string[];
  temperature_2m_max: number[];
  temperature_2m_min: number[];
  weather_code: number[];
};

export default function WeatherDetailsScreen() {
  const { colors, isDark } = useAppTheme();
  const styles = createStyles(colors, isDark);
  const params = useLocalSearchParams<{
    name?: string;
    latitude?: string;
    longitude?: string;
  }>();

  const cityName = params.name ?? "Strasbourg";
  const latitude = Number(params.latitude ?? 48.5734);
  const longitude = Number(params.longitude ?? 7.7521);
  const [daily, setDaily] = useState<DailyWeather | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const cityId = `${latitude}_${longitude}`;

  const [favorite, setFavorite] = useState(false);
  const [savingFavorite, setSavingFavorite] = useState(false);
  const [favoriteError, setFavoriteError] = useState("");

  const checkFavorite = useCallback(async () => {
    try {
      const result = await isFavorite(latitude, longitude);
      setFavorite(result);
    } catch {
      setFavoriteError("Impossible de lire les favoris.");
    }
  }, [latitude, longitude]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void checkFavorite();
    }, 0);

    return () => clearTimeout(timer);
  }, [checkFavorite]);

  const loadForecast = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getWeather(latitude, longitude);

      setDaily(data.daily ?? null);
    } catch {
      setError("Impossible de charger les prévisions.");
    } finally {
      setLoading(false);
    }
  }, [latitude, longitude]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadForecast();
    }, 0);

    return () => clearTimeout(timer);
  }, [loadForecast]);

  async function toggleFavorite() {
    if (savingFavorite) return;

    try {
      setSavingFavorite(true);
      setFavoriteError("");

      if (favorite) {
        await removeFavorite(cityId);
        setFavorite(false);
      } else {
        await addFavorite({
          name: cityName,
          latitude,
          longitude,
        });

        setFavorite(true);
      }
    } catch {
      setFavoriteError("Impossible de modifier les favoris.");
    } finally {
      setSavingFavorite(false);
    }
  }

  function getWeatherIcon(code: number) {
    if (code === 0) return "☀️";
    if (code <= 2) return "⛅";
    if (code === 3) return "☁️";
    if (code === 45 || code === 48) return "🌫️";
    if (code >= 71 && code <= 77) return "❄️";
    if (code === 85 || code === 86) return "❄️";
    if (code >= 95) return "⛈️";

    return "🌧️";
  }

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text>Chargement des prévisions...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.error }}>{error}</Text>

        <Pressable style={styles.button} onPress={loadForecast}>
          <Text style={styles.buttonText}>Réessayer</Text>
        </Pressable>
      </View>
    );
  }

  if (!daily || daily.time.length === 0) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.secondaryText }}>
          Aucune prévision disponible.
        </Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}>
      <Text style={styles.title}>{cityName}</Text>
      <Pressable
        onPress={toggleFavorite}
        disabled={savingFavorite}
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          marginVertical: 15,
          gap: 8,
          opacity: savingFavorite ? 0.5 : 1,
        }}>
        <Ionicons
          name={favorite ? "heart" : "heart-outline"}
          size={28}
          color={colors.error}
        />

        <Text style={{ color: colors.error, fontWeight: "bold" }}>
          {favorite ? "Retirer des favoris" : "Ajouter aux favoris"}
        </Text>
      </Pressable>

      {favoriteError !== "" && (
        <Text style={{ color: colors.error, textAlign: "center" }}>
          {favoriteError}
        </Text>
      )}

      <Text style={styles.subtitle}>Prévisions sur 7 jours</Text>

      {daily.time.map((date, index) => (
        <View key={date} style={styles.card}>
          <Text style={styles.date}>
            {new Date(date + "T12:00:00").toLocaleDateString("fr-FR", {
              weekday: "long",
              day: "numeric",
              month: "short",
            })}
          </Text>

          <Text style={styles.icon}>
            {getWeatherIcon(daily.weather_code[index])}
          </Text>

          <View>
            <Text style={styles.max}>
              Max : {daily.temperature_2m_max[index]} °C
            </Text>

            <Text style={styles.min}>
              Min : {daily.temperature_2m_min[index]} °C
            </Text>
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

const createStyles = (
  colors: ReturnType<typeof useAppTheme>["colors"],
  isDark: boolean,
) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    content: {
      padding: 20,
    },
    center: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: colors.background,
    },
    title: {
      fontSize: 30,
      fontWeight: "bold",
      color: colors.primary,
      textAlign: "center",
    },
    subtitle: {
      fontSize: 18,
      color: colors.text,
      textAlign: "center",
      marginVertical: 20,
    },
    card: {
      backgroundColor: colors.card,
      padding: 16,
      borderRadius: 15,
      marginBottom: 12,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      borderWidth: 1,
      borderColor: colors.border,
    },
    date: {
      fontSize: 15,
      fontWeight: "600",
      color: colors.text,
      flex: 1,
      textTransform: "capitalize",
    },
    icon: {
      fontSize: 32,
      marginHorizontal: 10,
    },
    max: {
      color: isDark ? "#fca5a5" : "#dc2626",
      fontWeight: "bold",
    },
    min: {
      color: colors.primary,
      marginTop: 5,
    },
    button: {
      backgroundColor: "#2563eb",
      padding: 15,
      borderRadius: 12,
      marginTop: 20,
    },
    buttonText: {
      color: "#ffffff",
      fontWeight: "bold",
    },
  });
