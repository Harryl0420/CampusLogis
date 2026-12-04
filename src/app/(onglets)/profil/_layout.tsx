import { Stack } from "expo-router"; // Pile d'écrans
import { useTheme } from "@/theme/useTheme"; // Couleurs du mode actif

// Un lien profond vers /profil/langue place d'abord le Profil en dessous : le bouton retour y ramène
export const unstable_settings = { anchor: "index" }; // « index » est la route /profil de cette pile

// Layout de l'onglet Profil : une pile imbriquée, pour que les sous-écrans gardent la barre d'onglets
export default function ProfilLayout() {
  // Expo Router utilise l'export par défaut de ce fichier
  const { palette } = useTheme(); // Palette claire ou sombre
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: palette.fond } }} />; // Profil, puis ses sous-écrans par-dessus
}
