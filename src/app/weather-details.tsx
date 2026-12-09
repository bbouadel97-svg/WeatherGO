import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { getWeather } from "../services/weatherService";

type DailyWeather = {
  time: string[];
  temperature_2m_max: number[];
  temperature_2m_min: number[];
  weather_code: number[];
};

export default function WeatherDetailsScreen() {
  const [daily, setDaily] = useState<DailyWeather | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadForecast();
  }, []);

  async function loadForecast() {
    try {
      setLoading(true);
      setError("");

      const data = await getWeather(48.5734, 7.7521);

      setDaily(data.daily ?? null);
    } catch {
      setError("Impossible de charger les prévisions.");
    } finally {
      setLoading(false);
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
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text>Chargement des prévisions...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text>{error}</Text>

        <Pressable style={styles.button} onPress={loadForecast}>
          <Text style={styles.buttonText}>Réessayer</Text>
        </Pressable>
      </View>
    );
  }

  if (!daily || daily.time.length === 0) {
    return (
      <View style={styles.center}>
        <Text>Aucune prévision disponible.</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Strasbourg</Text>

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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f0f9ff",
  },
  content: {
    padding: 20,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f0f9ff",
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#2563eb",
    textAlign: "center",
  },
  subtitle: {
    fontSize: 18,
    textAlign: "center",
    marginVertical: 20,
  },
  card: {
    backgroundColor: "#ffffff",
    padding: 15,
    borderRadius: 12,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  date: {
    fontSize: 15,
    fontWeight: "600",
    flex: 1,
    textTransform: "capitalize",
  },
  icon: {
    fontSize: 30,
    marginHorizontal: 10,
  },
  max: {
    color: "#dc2626",
    fontWeight: "bold",
  },
  min: {
    color: "#2563eb",
    marginTop: 5,
  },
  button: {
    backgroundColor: "#2563eb",
    padding: 15,
    borderRadius: 10,
    marginTop: 20,
  },
  buttonText: {
    color: "#ffffff",
    fontWeight: "bold",
  },
});
