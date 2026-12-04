import { Ionicons } from "@expo/vector-icons"; // Icônes Ionicons
import { StyleSheet, View } from "react-native"; // Conteneur et outils
import type { NomIcone } from "@/composants/icones"; // Type des noms d'icônes
import { Texte } from "@/composants/Texte"; // Texte au style de la maquette
import { polices } from "@/theme/polices"; // Graisse des textes en gras
import { espacements, rayons } from "@/theme/tokens"; // Mesures de la maquette
import { useTheme } from "@/theme/useTheme"; // Couleurs du mode actif

type Props = {
  // Props d'une carte de chiffre du tableau de bord
  icone: NomIcone; // Icône en haut à gauche
  valeur: string; // « 5 », « 3 », « 450k FCFA »
  libelle: string; // « Logements », « Visites », « Revenus »
  enAvant?: boolean; // Icône et valeur en rose (Revenus), sinon icône grise
  nouveautes?: number; // Pastille « +2 » et point rose, si plus grand que zéro
}; // Fin des props

// Carte de chiffre du tableau de bord : icône, valeur, libellé
export function CarteChiffre({ icone, valeur, libelle, enAvant = false, nouveautes = 0 }: Props) {
  const { palette } = useTheme(); // Palette claire ou sombre
  const petiteValeur = valeur.length > 4; // « 450k FCFA » est écrit plus petit que « 5 »
  return (
    // Cadre surface
    <View style={[styles.carte, { backgroundColor: palette.surface, borderColor: palette.bordure }]}>
      <View style={styles.haut}>
        <Ionicons
          name={icone}
          size={22}
          color={enAvant || nouveautes > 0 ? palette.primaire : palette.texteSecondaire}
        />
        {nouveautes > 0 ? <View style={[styles.point, { backgroundColor: palette.primaire }]} /> : null}
      </View>
      <View style={styles.valeur}>
        <Texte
          variante={petiteValeur ? "libelle" : "titre"}
          couleur={enAvant ? "primaire" : "texte"}
          style={petiteValeur ? styles.gras : null}
          numberOfLines={1}
        >
          {valeur}
        </Texte>
        {nouveautes > 0 ? (
          <View style={[styles.pastille, { backgroundColor: palette.teinte }]}>
            <Texte variante="legende" couleur="primaire" style={styles.gras}>{`+${nouveautes}`}</Texte>
          </View>
        ) : null}
      </View>
      <Texte variante="legende" couleur="texteSecondaire">
        {libelle}
      </Texte>
    </View>
  ); // Fin du rendu
}

const styles = StyleSheet.create({
  // Styles créés une seule fois
  carte: {
    // Une des trois cartes côte à côte
    flex: 1, // Même largeur pour les trois
    gap: espacements.s, // Écart s
    padding: espacements.s + espacements.xs - 1, // 12 dp moins le contour
    borderWidth: 1, // Contour de 1
    borderRadius: rayons.moyen, // Rayon moyen
  }, // Fin de la carte
  haut: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }, // Icône à gauche, point à droite
  point: { width: espacements.s, height: espacements.s, borderRadius: rayons.pilule }, // Point de 8 dp
  valeur: { flexDirection: "row", alignItems: "center", gap: espacements.xs, minHeight: espacements.xl }, // Valeur et pastille
  pastille: {
    paddingHorizontal: espacements.s - espacements.xs / 2,
    paddingVertical: espacements.xs / 2,
    borderRadius: rayons.pilule,
  }, // « +2 » : 6 dp et 2 dp
  gras: { fontFamily: polices["700"] }, // Gras
}); // Fin des styles
