import { Ionicons } from "@expo/vector-icons"; // Icônes Ionicons
import { Linking, StyleSheet, View } from "react-native"; // Liens externes, conteneur et outils
import { Bouton } from "@/composants/Bouton"; // Boutons Appeler et WhatsApp
import { Texte } from "@/composants/Texte"; // Texte au style de la maquette
import { espacements, rayons, tailleTactileMin } from "@/theme/tokens"; // Mesures de la maquette
import { useTheme } from "@/theme/useTheme"; // Couleurs du mode actif
import type { Bailleur } from "../types"; // Type du bailleur

// Carte du bailleur, sur le Détail : avatar, nom, coche « certifié » posée par l'équipe, puis les deux moyens de le joindre
export function CarteBailleur({ bailleur }: { bailleur: Bailleur }) {
  const { palette } = useTheme(); // Palette claire ou sombre
  return (
    // Deux rangées : identité, puis contacts
    <View style={[styles.carte, { backgroundColor: palette.surface, borderColor: palette.bordure }]}>
      <View style={styles.identite} /* Avatar à gauche, nom à droite */>
        <View /* Avatar et sa coche */>
          <View style={[styles.avatar, { backgroundColor: palette.teinte }]} /* Cercle de 56 dp */>
            <Texte variante="sousTitre" couleur="primaire">
              {bailleur.initiales}
            </Texte>
          </View>
          {bailleur.certifie ? ( // Coche rose en bas à droite de l'avatar
            <View style={[styles.coche, { backgroundColor: palette.primaire, borderColor: palette.surface }]}>
              <Ionicons name="checkmark" size={12} color={palette.surPrimaire} />
            </View>
          ) : null}
        </View>
        <View style={styles.extensible} /* Nom et mention */>
          <Texte variante="sousTitre">{bailleur.nom}</Texte>
          {bailleur.certifie ? (
            <View style={styles.ligne}>
              <Ionicons name="shield-checkmark-outline" size={16} color={palette.primaire} />
              <Texte variante="legende" couleur="primaire">
                Bailleur certifié CampusLogis
              </Texte>
            </View>
          ) : (
            <Texte variante="legende" couleur="texteSecondaire">
              Bailleur
            </Texte>
          )}
        </View>
      </View>
      {bailleur.telephone ? (
        <View style={styles.contacts} /* Appel direct et WhatsApp */>
          <View style={styles.moitie}>
            <Bouton
              libelle="Appeler"
              type="secondaire"
              icone="call-outline"
              positionIcone="debut"
              onPress={() => void Linking.openURL(`tel:+237${bailleur.telephone}`)} // Numéro d'inscription du bailleur
            />
          </View>
          <View style={styles.moitie}>
            <Bouton
              libelle="WhatsApp"
              type="secondaire"
              icone="logo-whatsapp"
              positionIcone="debut"
              onPress={() => void Linking.openURL(`https://wa.me/237${bailleur.whatsapp}`)} // Numéro WhatsApp choisi par le bailleur
            />
          </View>
        </View>
      ) : null}
    </View>
  ); // Fin du rendu
}

const styles = StyleSheet.create({
  // Styles créés une seule fois
  carte: { padding: espacements.m, gap: espacements.m, borderRadius: rayons.moyen, borderWidth: 1 }, // Cadre de la carte
  identite: { flexDirection: "row", alignItems: "center", gap: espacements.m }, // Avatar puis nom
  avatar: {
    // Cercle de 56 dp
    width: tailleTactileMin + espacements.s, // 56 dp
    height: tailleTactileMin + espacements.s, // 56 dp
    borderRadius: rayons.pilule, // Cercle
    alignItems: "center", // Initiales centrées
    justifyContent: "center", // Initiales centrées
  }, // Fin de l'avatar
  coche: {
    // Pastille de 20 dp
    position: "absolute", // Posée sur l'avatar
    right: 0, // Bord droit
    bottom: 0, // Bord bas
    width: espacements.l - espacements.xs, // 20 dp
    height: espacements.l - espacements.xs, // 20 dp
    borderRadius: rayons.pilule, // Cercle
    borderWidth: 2, // Liseré de la couleur de la carte
    alignItems: "center", // Coche centrée
    justifyContent: "center", // Coche centrée
  }, // Fin de la coche
  extensible: { flex: 1, gap: espacements.xs }, // Nom et mention
  ligne: { flexDirection: "row", alignItems: "center", gap: espacements.xs }, // Icône puis texte
  contacts: { flexDirection: "row", gap: espacements.s }, // Deux boutons côte à côte
  moitie: { flex: 1 }, // Chaque bouton prend la moitié
}); // Fin des styles
