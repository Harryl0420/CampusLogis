import { Ionicons } from "@expo/vector-icons"; // Icônes Ionicons
import { Pressable, StyleSheet } from "react-native"; // Zone touchable et outils
import { Texte } from "@/composants/Texte"; // Texte au style de la maquette
import { polices } from "@/theme/polices"; // Graisse du libellé
import { espacements, rayons, tailleTactileMin } from "@/theme/tokens"; // Mesures de la maquette
import { useTheme } from "@/theme/useTheme"; // Couleurs du mode actif

// Petit bouton rose « Visiter > » des cartes de l'onglet Favoris
export function BoutonVisiter({ onPress }: { onPress: () => void }) {
  const { palette } = useTheme(); // Palette claire ou sombre
  return (
    // Pilule rose de 36 dp, zone tactile agrandie à 48 dp
    <Pressable
      accessibilityRole="button" // Annoncé comme un bouton
      accessibilityLabel="Demander une visite" // Action annoncée
      hitSlop={espacements.s} // Zone tactile agrandie
      onPress={onPress} // Action fournie par l'écran
      style={({ pressed }) => [styles.bouton, { backgroundColor: palette.primaire, opacity: pressed ? 0.8 : 1 }]}
    >
      <Texte variante="legende" couleur="surPrimaire" style={styles.gras}>
        Visiter
      </Texte>
      <Ionicons name="chevron-forward" size={14} color={palette.surPrimaire} />
    </Pressable>
  ); // Fin du rendu
}

const styles = StyleSheet.create({
  // Styles créés une seule fois
  bouton: {
    // La pilule
    flexDirection: "row", // Texte puis chevron
    alignItems: "center", // Centrés verticalement
    gap: espacements.xs / 2, // 2 dp
    minHeight: tailleTactileMin - espacements.s - espacements.xs, // 36 dp
    paddingHorizontal: espacements.s + espacements.xs, // 12 dp
    borderRadius: rayons.petit, // Rayon petit
  }, // Fin du bouton
  gras: { fontFamily: polices["600"] }, // Demi-gras
}); // Fin des styles
