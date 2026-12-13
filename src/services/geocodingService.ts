const BASE_URL =
  "https://geocoding-api.open-meteo.com/v1/search";

export type City = {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
  admin1?: string;
};

export async function searchCities(
  name: string
): Promise<City[]> {
  const url = `${BASE_URL}?name=${encodeURIComponent(name)}&count=10&language=fr&format=json`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("Impossible de rechercher les villes.");
  }

  const data = await response.json();

  return data.results ?? [];
}