import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useAppTheme } from "../../hooks/useAppTheme";

import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";

import {
  FavoriteCity,
  getFavorites,
  removeFavorite,
} from "../../services/favoritesService";

export default function FavoritesScreen() {
  const { colors } = useAppTheme();
  const styles = createStyles(colors);
  const [favorites, setFavorites] = useState<FavoriteCity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadFavorites = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getFavorites();
      setFavorites(data);
    } catch {
      setError("Impossible de charger les favoris.");
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadFavorites();
    }, [loadFavorites]),
  );

  async function handleRemove(id: string) {
    try {
      await removeFavorite(id);
      await loadFavorites();
    } catch {
      setError("Impossible de supprimer cette ville.");
    }
  }

  function openCity(city: FavoriteCity) {
    router.push({
      pathname: "/weather-details",
      params: {
        name: city.name,
        latitude: String(city.latitude),
        longitude: String(city.longitude),
      },
    });
  }

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text>Chargement...</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={styles.title}>
        Mes villes favorites ({favorites.length})
      </Text>

      {error !== "" && (
        <Text style={[styles.error, { color: colors.error }]}>{error}</Text>
      )}

      <FlatList
        data={favorites}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={
          <Text style={[styles.empty, { color: colors.secondaryText }]}>
            Aucun favori enregistré.
          </Text>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Pressable
              style={styles.cityContent}
              onPress={() => openCity(item)}>
              <Ionicons
                name="location-outline"
                size={28}
                color={colors.primary}
              />

              <View style={styles.cityInfo}>
                <Text style={styles.cityName}>{item.name}</Text>

                <Text style={styles.subtitle}>Voir les prévisions météo</Text>
              </View>
            </Pressable>

            <Pressable
              style={styles.deleteButton}
              onPress={() => handleRemove(item.id)}
              accessibilityLabel={`Supprimer ${item.name}`}>
              <Ionicons name="trash-outline" size={24} color={colors.error} />
            </Pressable>
          </View>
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
    center: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: colors.background,
    },
    title: {
      fontSize: 24,
      fontWeight: "bold",
      color: colors.primary,
      marginBottom: 20,
    },
    card: {
      backgroundColor: colors.card,
      padding: 16,
      borderRadius: 15,
      marginBottom: 12,
      flexDirection: "row",
      alignItems: "center",
      borderWidth: 1,
      borderColor: colors.border,
    },
    cityContent: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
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
    subtitle: {
      fontSize: 13,
      color: colors.secondaryText,
      marginTop: 5,
    },
    deleteButton: {
      padding: 10,
    },
    empty: {
      textAlign: "center",
      color: colors.secondaryText,
      marginTop: 30,
    },
    error: {
      color: colors.error,
      marginBottom: 15,
    },
  });
