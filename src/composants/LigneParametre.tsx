import { Ionicons } from "@expo/vector-icons"; // Icônes Ionicons
import type { ReactNode } from "react"; // Type d'un élément à afficher
import { Pressable, StyleSheet, View } from "react-native"; // Zone touchable, conteneur et outils
import type { NomIcone } from "./icones"; // Type des noms d'icônes
import { Texte } from "./Texte"; // Texte au style de la maquette
import { espacements, rayons, tailleTactileMin } from "@/theme/tokens"; // Mesures de la maquette
import { useTheme } from "@/theme/useTheme"; // Couleurs du mode actif

type Props = {
  // Props d'une ligne de la carte « Paramètres du compte »
  icone: NomIcone; // Icône rose à gauche
  libelle: string; // « Informations du compte », « Langue »...
  valeur?: ReactNode; // Élément avant le chevron : « Français », pastille du thème...
  alerte?: boolean; // Petit point rose : il y a du nouveau
  separateur?: boolean; // Trait sous la ligne (toutes sauf la dernière)
  chevron?: boolean; // « > » à droite : faux quand la valeur se règle directement sur la ligne
  onPress?: () => void; // Action au toucher, facultative
}; // Fin des props

// Ligne de réglage des écrans Profil (étudiant et bailleur) : icône dans un cercle, libellé, valeur, puis chevron
export function LigneParametre({
  icone,
  libelle,
  valeur,
  alerte = false,
  separateur = true,
  chevron = true,
  onPress,
}: Props) {
  const { palette } = useTheme(); // Palette claire ou sombre
  return (
    // Toute la ligne est touchable
    <Pressable
      accessibilityRole="button" // Annoncée comme un bouton
      accessibilityLabel={libelle} // Texte annoncé
      onPress={onPress} // Action fournie par l'écran
      style={({ pressed }) => [
        styles.ligne,
        separateur ? { borderBottomWidth: 1, borderBottomColor: palette.bordure } : null, // Trait de séparation
        pressed && onPress ? styles.presse : null, // Retour visuel seulement si la ligne a une action
      ]}
    >
      <View style={[styles.cercle, { backgroundColor: palette.fond }]}>
        <Ionicons name={icone} size={18} color={palette.primaire} />
      </View>
      <Texte style={styles.extensible}>{libelle}</Texte>
      {typeof valeur === "string" ? <Texte couleur="texteSecondaire">{valeur}</Texte> : valeur}
      {alerte ? <View style={[styles.point, { backgroundColor: palette.primaire }]} /> : null}
      {chevron ? <Ionicons name="chevron-forward" size={18} color={palette.texteSecondaire} /> : null}
    </Pressable>
  ); // Fin du rendu
}

const styles = StyleSheet.create({
  // Styles créés une seule fois
  ligne: {
    // Une ligne de 56 dp
    flexDirection: "row", // Icône, libellé, valeur, chevron
    alignItems: "center", // Centrés verticalement
    gap: espacements.s + espacements.xs, // 12 dp
    minHeight: tailleTactileMin + espacements.s, // 56 dp
  }, // Fin de la ligne
  presse: { opacity: 0.7 }, // Retour visuel sous le doigt
  cercle: {
    // Cercle de 32 dp autour de l'icône
    width: espacements.xl, // 32 dp
    height: espacements.xl, // 32 dp
    borderRadius: rayons.pilule, // Cercle
    alignItems: "center", // Icône centrée
    justifyContent: "center", // Icône centrée
  }, // Fin du cercle
  extensible: { flex: 1 }, // Le libellé prend la place restante
  point: { width: espacements.s, height: espacements.s, borderRadius: rayons.pilule }, // Point de 8 dp
}); // Fin des styles
