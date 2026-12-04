import { Ionicons } from "@expo/vector-icons"; // Icônes Ionicons
import { StyleSheet, View } from "react-native"; // Conteneur et outils
import { Bouton } from "@/composants/Bouton"; // Bouton « Activer »
import { Texte } from "@/composants/Texte"; // Texte au style de la maquette
import { espacements, rayons, tailleTactileMin } from "@/theme/tokens"; // Mesures de la maquette
import { useTheme } from "@/theme/useTheme"; // Couleurs du mode actif
import { reglageNotifications } from "../reglages"; // Interrupteurs partagés avec l'écran Notifications

// Carte « Alerte Nouveautés Campus » du Profil : elle allume le même réglage que l'écran Notifications
export function AlerteNouveautes() {
  const { palette } = useTheme(); // Palette claire ou sombre
  const notifications = reglageNotifications.useValeur(); // Réglages actuels
  const activee = notifications.nouveautes; // Alerte en marche ou non
  const basculer = () => reglageNotifications.changer({ ...notifications, nouveautes: !activee }); // Inverse l'alerte, sans toucher aux autres réglages
  return (
    // Carte rose pâle : icône, textes, bouton
    <View style={[styles.carte, { backgroundColor: palette.teinte, borderColor: palette.primaire }]}>
      <View style={[styles.cercle, { backgroundColor: palette.fond }]}>
        <Ionicons name={activee ? "notifications" : "notifications-outline"} size={22} color={palette.primaire} />
      </View>
      <View style={styles.textes}>
        <Texte couleur="primaire">Alerte Nouveautés Campus</Texte>
        <Texte variante="legende" couleur="texteSecondaire">
          {"Recevez un ping dès qu'un studio se libère près de votre fac."}
        </Texte>
      </View>
      <Bouton
        libelle={activee ? "Activée" : "Activer"} // Le libellé suit l'état
        type={activee ? "secondaire" : "primaire"} // Rose plein tant que l'alerte n'est pas activée
        onPress={basculer} // Active ou désactive
      />
    </View>
  ); // Fin du rendu
}

const styles = StyleSheet.create({
  // Styles créés une seule fois
  carte: {
    // Cadre de la carte
    flexDirection: "row", // Icône, textes, bouton
    alignItems: "center", // Centrés verticalement
    gap: espacements.s + espacements.xs, // 12 dp
    padding: espacements.m - 1, // Marge m moins le contour
    borderRadius: rayons.moyen, // Rayon moyen
    borderWidth: 1, // Contour rose
  }, // Fin de la carte
  cercle: {
    // Cercle de 40 dp
    width: tailleTactileMin - espacements.s, // 40 dp
    height: tailleTactileMin - espacements.s, // 40 dp
    borderRadius: rayons.pilule, // Cercle
    alignItems: "center", // Icône centrée
    justifyContent: "center", // Icône centrée
  }, // Fin du cercle
  textes: { flex: 1 }, // Les textes prennent la place restante
}); // Fin des styles
