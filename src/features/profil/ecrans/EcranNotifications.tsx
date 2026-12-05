import { ScrollView, StyleSheet, View } from "react-native"; // Défilement, conteneur et outils
import { Ecran } from "@/composants/Ecran"; // Cadre commun des écrans
import { Retour } from "@/composants/Retour"; // En-tête avec la flèche de retour
import { Texte } from "@/composants/Texte"; // Texte au style de la maquette
import { roleDe, useSession } from "@/services/session"; // Utilisateur connecté et son rôle
import { espacements, rayons } from "@/theme/tokens"; // Mesures de la maquette
import { useTheme } from "@/theme/useTheme"; // Couleurs du mode actif
import { LigneInterrupteur } from "../composants/LigneInterrupteur"; // Ligne avec interrupteur
import { libellesNotifications } from "../constantes"; // Libellés des interrupteurs
import { reglageNotifications } from "../reglages"; // Réglages partagés avec la carte « Alerte Nouveautés Campus »

// Écran « Mes notifications & alertes » : un interrupteur par type de notification
export function EcranNotifications() {
  const { palette } = useTheme(); // Palette claire ou sombre
  const notifications = reglageNotifications.useValeur(); // Réglages actuels
  const role = roleDe(useSession((etat) => etat.utilisateur)); // « etudiant » ou « bailleur », lu dans user_metadata.type_utilisateur
  const lignes = libellesNotifications.filter((ligne) => ligne.pour === "tous" || ligne.pour === role); // Seulement les interrupteurs de ce rôle
  return (
    // La barre d'onglets reste visible : on est dans la pile de l'onglet Profil
    <Ecran bords={["top"]}>
      <Retour titre="Notifications" />
      <ScrollView contentContainerStyle={styles.contenu}>
        <Texte couleur="texteSecondaire">Choisissez les messages que CampusLogis peut vous envoyer.</Texte>
        <View style={[styles.carte, { backgroundColor: palette.surface, borderColor: palette.bordure }]}>
          {lignes.map((ligne, position) => (
            <LigneInterrupteur
              key={ligne.cle} // Clé unique : le nom du réglage
              icone={ligne.icone}
              libelle={ligne.libelle}
              detail={ligne.detail}
              active={notifications[ligne.cle]} // Position de l'interrupteur
              surChangement={(active) => reglageNotifications.changer({ ...notifications, [ligne.cle]: active })} // Change ce seul réglage
              separateur={position < lignes.length - 1}
            />
          ))}
        </View>
        <Texte variante="legende" couleur="texteSecondaire">
          Les notifications sur le téléphone arrivent avec le backend (séance 5).
        </Texte>
      </ScrollView>
    </Ecran>
  ); // Fin du rendu
}

const styles = StyleSheet.create({
  // Styles créés une seule fois
  contenu: { gap: espacements.m, paddingTop: espacements.m, paddingBottom: espacements.l }, // Pile du contenu
  carte: { borderWidth: 1, borderRadius: rayons.moyen, paddingHorizontal: espacements.m - 1 }, // Cadre des interrupteurs
}); // Fin des styles
