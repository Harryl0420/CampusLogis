import { Ionicons } from "@expo/vector-icons"; // Jeu d'icônes Ionicons, inclus dans Expo
import { Tabs } from "expo-router"; // Barre d'onglets d'Expo Router
import { useSafeAreaInsets } from "react-native-safe-area-context"; // Hauteur des zones de sécurité du téléphone
import { polices } from "@/theme/polices"; // Fichier de police de la Légende
import { tailleTactileMin, typographie } from "@/theme/tokens"; // Mesures de la maquette
import { useTheme } from "@/theme/useTheme"; // Couleurs du mode actif

// Layout de l'espace bailleur : sa propre barre de quatre onglets (Accueil, Mes biens, Visites, Profil)
export default function BailleurLayout() {
  // Expo Router utilise l'export par défaut de ce fichier
  const { palette } = useTheme(); // Palette claire ou sombre
  const marges = useSafeAreaInsets(); // Zones de sécurité : marges.bottom est la hauteur de la barre de gestes
  const icone = (pleine: "compass" | "business" | "calendar" | "person") =>
    // Icône pleine si l'onglet est actif, contour sinon
    function IconeOnglet({ focused }: { focused: boolean }) {
      return (
        <Ionicons
          name={focused ? pleine : `${pleine}-outline`}
          size={24}
          color={focused ? palette.primaire : palette.texteSecondaire}
        />
      );
    };
  return (
    <Tabs
      screenOptions={{
        // Mêmes réglages que la barre de l'étudiant
        headerShown: false, // Pas d'en-tête : chaque écran a son titre
        tabBarActiveTintColor: palette.primaire, // Onglet actif en rose
        tabBarInactiveTintColor: palette.texteSecondaire, // Autres onglets en texte secondaire
        tabBarStyle: {
          // Le cadre de la barre
          backgroundColor: palette.surface, // Fond surface
          borderTopColor: palette.bordure, // Trait du haut, couleur bordure
          borderTopWidth: 1, // Trait de 1
          height: tailleTactileMin + marges.bottom, // 48 de zone touchable + la zone de sécurité
          paddingBottom: marges.bottom, // Icônes et noms restent au-dessus de la barre de gestes
        }, // Fin du cadre
        tabBarLabelStyle: { fontFamily: polices["400"], fontSize: typographie.legende.fontSize }, // Style Légende
      }}
    >
      <Tabs.Screen
        name="tableau-de-bord"
        options={{ title: "Accueil", tabBarIcon: icone("compass") }} /* Tableau de bord */
      />
      <Tabs.Screen
        name="biens"
        options={{ title: "Mes biens", tabBarIcon: icone("business") }} /* Liste, ajout et gestion des logements */
      />
      <Tabs.Screen name="visites" options={{ title: "Visites", tabBarIcon: icone("calendar") }} /* Demandes reçues */ />
      <Tabs.Screen name="profil" options={{ title: "Profil", tabBarIcon: icone("person") }} /* Profil vérifié */ />
    </Tabs>
  ); // Fin du rendu
}
