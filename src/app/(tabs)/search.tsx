import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Keyboard,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useAppTheme } from "../../hooks/useAppTheme";
import { City, searchCities } from "../../services/geocodingService";

export default function SearchScreen() {
  const { colors } = useAppTheme();
  const styles = createStyles(colors);
  const [query, setQuery] = useState("");
  const [cities, setCities] = useState<City[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);

  async function handleSearch() {
    if (loading) return;

    const name = query.trim();

    setError("");
    setCities([]);
    setSearched(false);

    if (name.length < 2) {
      setError("Saisissez au moins deux caractères.");
      return;
    }

    Keyboard.dismiss();

    try {
      setLoading(true);

      const results = await searchCities(name);

      setCities(results);
      setSearched(true);
    } catch {
      setError("Impossible de rechercher les villes.");
    } finally {
      setLoading(false);
    }
  }

  function openCity(city: City) {
    router.push({
      pathname: "/weather-details",
      params: {
        name: city.name,
        latitude: String(city.latitude),
        longitude: String(city.longitude),
      },
    });
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={styles.title}>Rechercher une ville</Text>

      <TextInput
        style={styles.input}
        placeholder="Ex : Paris, Casablanca..."
        placeholderTextColor={colors.secondaryText}
        value={query}
        onChangeText={setQuery}
        returnKeyType="search"
        onSubmitEditing={handleSearch}
      />

      <Pressable
        style={[styles.button, loading && { opacity: 0.5 }]}
        onPress={handleSearch}
        disabled={loading}>
        <Text style={styles.buttonText}>Rechercher</Text>
      </Pressable>

      {loading && (
        <ActivityIndicator
          size="large"
          color={colors.primary}
          style={{ marginTop: 20 }}
        />
      )}

      {error !== "" && <Text style={styles.error}>{error}</Text>}

      {searched && !loading && !error && cities.length === 0 && (
        <Text style={styles.empty}>Aucune ville trouvée.</Text>
      )}

      <FlatList
        data={cities}
        keyExtractor={(item) => String(item.id)}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => (
          <Pressable style={styles.card} onPress={() => openCity(item)}>
            <Ionicons
              name="location-outline"
              size={26}
              color={colors.primary}
            />

            <View style={styles.cityInfo}>
              <Text style={styles.cityName}>{item.name}</Text>

              <Text style={styles.country}>
                {[item.admin1, item.country].filter(Boolean).join(", ")}
              </Text>
            </View>

            <Ionicons
              name="chevron-forward"
              size={22}
              color={colors.secondaryText}
            />
          </Pressable>
        )}
      />
    </View>
  );
}

const createStyles = (colors: ReturnType<typeof useAppTheme>["colors"]) =>
  StyleSheet.create({
    container: {
      flex: 1,
      padding: 20,
      backgroundColor: colors.background,
    },
    title: {
      fontSize: 24,
      fontWeight: "bold",
      color: colors.primary,
      marginBottom: 20,
    },
    input: {
      backgroundColor: colors.card,
      color: colors.text,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 15,
      padding: 16,
      fontSize: 16,
    },
    button: {
      backgroundColor: "#2563eb",
      padding: 16,
      borderRadius: 15,
      marginVertical: 15,
      alignItems: "center",
    },
    buttonText: {
      color: "#ffffff",
      fontWeight: "bold",
      fontSize: 16,
    },
    card: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.card,
      padding: 16,
      borderRadius: 15,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: colors.border,
    },
    cityInfo: {
      flex: 1,
      marginLeft: 12,
    },
    cityName: {
      fontSize: 18,
      fontWeight: "bold",
      color: colors.text,
    },
    country: {
      color: colors.secondaryText,
      marginTop: 4,
    },
    error: {
      color: colors.error,
      textAlign: "center",
      marginVertical: 15,
    },
    empty: {
      color: colors.secondaryText,
      textAlign: "center",
      marginTop: 20,
    },
  });
