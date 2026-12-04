import { Pressable, StyleSheet, View } from "react-native"; // Zone touchable, conteneur et outils
import { Texte } from "@/composants/Texte"; // Texte au style de la maquette
import { polices } from "@/theme/polices"; // Graisse du libellé actif
import { espacements, rayons, tailleTactileMin } from "@/theme/tokens"; // Mesures de la maquette
import { useTheme } from "@/theme/useTheme"; // Couleurs du mode actif
import type { FiltreVisites } from "../types"; // Type du filtre

type Props = {
  // Props de la rangée de filtres
  actif: FiltreVisites; // Filtre choisi
  total: number; // Nombre affiché dans « Toutes (3) »
  surChoix: (filtre: FiltreVisites) => void; // Appelée au toucher d'une pastille
}; // Fin des props

// Pastilles « Toutes », « À venir », « Historique » de l'écran 10. Visites
export function FiltresVisites({ actif, total, surChoix }: Props) {
  const { palette } = useTheme(); // Palette claire ou sombre
  const choix: { filtre: FiltreVisites; libelle: string }[] = [
    { filtre: "toutes", libelle: `Toutes (${total})` },
    { filtre: "aVenir", libelle: "À venir" },
    { filtre: "historique", libelle: "Historique" },
  ]; // Les trois pastilles, dans l'ordre de la maquette
  return (
    // Pastilles côte à côte
    <View style={styles.rangee} accessibilityRole="tablist">
      {choix.map(({ filtre, libelle }) => {
        const estActif = filtre === actif; // Vrai pour la pastille choisie
        return (
          <Pressable
            key={filtre} // Clé unique : la valeur du filtre
            accessibilityRole="tab" // Un onglet parmi trois
            accessibilityState={{ selected: estActif }} // Le lecteur d'écran sait lequel est choisi
            hitSlop={{ top: espacements.xs, bottom: espacements.xs }} // Zone tactile de 48 dp
            onPress={() => surChoix(filtre)} // Prévient l'écran
            style={[
              styles.pastille,
              {
                backgroundColor: estActif ? palette.primaire : palette.surface, // Rose plein si choisie
                borderColor: estActif ? palette.primaire : palette.bordure, // Contour discret sinon
              },
            ]}
          >
            <Texte
              variante="legende"
              couleur={estActif ? "surPrimaire" : "texteSecondaire"}
              style={estActif ? styles.gras : null}
            >
              {libelle}
            </Texte>
          </Pressable>
        );
      })}
    </View>
  ); // Fin du rendu
}

const styles = StyleSheet.create({
  // Styles créés une seule fois
  rangee: { flexDirection: "row", gap: espacements.s }, // Pastilles côte à côte, écart s
  pastille: {
    // Une pastille de 40 dp
    minHeight: tailleTactileMin - espacements.s, // 40 dp
    justifyContent: "center", // Texte centré verticalement
    paddingHorizontal: espacements.m - 1, // Marge m moins le contour
    borderRadius: rayons.pilule, // Pilule
    borderWidth: 1, // Contour de 1
  }, // Fin de la pastille
  gras: { fontFamily: polices["600"] }, // Demi-gras
}); // Fin des styles
