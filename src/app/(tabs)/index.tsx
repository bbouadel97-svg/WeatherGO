import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { getWeather } from "../../services/weatherService";

type Weather = {
  temperature_2m: number;
  relative_humidity_2m: number;
  wind_speed_10m: number;
  weather_code: number;
};

export default function HomeScreen() {
  const [weather, setWeather] = useState<Weather | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadWeather();
  }, []);

  async function loadWeather() {
    try {
      setLoading(true);
      setError("");

      const data = await getWeather(48.5734, 7.7521);

      setWeather(data.current ?? null);
    } catch (err) {
      console.error("Erreur API :", err);

      setError(
        err instanceof Error ? err.message : "Impossible de charger la météo.",
      );
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text>Chargement de la météo...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <Text>{error}</Text>

        <Pressable style={styles.button} onPress={loadWeather}>
          <Text style={styles.buttonText}>Réessayer</Text>
        </Pressable>
      </View>
    );
  }

  if (!weather) {
    return (
      <View style={styles.container}>
        <Text>Aucune donnée disponible.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>WeatherGo</Text>

      <Text style={styles.city}>Strasbourg</Text>

      <Text style={styles.temperature}>{weather.temperature_2m} °C</Text>

      <Text style={styles.info}>
        Humidité : {weather.relative_humidity_2m} %
      </Text>

      <Text style={styles.info}>Vent : {weather.wind_speed_10m} km/h</Text>

      <Pressable
        style={styles.button}
        onPress={() => router.push("/weather-details")}>
        <Text style={styles.buttonText}>Voir les détails météo</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f0f9ff",
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#2563eb",
    marginBottom: 20,
  },
  city: {
    fontSize: 24,
    fontWeight: "600",
  },
  temperature: {
    fontSize: 64,
    fontWeight: "bold",
    color: "#2563eb",
    marginVertical: 20,
  },
  info: {
    fontSize: 18,
    marginVertical: 5,
  },
  button: {
    backgroundColor: "#2563eb",
    padding: 15,
    borderRadius: 10,
    marginTop: 25,
  },
  buttonText: {
    color: "#ffffff",
    fontWeight: "bold",
  },
});
