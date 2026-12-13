import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useAppTheme } from "../../hooks/useAppTheme";

import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { getCurrentLocation } from "../../services/locationService";
import { getWeather } from "../../services/weatherService";

type Weather = {
  temperature_2m: number;
  relative_humidity_2m: number;
  wind_speed_10m: number;
  weather_code: number;
};

export default function HomeScreen() {
  const { colors } = useAppTheme();
  const styles = createStyles(colors);
  const [weather, setWeather] = useState<Weather | null>(null);
  const [loading, setLoading] = useState(true);
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState("");
  const [locationMessage, setLocationMessage] = useState("");

  const [cityName, setCityName] = useState("Strasbourg");
  const [latitude, setLatitude] = useState(48.5734);
  const [longitude, setLongitude] = useState(7.7521);

  useEffect(() => {
    loadWeather(latitude, longitude);
  }, [latitude, longitude]);

  async function loadWeather(lat: number, lon: number) {
    try {
      setLoading(true);
      setError("");
      setWeather(null);

      const data = await getWeather(lat, lon);

      setWeather(data.current ?? null);
    } catch {
      setError("Impossible de charger la météo.");
    } finally {
      setLoading(false);
    }
  }

  async function handleLocation() {
    if (locating) return;

    try {
      setLocating(true);
      setLocationMessage("");

      const position = await getCurrentLocation();

      if (!position) {
        setLocationMessage(
          "Permission refusée. Vous pouvez rechercher une ville manuellement.",
        );
        return;
      }

      setCityName("Ma position");
      setLatitude(position.latitude);
      setLongitude(position.longitude);
    } catch {
      setLocationMessage(
        "Impossible de récupérer votre position. Vérifiez votre GPS.",
      );
    } finally {
      setLocating(false);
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

  function openDetails() {
    router.push({
      pathname: "/weather-details",
      params: {
        name: cityName,
        latitude: String(latitude),
        longitude: String(longitude),
      },
    });
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>WeatherGo</Text>

      <Text style={styles.city}>{cityName}</Text>

      {loading ? (
        <View style={styles.status}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={{ color: colors.text }}>Chargement de la météo...</Text>
        </View>
      ) : error ? (
        <View style={styles.status}>
          <Text style={styles.error}>{error}</Text>

          <Pressable
            style={styles.button}
            onPress={() => loadWeather(latitude, longitude)}>
            <Text style={styles.buttonText}>Réessayer</Text>
          </Pressable>
        </View>
      ) : !weather ? (
        <Text style={styles.status}>Aucune donnée disponible.</Text>
      ) : (
        <>
          <Text style={styles.weatherIcon}>
            {getWeatherIcon(weather.weather_code)}
          </Text>

          <Text style={styles.temperature}>{weather.temperature_2m} °C</Text>

          <View style={styles.weatherCard}>
            <View style={styles.infoRow}>
              <Ionicons name="water-outline" size={25} color="#2563eb" />
              <Text style={styles.info}>
                Humidité : {weather.relative_humidity_2m} %
              </Text>
            </View>

            <View style={styles.infoRow}>
              <Ionicons name="speedometer-outline" size={25} color="#2563eb" />
              <Text style={styles.info}>
                Vent : {weather.wind_speed_10m} km/h
              </Text>
            </View>
          </View>

          <Pressable style={styles.button} onPress={openDetails}>
            <Text style={styles.buttonText}>Voir les détails météo</Text>
          </Pressable>
        </>
      )}

      <Pressable
        style={[styles.locationButton, locating && { opacity: 0.5 }]}
        onPress={handleLocation}
        disabled={locating || loading}>
        {locating ? (
          <ActivityIndicator color={colors.primary} />
        ) : (
          <Ionicons name="locate-outline" size={24} color={colors.primary} />
        )}

        <Text style={styles.locationButtonText}>
          {locating ? "Localisation en cours..." : "Utiliser ma position"}
        </Text>
      </Pressable>

      {locationMessage !== "" && (
        <Text style={styles.error}>{locationMessage}</Text>
      )}

      <Pressable onPress={() => router.push("/search")}>
        <Text style={styles.searchLink}>Rechercher une autre ville</Text>
      </Pressable>
    </ScrollView>
  );
}

const createStyles = (colors: ReturnType<typeof useAppTheme>["colors"]) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    content: {
      flexGrow: 1,
      alignItems: "center",
      justifyContent: "center",
      padding: 24,
    },
    title: {
      fontSize: 32,
      fontWeight: "bold",
      color: colors.primary,
      marginBottom: 15,
    },
    city: {
      fontSize: 25,
      fontWeight: "600",
      color: colors.text,
    },
    weatherIcon: {
      fontSize: 90,
      marginTop: 15,
    },
    temperature: {
      fontSize: 72,
      fontWeight: "bold",
      color: colors.primary,
      marginVertical: 10,
    },
    weatherCard: {
      backgroundColor: colors.card,
      padding: 22,
      borderRadius: 20,
      width: "100%",
      maxWidth: 400,
      gap: 18,
      borderWidth: 1,
      borderColor: colors.border,
    },
    infoRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
    },
    info: {
      fontSize: 17,
      color: colors.text,
    },
    button: {
      backgroundColor: "#2563eb",
      padding: 17,
      borderRadius: 15,
      marginTop: 20,
      alignItems: "center",
      width: "100%",
      maxWidth: 400,
    },
    buttonText: {
      color: "#ffffff",
      fontWeight: "bold",
      fontSize: 16,
    },
    locationButton: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 10,
      borderWidth: 1,
      borderColor: colors.primary,
      borderRadius: 15,
      padding: 16,
      marginTop: 15,
      width: "100%",
      maxWidth: 400,
    },
    locationButtonText: {
      color: colors.primary,
      fontWeight: "bold",
      fontSize: 16,
    },
    error: {
      color: colors.error,
      textAlign: "center",
      marginTop: 15,
    },
    searchLink: {
      color: colors.primary,
      textDecorationLine: "underline",
      marginTop: 20,
    },
    status: {
      alignItems: "center",
      padding: 20,
      gap: 10,
      color: colors.text,
    },
  });
