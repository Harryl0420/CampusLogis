import { Ionicons } from "@expo/vector-icons"; // Icônes Ionicons
import { StyleSheet, Switch, View } from "react-native"; // Interrupteur, conteneur et outils
import type { NomIcone } from "@/composants/icones"; // Type des noms d'icônes
import { Texte } from "@/composants/Texte"; // Texte au style de la maquette
import { espacements, rayons, tailleTactileMin } from "@/theme/tokens"; // Mesures de la maquette
import { useTheme } from "@/theme/useTheme"; // Couleurs du mode actif

type Props = {
  // Props d'une ligne d'équipement
  icone: NomIcone; // Icône rose
  libelle: string; // « Wi-Fi Haut Débit »
  detail: string; // Petite explication
  present: boolean; // Équipement présent
  surChangement: (present: boolean) => void; // Appelée quand on bascule l'interrupteur
  separateur: boolean; // Trait sous la ligne
}; // Fin des props

// Ligne du formulaire d'un logement : l'équipement, puis « oui ou non » avec un interrupteur centré
export function LigneEquipement({ icone, libelle, detail, present, surChangement, separateur }: Props) {
  const { palette } = useTheme(); // Palette claire ou sombre
  return (
    <View style={[styles.ligne, separateur ? { borderBottomWidth: 1, borderBottomColor: palette.bordure } : null]}>
      <View style={[styles.cercle, { backgroundColor: present ? palette.teinte : palette.fond }]}>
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
          accessibilityLabel={libelle} // Le lecteur d'écran annonce l'équipement
          value={present} // Position de l'interrupteur
          onValueChange={surChangement} // Prévient le formulaire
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
    flexDirection: "row", // Icône, textes, interrupteur
    alignItems: "center", // Centrés verticalement
    gap: espacements.s + espacements.xs, // 12 dp
    minHeight: tailleTactileMin + espacements.m, // 64 dp
  },
  cercle: {
    width: espacements.xl, // 32 dp
    height: espacements.xl, // 32 dp
    borderRadius: rayons.pilule, // Cercle
    alignItems: "center", // Icône centrée
    justifyContent: "center", // Icône centrée
  },
  textes: { flex: 1 }, // Les textes prennent la place restante
  interrupteur: { alignSelf: "stretch", justifyContent: "center" }, // Toute la hauteur de la ligne, interrupteur au milieu
}); // Fin des styles
