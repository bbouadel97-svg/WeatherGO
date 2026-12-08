import { StyleSheet, Text, View } from "react-native";

export default function WeatherDetailsScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Détails météo</Text>
      <Text>Les prévisions seront affichées ici.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 10,
  },
});
