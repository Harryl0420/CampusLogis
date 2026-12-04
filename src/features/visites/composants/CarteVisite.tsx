import { Ionicons } from "@expo/vector-icons"; // Icônes Ionicons
import { Alert, Image, Linking, Pressable, StyleSheet, View } from "react-native"; // Fenêtre système, image, liens externes, zone touchable, conteneur
import { Badge } from "@/composants/Badge"; // Statut de la visite
import { Bouton } from "@/composants/Bouton"; // « Contacter le bailleur »
import { Lien } from "@/composants/Lien"; // « Déposer dossier → »
import { Texte } from "@/composants/Texte"; // Texte au style de la maquette
import { polices } from "@/theme/polices"; // Graisse des textes en gras
import { espacements, rayons, tailleTactileMin } from "@/theme/tokens"; // Mesures de la maquette
import { useCompteBailleur } from "@/hooks/useCompteBailleur"; // Numéros d'appel et WhatsApp choisis par le bailleur
import { useTheme } from "@/theme/useTheme"; // Couleurs du mode actif
import { nettoyerTelephone } from "@/utils/validation"; // « 6 90 11 22 33 » devient « 690112233 »
import { ouvrirCarte } from "@/utils/ouvrirCarte"; // Itinéraire dans l'application de cartes
import type { Visite } from "../types"; // Type de la fonctionnalité

// Carte d'une visite de l'écran 10 : photo, logement, date, statut, et actions si la visite est confirmée
export function CarteVisite({ visite }: { visite: Visite }) {
  const { palette } = useTheme(); // Palette claire ou sombre
  const bailleur = useCompteBailleur(); // Le numéro d'inscription du bailleur, et son numéro WhatsApp
  const confirmee = visite.statut === "Confirmée"; // Les actions n'existent que pour une visite confirmée
  const effectuee = visite.statut === "Effectuée"; // Visite passée
  return (
    // Cadre surface
    <View style={[styles.carte, { backgroundColor: palette.surface, borderColor: palette.bordure }]}>
      <View style={styles.rangee} /* Photo à gauche, textes à droite */>
        <View style={[styles.photo, { backgroundColor: visite.couleurPhoto }]}>
          <Image source={visite.photo} style={styles.image} accessibilityIgnoresInvertColors />
        </View>
        <View style={styles.textes}>
          <Texte variante="libelle" numberOfLines={1}>
            {visite.logement}
          </Texte>
          <View style={styles.ligne}>
            <Ionicons
              name="calendar-outline"
              size={14}
              color={confirmee ? palette.primaire : palette.texteSecondaire} // Rose si la visite est confirmée
            />
            <Texte
              variante="legende"
              couleur={confirmee ? "texte" : "texteSecondaire"}
              style={confirmee ? styles.gras : null}
            >
              {`${visite.date} • ${visite.creneau}`}
            </Texte>
          </View>
          <View style={styles.statut} /* Badge à gauche, mention à droite */>
            <Badge
              libelle={visite.statut} // « En attente », « Confirmée », « Effectuée »
              icone={confirmee ? "checkmark-circle" : undefined} // Coche pour une visite confirmée
              ton={effectuee ? "neutre" : "teinte"} // Gris pour une visite passée
            />
            {effectuee ? (
              <Lien
                libelle={`${visite.mention} →`}
                variante="legende"
                onPress={() =>
                  Alert.alert(
                    "Déposer mon dossier",
                    "Préparez votre pièce d'identité, votre carte d'étudiant et le contact d'un garant : le dépôt en ligne arrive avec le backend (séance 5).",
                  )
                } // Explication en attendant le backend
              />
            ) : (
              <Texte
                variante="legende"
                couleur={confirmee ? "primaire" : "texteSecondaire"}
                style={confirmee ? styles.gras : null}
              >
                {visite.mention}
              </Texte>
            )}
          </View>
        </View>
      </View>

      {confirmee ? (
        <View style={styles.actions} /* Appel, WhatsApp, puis l'itinéraire */>
          <View style={styles.extensible}>
            <Bouton
              libelle="Contacter"
              type="secondaire"
              icone="call-outline"
              positionIcone="debut"
              accessibilityLabel="Contacter le bailleur par appel"
              onPress={() => void Linking.openURL(`tel:+237${nettoyerTelephone(bailleur.telephone)}`)} // Appel direct au numéro d'inscription du bailleur
            />
          </View>
          <View style={styles.extensible}>
            <Bouton
              libelle="WhatsApp"
              type="secondaire"
              icone="logo-whatsapp"
              positionIcone="debut"
              accessibilityLabel="Écrire au bailleur sur WhatsApp"
              onPress={() =>
                void Linking.openURL(
                  `https://wa.me/237${nettoyerTelephone(bailleur.whatsapp)}?text=${encodeURIComponent(`Bonjour, je vous écris pour ma visite de « ${visite.logement} ».`)}`,
                )
              } // Ouvre la conversation WhatsApp avec le bailleur, avec un premier message
            />
          </View>
          <Pressable
            accessibilityRole="button" // Annoncé comme un bouton
            accessibilityLabel="Itinéraire vers le logement" // Action annoncée
            style={[styles.carre, { borderColor: palette.bordure, backgroundColor: palette.fond }]}
            onPress={() => ouvrirCarte(`${visite.logement}, Douala`)} // Ouvre l'itinéraire
          >
            <Ionicons name="navigate-outline" size={20} color={palette.texte} />
          </Pressable>
        </View>
      ) : null}
    </View>
  ); // Fin du rendu
}

const styles = StyleSheet.create({
  // Styles créés une seule fois
  carte: {
    // Le cadre de la carte
    gap: espacements.s + espacements.xs, // 12 dp
    padding: espacements.s + espacements.xs - 1, // 12 dp moins le contour
    borderWidth: 1, // Contour de 1
    borderRadius: rayons.moyen, // Rayon moyen
  }, // Fin de la carte
  rangee: { flexDirection: "row", gap: espacements.s + espacements.xs }, // Photo puis textes
  photo: { width: 64, height: 64, borderRadius: rayons.petit, overflow: "hidden" }, // Photo carrée de 64 dp
  image: { width: "100%", height: "100%" }, // L'image remplit le cadre
  textes: { flex: 1, gap: espacements.xs }, // Les textes prennent la place restante
  ligne: { flexDirection: "row", alignItems: "center", gap: espacements.xs }, // Icône puis texte
  statut: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: espacements.s }, // Badge et mention
  gras: { fontFamily: polices["600"] }, // Demi-gras
  actions: { flexDirection: "row", gap: espacements.s }, // Bouton puis carré
  extensible: { flex: 1 }, // Le bouton prend la place restante
  carre: {
    // Bouton carré de 48 dp
    width: tailleTactileMin, // 48 dp
    height: tailleTactileMin, // 48 dp
    borderRadius: rayons.moyen, // Rayon moyen
    borderWidth: 1, // Contour de 1
    alignItems: "center", // Icône centrée
    justifyContent: "center", // Icône centrée
  }, // Fin du carré
}); // Fin des styles
