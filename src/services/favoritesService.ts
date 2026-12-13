import AsyncStorage from "@react-native-async-storage/async-storage";

export interface FavoriteCity {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
}

const FAVORITES_KEY = "@weathergo:favorites";

export async function getFavorites(): Promise<FavoriteCity[]> {
  const value = await AsyncStorage.getItem(FAVORITES_KEY);

  if (!value) {
    return [];
  }

  const favorites = JSON.parse(value);
  return Array.isArray(favorites) ? favorites : [];
}

export async function addFavorite(city: Omit<FavoriteCity, "id">): Promise<void> {
  const favorites = await getFavorites();
  const exists = favorites.some(
    (favorite) =>
      favorite.latitude === city.latitude &&
      favorite.longitude === city.longitude
  );

  if (exists) {
    return;
  }

  const favorite: FavoriteCity = {
    id: `${city.latitude}-${city.longitude}`,
    name: city.name,
    latitude: city.latitude,
    longitude: city.longitude,
  };

  await AsyncStorage.setItem(
    FAVORITES_KEY,
    JSON.stringify([...favorites, favorite])
  );
}

export async function removeFavorite(id: string): Promise<void> {
  const favorites = await getFavorites();
  const filtered = favorites.filter((favorite) => favorite.id !== id);
  await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(filtered));
}

export async function isFavorite(
  latitude: number,
  longitude: number
): Promise<boolean> {
  const favorites = await getFavorites();
  return favorites.some(
    (favorite) =>
      favorite.latitude === latitude && favorite.longitude === longitude
  );
}