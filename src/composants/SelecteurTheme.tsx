import { Pressable, StyleSheet, View } from "react-native"; // Zone touchable, conteneur et outils
import { Texte } from "./Texte"; // Texte au style de la maquette
import { polices } from "@/theme/polices"; // Graisse du choix actif
import { reglageTheme, type ChoixTheme } from "@/theme/reglageTheme"; // Thème choisi, partagé par toute l'application
import { espacements, rayons } from "@/theme/tokens"; // Mesures de la maquette
import { useTheme } from "@/theme/useTheme"; // Choix et couleurs actifs

const options: { valeur: ChoixTheme; libelle: string }[] = [
  { valeur: "automatique", libelle: "Auto" }, // Suit le réglage du téléphone
  { valeur: "clair", libelle: "Clair" },
  { valeur: "sombre", libelle: "Sombre" },
]; // Les trois segments

// Petit sélecteur à trois segments posé sur la ligne « Thème » des Profils : le choix s'applique tout de suite
export function SelecteurTheme() {
  const { choix, palette } = useTheme(); // Choix actuel et palette
  return (
    // Trois segments dans une pilule
    <View
      style={[styles.pilule, { backgroundColor: palette.fond, borderColor: palette.bordure }]}
      accessibilityRole="radiogroup"
    >
      {options.map((option) => {
        const actif = option.valeur === choix; // Segment choisi
        return (
          <Pressable
            key={option.valeur} // Clé unique : la valeur
            accessibilityRole="radio" // Un choix parmi trois
            accessibilityState={{ checked: actif }} // Le lecteur d'écran sait lequel est choisi
            accessibilityLabel={`Thème ${option.libelle}`} // Texte annoncé
            hitSlop={{ top: espacements.s, bottom: espacements.s }} // Zone tactile agrandie en hauteur
            onPress={() => reglageTheme.changer(option.valeur)} // Change le thème de toute l'application
            style={[styles.segment, actif ? { backgroundColor: palette.primaire } : null]}
          >
            <Texte
              variante="legende"
              couleur={actif ? "surPrimaire" : "texteSecondaire"}
              style={actif ? styles.gras : null}
            >
              {option.libelle}
            </Texte>
          </Pressable>
        );
      })}
    </View>
  ); // Fin du rendu
}

const styles = StyleSheet.create({
  // Styles créés une seule fois
  pilule: { flexDirection: "row", padding: espacements.xs / 2, borderWidth: 1, borderRadius: rayons.pilule }, // Cadre des segments
  segment: { paddingHorizontal: espacements.s, paddingVertical: espacements.xs, borderRadius: rayons.pilule }, // Un segment
  gras: { fontFamily: polices["600"] }, // Demi-gras
}); // Fin des styles
