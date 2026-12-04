import { Stack } from "expo-router"; // Pile d'écrans
import { useTheme } from "@/theme/useTheme"; // Couleurs du mode actif

// Ouvert par un lien profond, un sous-écran place d'abord l'écran « index » en dessous : le bouton retour y ramène
export const unstable_settings = { anchor: "index" }; // « index » est le premier écran de cette pile

// Layout de l'onglet « Profil » du bailleur : une pile imbriquée, pour que ses sous-écrans gardent la barre d'onglets
export default function ProfilBailleurLayout() {
  // Expo Router utilise l'export par défaut de ce fichier
  const { palette } = useTheme(); // Palette claire ou sombre
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: palette.fond } }} />; // Les écrans de l'onglet s'empilent ici
}
