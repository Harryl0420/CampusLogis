import { Image } from "expo-image"; // Composant d'image rapide d'Expo, avec cache sur le disque (séance 6)
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native"; // Cadre de la photo et outils

type Props = {
  // Ce qu'il faut pour afficher une photo de logement
  uri?: string; // Adresse de la photo dans Supabase Storage ; absente tant que le logement n'a pas de photo
  couleur: string; // Couleur de remplacement : le rectangle coloré de la maquette
  style: StyleProp<ViewStyle>; // Taille, position et arrondi, fixés par le composant qui l'affiche
}; // Fin des props

// Composant Photo : la vraie photo quand elle existe, sur la couleur du logement pendant le chargement
export function Photo({ uri, couleur, style }: Props) {
  // Partagé par les cartes, le carrousel, Visites et Mes biens
  return (
    // Le cadre coloré reste visible pendant le chargement, et si la photo manque
    <View style={[style, styles.cadre, { backgroundColor: couleur }]}>
      {uri ? (
        <Image
          source={uri} // Adresse de la photo dans Supabase Storage
          style={StyleSheet.absoluteFill} // La photo remplit tout le cadre
          contentFit="cover" // La photo remplit le cadre sans être déformée ; les bords qui dépassent sont coupés
          transition={200} // Fondu de 200 ms quand la photo arrive
          cachePolicy="memory-disk" // Gardée en mémoire et sur le disque : pas de second téléchargement, visible hors ligne
          recyclingKey={uri} // Dans une FlashList, la cellule recyclée n'affiche pas un instant l'ancienne photo
          accessibilityIgnoresInvertColors // La photo garde ses couleurs
        />
      ) : null}
    </View>
  ); // Fin du rendu
}

const styles = StyleSheet.create({
  // Styles créés une seule fois
  cadre: { overflow: "hidden" }, // La photo ne dépasse pas des coins arrondis
}); // Fin des styles
