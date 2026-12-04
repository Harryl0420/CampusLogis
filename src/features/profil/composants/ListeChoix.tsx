import { Ionicons } from "@expo/vector-icons"; // Icônes Ionicons
import { Pressable, StyleSheet, View } from "react-native"; // Zone touchable, conteneur et outils
import type { NomIcone } from "@/composants/icones"; // Type des noms d'icônes
import { Texte } from "@/composants/Texte"; // Texte au style de la maquette
import { espacements, rayons, tailleTactileMin } from "@/theme/tokens"; // Mesures de la maquette
import { useTheme } from "@/theme/useTheme"; // Couleurs du mode actif

type Option<T extends string> = { valeur: T; libelle: string; detail: string; icone: NomIcone }; // Un choix de la liste

type Props<T extends string> = {
  // Props de la liste
  options: readonly Option<T>[]; // Les choix proposés
  choisi: T; // Valeur actuellement choisie
  surChoix: (valeur: T) => void; // Appelée au toucher d'un choix
}; // Fin des props

// Liste de choix à bouton radio des écrans Langue et Thème : un seul choix possible
export function ListeChoix<T extends string>({ options, choisi, surChoix }: Props<T>) {
  const { palette } = useTheme(); // Palette claire ou sombre
  return (
    // Carte surface qui contient les lignes
    <View
      style={[styles.carte, { backgroundColor: palette.surface, borderColor: palette.bordure }]}
      accessibilityRole="radiogroup"
    >
      {options.map((option, position) => {
        const actif = option.valeur === choisi; // Vrai pour la ligne choisie
        return (
          <Pressable
            key={option.valeur} // Clé unique : la valeur
            accessibilityRole="radio" // Un choix parmi plusieurs
            accessibilityState={{ checked: actif }} // Le lecteur d'écran dit lequel est choisi
            accessibilityLabel={`${option.libelle}, ${option.detail}`} // Texte annoncé
            onPress={() => surChoix(option.valeur)} // Prévient l'écran
            style={({ pressed }) => [
              styles.ligne,
              position < options.length - 1 ? { borderBottomWidth: 1, borderBottomColor: palette.bordure } : null, // Trait sauf sous la dernière
              pressed ? styles.presse : null, // Retour visuel
            ]}
          >
            <View style={[styles.cercle, { backgroundColor: actif ? palette.teinte : palette.fond }]}>
              <Ionicons name={option.icone} size={18} color={palette.primaire} />
            </View>
            <View style={styles.textes}>
              <Texte>{option.libelle}</Texte>
              <Texte variante="legende" couleur="texteSecondaire">
                {option.detail}
              </Texte>
            </View>
            <Ionicons
              name={actif ? "radio-button-on" : "radio-button-off"} // Rond plein si choisi
              size={22}
              color={actif ? palette.primaire : palette.texteSecondaire}
            />
          </Pressable>
        );
      })}
    </View>
  ); // Fin du rendu
}

const styles = StyleSheet.create({
  // Styles créés une seule fois
  carte: { borderWidth: 1, borderRadius: rayons.moyen, paddingHorizontal: espacements.m - 1 }, // Cadre de la liste
  ligne: {
    // Une ligne de 64 dp
    flexDirection: "row", // Icône, textes, radio
    alignItems: "center", // Centrés verticalement
    gap: espacements.s + espacements.xs, // 12 dp
    minHeight: tailleTactileMin + espacements.m, // 64 dp
  }, // Fin de la ligne
  presse: { opacity: 0.7 }, // Retour visuel sous le doigt
  cercle: {
    // Cercle de 32 dp
    width: espacements.xl, // 32 dp
    height: espacements.xl, // 32 dp
    borderRadius: rayons.pilule, // Cercle
    alignItems: "center", // Icône centrée
    justifyContent: "center", // Icône centrée
  }, // Fin du cercle
  textes: { flex: 1 }, // Les textes prennent la place restante
}); // Fin des styles
