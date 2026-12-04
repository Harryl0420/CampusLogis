import { Pressable, StyleSheet } from "react-native"; // Zone touchable et outils
import { Texte } from "@/composants/Texte"; // Texte au style de la maquette

type Props = {
  // Props d'une colonne de la carte des chiffres
  valeur: string; // « 4 », « 100% »
  libelle: string; // « Visites », « Favoris », « Dossier »
  onPress?: () => void; // Ouvre l'onglet correspondant, facultatif
}; // Fin des props

// Une colonne de la carte des chiffres du Profil : le chiffre en rose, le libellé dessous
export function Statistique({ valeur, libelle, onPress }: Props) {
  return (
    // Colonne touchable
    <Pressable
      accessibilityRole={onPress ? "button" : "text"} // Bouton seulement s'il mène quelque part
      accessibilityLabel={`${valeur} ${libelle}`} // « 4 Visites »
      onPress={onPress} // Action fournie par l'écran
      style={({ pressed }) => [styles.colonne, pressed && onPress ? styles.presse : null]}
    >
      <Texte variante="sousTitre" couleur="primaire">
        {valeur}
      </Texte>
      <Texte variante="legende" couleur="texteSecondaire">
        {libelle}
      </Texte>
    </Pressable>
  ); // Fin du rendu
}

const styles = StyleSheet.create({
  // Styles créés une seule fois
  colonne: { flex: 1, alignItems: "center" }, // Trois colonnes de même largeur
  presse: { opacity: 0.7 }, // Retour visuel sous le doigt
}); // Fin des styles
