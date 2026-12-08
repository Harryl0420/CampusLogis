import { Ionicons } from "@expo/vector-icons"; // Jeu d'icônes Ionicons, inclus dans Expo
import { StyleSheet, View } from "react-native"; // Conteneur et outils de style
import { Texte } from "./Texte"; // Texte au style de la maquette
import { espacements, rayons } from "@/theme/tokens"; // Mesures de la maquette
import { useTheme } from "@/theme/useTheme"; // Couleurs du mode actif

// Bandeau de l'état du réseau : visible seulement hors ligne (séance 6)
export function BandeauReseau({ enLigne }: { enLigne: boolean }) {
  // Composant d'affichage pur : l'état du réseau vient de l'écran
  const { palette } = useTheme(); // Palette claire ou sombre
  if (enLigne) return null; // Connecté : pas de bandeau
  return (
    // Icône et message dans un cadre aux couleurs des cartes
    <View
      style={[styles.bandeau, { backgroundColor: palette.surface, borderColor: palette.bordure }]} // Mêmes couleurs que les cartes, dans les deux modes
      accessibilityLiveRegion="polite" // Android : le lecteur d'écran annonce l'apparition du message
    >
      <Ionicons name="cloud-offline-outline" size={20} color={palette.texteSecondaire} />
      <Texte variante="legende" couleur="texteSecondaire" style={styles.texte}>
        Hors ligne : affichage des dernières données reçues.
      </Texte>
    </View>
  ); // Fin du rendu
}

const styles = StyleSheet.create({
  // Styles créés une seule fois
  bandeau: {
    // Le cadre du bandeau
    flexDirection: "row", // Icône puis texte
    alignItems: "center", // Centrés verticalement
    gap: espacements.s, // Écart s entre l'icône et le texte
    paddingHorizontal: espacements.m - 1, // Marge m moins le contour
    paddingVertical: espacements.s - 1, // Marge s moins le contour
    borderWidth: 1, // Contour de 1, comme la Carte
    borderRadius: rayons.moyen, // Rayon moyen
  }, // Fin du bandeau
  texte: { flex: 1 }, // Le texte prend la place restante et passe à la ligne si besoin
}); // Fin des styles
