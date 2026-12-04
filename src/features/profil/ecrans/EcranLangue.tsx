import { ScrollView, StyleSheet } from "react-native"; // Défilement et outils
import { Ecran } from "@/composants/Ecran"; // Cadre commun des écrans
import { Retour } from "@/composants/Retour"; // En-tête avec la flèche de retour
import { Texte } from "@/composants/Texte"; // Texte au style de la maquette
import { espacements } from "@/theme/tokens"; // Mesures de la maquette
import { ListeChoix } from "../composants/ListeChoix"; // Liste à bouton radio
import { langues } from "../constantes"; // Langues proposées
import { reglageLangue } from "../reglages"; // Langue choisie, partagée avec le Profil

// Écran « Langue » du Profil : un choix parmi les langues proposées
export function EcranLangue() {
  const langue = reglageLangue.useValeur(); // Langue actuelle
  return (
    // La barre d'onglets reste visible : on est dans la pile de l'onglet Profil
    <Ecran bords={["top"]}>
      <Retour titre="Langue" />
      <ScrollView contentContainerStyle={styles.contenu}>
        <Texte couleur="texteSecondaire">Choisissez la langue de l’application.</Texte>
        <ListeChoix options={langues} choisi={langue} surChoix={reglageLangue.changer} />
      </ScrollView>
    </Ecran>
  ); // Fin du rendu
}

const styles = StyleSheet.create({
  // Styles créés une seule fois
  contenu: { gap: espacements.m, paddingTop: espacements.m, paddingBottom: espacements.l }, // Pile du contenu
}); // Fin des styles
