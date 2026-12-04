import { Ionicons } from "@expo/vector-icons"; // Icônes Ionicons
import { StyleSheet, Switch, View } from "react-native"; // Interrupteur, conteneur et outils
import type { NomIcone } from "@/composants/icones"; // Type des noms d'icônes
import { Texte } from "@/composants/Texte"; // Texte au style de la maquette
import { espacements, rayons, tailleTactileMin } from "@/theme/tokens"; // Mesures de la maquette
import { useTheme } from "@/theme/useTheme"; // Couleurs du mode actif

type Props = {
  // Props d'une ligne avec interrupteur
  icone: NomIcone; // Icône rose à gauche
  libelle: string; // « Rappels de visite »
  detail: string; // Petite explication
  active: boolean; // Interrupteur allumé
  surChangement: (active: boolean) => void; // Appelée quand on bascule l'interrupteur
  separateur?: boolean; // Trait sous la ligne
}; // Fin des props

// Ligne de l'écran Notifications : icône, textes, puis interrupteur
export function LigneInterrupteur({ icone, libelle, detail, active, surChangement, separateur = true }: Props) {
  const { palette } = useTheme(); // Palette claire ou sombre
  return (
    // Ligne de 64 dp
    <View style={[styles.ligne, separateur ? { borderBottomWidth: 1, borderBottomColor: palette.bordure } : null]}>
      <View style={[styles.cercle, { backgroundColor: palette.fond }]}>
        <Ionicons name={icone} size={18} color={palette.primaire} />
      </View>
      <View style={styles.textes}>
        <Texte>{libelle}</Texte>
        <Texte variante="legende" couleur="texteSecondaire">
          {detail}
        </Texte>
      </View>
      <View style={styles.interrupteur} /* Centre l'interrupteur dans la hauteur de la ligne */>
        <Switch
          accessibilityLabel={libelle} // Le lecteur d'écran annonce le réglage
          value={active} // Position de l'interrupteur
          onValueChange={surChangement} // Prévient l'écran
          trackColor={{ false: palette.bordure, true: palette.primaire }} // Rail gris ou rose
          thumbColor={palette.fond} // Bouton rond couleur du fond
        />
      </View>
    </View>
  ); // Fin du rendu
}

const styles = StyleSheet.create({
  // Styles créés une seule fois
  ligne: {
    // Une ligne de 64 dp
    flexDirection: "row", // Icône, textes, interrupteur
    alignItems: "center", // Centrés verticalement
    gap: espacements.s + espacements.xs, // 12 dp
    minHeight: tailleTactileMin + espacements.m, // 64 dp
  }, // Fin de la ligne
  cercle: {
    // Cercle de 32 dp
    width: espacements.xl, // 32 dp
    height: espacements.xl, // 32 dp
    borderRadius: rayons.pilule, // Cercle
    alignItems: "center", // Icône centrée
    justifyContent: "center", // Icône centrée
  }, // Fin du cercle
  textes: { flex: 1 }, // Les textes prennent la place restante
  interrupteur: { alignSelf: "stretch", justifyContent: "center" }, // Toute la hauteur de la ligne, interrupteur au milieu
}); // Fin des styles
