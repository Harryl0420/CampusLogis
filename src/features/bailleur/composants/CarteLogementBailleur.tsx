import { Ionicons } from "@expo/vector-icons"; // Icônes Ionicons
import { Image, StyleSheet, View } from "react-native"; // Image, conteneur et outils
import { Bouton } from "@/composants/Bouton"; // Boutons Modifier, Aperçu, Gérer
import { Texte } from "@/composants/Texte"; // Texte au style de la maquette
import { polices } from "@/theme/polices"; // Graisse des textes en gras
import { espacements, rayons } from "@/theme/tokens"; // Mesures de la maquette
import { useTheme } from "@/theme/useTheme"; // Couleurs du mode actif
import { formaterPrix } from "@/utils/formaterPrix"; // 45000 devient « 45 000 FCFA »
import type { LogementBailleur } from "../types"; // Type de la fonctionnalité

type Props = {
  // Props de la carte
  logement: LogementBailleur; // Le logement publié
  surModifier: () => void; // « Modifier » (logement occupé) ou « Aperçu » (logement disponible)
  surGerer: () => void; // « Gérer »
}; // Fin des props

// Carte d'un logement dans « Mes logements » : photo, nom, repère, prix, statut, puis deux boutons
export function CarteLogementBailleur({ logement, surModifier, surGerer }: Props) {
  const { palette } = useTheme(); // Palette claire ou sombre
  const disponible = logement.statut === "Disponible"; // Un logement disponible met « Gérer » en avant
  return (
    // Cadre surface
    <View style={[styles.carte, { backgroundColor: palette.surface, borderColor: palette.bordure }]}>
      <View style={styles.rangee} /* Photo à gauche, textes à droite */>
        <View style={[styles.photo, { backgroundColor: logement.couleurPhoto }]}>
          <Image source={logement.photo} style={styles.image} accessibilityIgnoresInvertColors />
          <View style={[styles.type, { backgroundColor: palette.fond }]} /* Badge du type */>
            <Texte variante="legende" style={styles.gras}>
              {logement.type}
            </Texte>
          </View>
        </View>
        <View style={styles.textes}>
          <Texte variante="libelle" numberOfLines={2}>
            {logement.nom}
          </Texte>
          <View style={styles.ligne}>
            <Ionicons name="location-outline" size={14} color={palette.texteSecondaire} />
            <Texte variante="legende" couleur="texteSecondaire" style={styles.extensible} numberOfLines={1}>
              {logement.repere}
            </Texte>
          </View>
          <View style={styles.prix} /* Prix à gauche, statut à droite */>
            <Texte variante="libelle">
              {formaterPrix(logement.prix)}
              <Texte variante="legende" couleur="texteSecondaire">
                {" / mois"}
              </Texte>
            </Texte>
            <View
              style={[
                styles.statut,
                { backgroundColor: disponible ? palette.teinte : palette.fond, borderColor: palette.bordure },
              ]}
            >
              <View
                style={[styles.point, { backgroundColor: disponible ? palette.primaire : palette.texteSecondaire }]}
              />
              <Texte
                variante="legende"
                couleur={disponible ? "primaire" : "texteSecondaire"}
                style={disponible ? styles.gras : null}
              >
                {logement.statut}
              </Texte>
            </View>
          </View>
        </View>
      </View>
      <View style={styles.actions} /* Deux boutons côte à côte */>
        <View style={styles.extensible}>
          <Bouton
            libelle={disponible ? "Aperçu" : "Modifier"}
            type="secondaire"
            icone={disponible ? "eye-outline" : "pencil-outline"}
            positionIcone="debut"
            onPress={surModifier}
          />
        </View>
        <View style={styles.extensible}>
          <Bouton
            libelle="Gérer"
            type={disponible ? "primaire" : "secondaire"} // Rose plein pour un logement à louer
            icone="options-outline"
            positionIcone="debut"
            onPress={surGerer}
          />
        </View>
      </View>
    </View>
  ); // Fin du rendu
}

const styles = StyleSheet.create({
  // Styles créés une seule fois
  carte: {
    // Le cadre de la carte
    gap: espacements.m, // Écart m entre la rangée et les boutons
    padding: espacements.m - 1, // Marge m moins le contour
    borderWidth: 1, // Contour de 1
    borderRadius: rayons.moyen, // Rayon moyen
  }, // Fin de la carte
  rangee: { flexDirection: "row", gap: espacements.m }, // Photo puis textes
  photo: { width: 104, height: 104, borderRadius: rayons.petit, overflow: "hidden" }, // Photo carrée de 104 dp
  image: { width: "100%", height: "100%" }, // L'image remplit le cadre
  type: {
    // Badge du type, en haut à gauche de la photo
    position: "absolute", // Par-dessus l'image
    top: espacements.s, // 8 dp du haut
    left: espacements.s, // 8 dp de la gauche
    paddingHorizontal: espacements.s, // 8 dp
    paddingVertical: espacements.xs, // 4 dp
    borderRadius: rayons.petit, // Rayon petit
  }, // Fin du badge
  textes: { flex: 1, gap: espacements.xs, justifyContent: "space-between" }, // Les textes prennent la place restante
  ligne: { flexDirection: "row", alignItems: "center", gap: espacements.xs }, // Icône puis texte
  prix: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: espacements.s }, // Prix puis statut
  statut: {
    // Pastille « Occupé » ou « Disponible »
    flexDirection: "row", // Point puis texte
    alignItems: "center", // Centrés verticalement
    gap: espacements.xs, // Écart xs
    paddingHorizontal: espacements.s, // 8 dp
    paddingVertical: espacements.xs / 2, // 2 dp
    borderRadius: rayons.pilule, // Pilule
    borderWidth: 1, // Contour
  }, // Fin de la pastille
  point: { width: espacements.xs + 2, height: espacements.xs + 2, borderRadius: rayons.pilule }, // Point de 6 dp
  actions: { flexDirection: "row", gap: espacements.s }, // Deux boutons
  extensible: { flex: 1 }, // Prend la place restante
  gras: { fontFamily: polices["600"] }, // Demi-gras
}); // Fin des styles
