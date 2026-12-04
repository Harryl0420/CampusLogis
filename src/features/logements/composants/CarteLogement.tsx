import { Ionicons } from "@expo/vector-icons"; // Icônes Ionicons
import type { ReactNode } from "react"; // Type d'un élément à afficher
import { StyleSheet, View } from "react-native"; // Conteneur et outils
import { Badge } from "@/composants/Badge"; // Badge « Colocation »
import { Carte } from "@/composants/Carte"; // Composant Carte de la convention
import { Texte } from "@/composants/Texte"; // Texte au style de la maquette
import { espacements } from "@/theme/tokens"; // Mesures de la maquette
import { useTheme } from "@/theme/useTheme"; // Couleurs du mode actif
import { formaterPrix } from "@/utils/formaterPrix"; // 45000 devient « 45 000 FCFA »
import type { Logement } from "../types"; // Type de la fonctionnalité
import { Note } from "./Note"; // « ★ 4.9 »

type Props = {
  // Props de la carte d'un logement
  logement: Logement; // Le logement affiché
  hauteurPhoto: number; // 160 sur l'Accueil, 180 dans les Favoris
  aDroiteDuPrix: ReactNode; // Pastille « Charges incluses » ou bouton « Visiter »
  onPress: () => void; // Ouvre le Détail
}; // Fin des props

// Carte d'un logement, commune à l'Accueil et aux Favoris : le cœur n'est que sur le Détail
export function CarteLogement({ logement, hauteurPhoto, aDroiteDuPrix, onPress }: Props) {
  const { palette } = useTheme(); // Palette claire ou sombre
  const colocation = logement.type === "Colocation" && logement.badge; // Seule une colocation garde un badge sur la photo
  return (
    <Carte
      titre={logement.nom} // Calque Titre : type et quartier
      onPress={onPress} // Ouvre l'écran 5. Détail
      info={formaterPrix(logement.prix)} // Calque Info : prix par mois
      detailInfo="/ mois" // Petit texte après le prix
      photos={logement.photos} // Carrousel de photos
      couleurPhoto={logement.couleurPhoto} // Couleur pendant le chargement
      hauteurPhoto={hauteurPhoto} // Hauteur de la photo
      surPhoto={
        colocation ? (
          // La rangée garde le badge à la largeur de son texte, en haut à gauche
          <View style={styles.hautPhoto}>
            <Badge ton="neutre" libelle={colocation.libelle} icone={colocation.icone} />
          </View>
        ) : undefined
      }
      aCoteDuTitre={
        // Coche de vérification, puis la note « ★ 4.9 »
        <View style={styles.ligne}>
          {logement.verifie ? (
            <Ionicons
              name="checkmark-circle"
              size={18}
              color={palette.primaire}
              accessibilityLabel="Logement vérifié par l'équipe campus"
            />
          ) : null}
          {
            logement.note > 0 ? (
              <Note valeur={logement.note} />
            ) : null /* Un logement tout juste publié n'a pas encore de note */
          }
        </View>
      }
      complement={
        // Calque ajouté : la description écrite par le bailleur
        <View style={styles.ligne}>
          <Ionicons name="walk-outline" size={16} color={palette.texteSecondaire} />
          <Texte variante="legende" couleur="texteSecondaire">
            {logement.description}
          </Texte>
        </View>
      }
      aCoteDeInfo={aDroiteDuPrix} // Élément à droite du prix, fourni par l'écran
    />
  ); // Fin du rendu
}

const styles = StyleSheet.create({
  // Styles créés une seule fois
  hautPhoto: { flexDirection: "row" }, // Le badge ne s'étire plus sur toute la largeur de la photo
  ligne: { flexDirection: "row", alignItems: "center", gap: espacements.xs }, // Icône puis texte
}); // Fin des styles
