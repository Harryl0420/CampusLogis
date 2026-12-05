import { Ionicons } from "@expo/vector-icons"; // Icônes Ionicons
import { Image, StyleSheet, View } from "react-native"; // Image, conteneur et outils
import { Bouton } from "@/composants/Bouton"; // Boutons Modifier, Aperçu, Gérer
import { Texte } from "@/composants/Texte"; // Texte au style de la maquette
import { polices } from "@/theme/polices"; // Graisse des textes en gras
import { espacements, rayons } from "@/theme/tokens"; // Mesures de la maquette
import { useTheme } from "@/theme/useTheme"; // Couleurs du mode actif
import { formaterPrix } from "@/utils/formaterPrix"; // 45000 devient « 45 000 FCFA »
import type { LogementBailleur } from "../types"; // Type de la fonctionnalité

type Actions = {
  // Les trois boutons de « Mes biens »
  surModifier: () => void; // Ouvre le formulaire prérempli
  surApercu: () => void; // Résumé de l'annonce telle que la voient les étudiants
  surGerer: () => void; // Passe le logement d'occupé à libre, ou l'inverse
}; // Fin des actions

type Props = {
  // Props de la carte
  logement: LogementBailleur; // Le logement publié
  actions?: Actions; // Absentes sur le tableau de bord : on n'y voit que le statut
}; // Fin des props

// Carte d'un logement du bailleur : photo, titre, description, prix, statut, puis les boutons dans « Mes biens »
export function CarteLogementBailleur({ logement, actions }: Props) {
  const { palette } = useTheme(); // Palette claire ou sombre
  const libre = logement.statut === "Libre"; // Un logement libre est mis en avant en rose
  return (
    // Cadre surface
    <View style={[styles.carte, { backgroundColor: palette.surface, borderColor: palette.bordure }]}>
      <View style={styles.rangee} /* Photo à gauche, textes à droite */>
        <View style={[styles.photo, { backgroundColor: logement.couleurPhoto }]}>
          {logement.photos[0] ? (
            <Image
              source={{ uri: logement.photos[0] }}
              style={styles.image}
              accessibilityIgnoresInvertColors /* Photo de couverture */
            />
          ) : (
            <Ionicons name="image-outline" size={28} color={palette.texteSecondaire} /* En attendant la photo */ />
          )}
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
              {logement.description}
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
                { backgroundColor: libre ? palette.teinte : palette.fond, borderColor: palette.bordure },
              ]}
            >
              <View style={[styles.point, { backgroundColor: libre ? palette.primaire : palette.texteSecondaire }]} />
              <Texte
                variante="legende"
                couleur={libre ? "primaire" : "texteSecondaire"}
                style={libre ? styles.gras : null}
              >
                {logement.statut}
              </Texte>
            </View>
          </View>
        </View>
      </View>
      {actions ? (
        <View style={styles.actions} /* Les trois boutons de « Mes biens » */>
          <View style={styles.extensible}>
            <Bouton
              libelle="Modifier"
              type="secondaire"
              icone="pencil-outline"
              positionIcone="debut"
              onPress={actions.surModifier}
            />
          </View>
          <View style={styles.extensible}>
            <Bouton
              libelle="Aperçu"
              type="secondaire"
              icone="eye-outline"
              positionIcone="debut"
              onPress={actions.surApercu}
            />
          </View>
          <View style={styles.extensible}>
            <Bouton
              libelle="Gérer"
              type={libre ? "primaire" : "secondaire"} // Rose plein pour un logement à louer
              icone="options-outline"
              positionIcone="debut"
              onPress={actions.surGerer}
            />
          </View>
        </View>
      ) : null}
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
  photo: {
    // Photo carrée de 104 dp
    width: 104,
    height: 104,
    borderRadius: rayons.petit, // Rayon petit
    overflow: "hidden", // Coins arrondis
    alignItems: "center", // Icône d'attente centrée
    justifyContent: "center", // Icône d'attente centrée
  }, // Fin de la photo
  image: { ...StyleSheet.absoluteFill, width: "100%", height: "100%" }, // L'image remplit le cadre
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
    // Pastille « Occupé » ou « Libre »
    flexDirection: "row", // Point puis texte
    alignItems: "center", // Centrés verticalement
    gap: espacements.xs, // Écart xs
    paddingHorizontal: espacements.s, // 8 dp
    paddingVertical: espacements.xs / 2, // 2 dp
    borderRadius: rayons.pilule, // Pilule
    borderWidth: 1, // Contour
  }, // Fin de la pastille
  point: {
    width: espacements.xs + espacements.xs / 2,
    height: espacements.xs + espacements.xs / 2,
    borderRadius: rayons.pilule,
  }, // Point de 6 dp
  actions: { flexDirection: "row", gap: espacements.s }, // Trois boutons
  extensible: { flex: 1 }, // Prend la place restante
  gras: { fontFamily: polices["600"] }, // Demi-gras
}); // Fin des styles
