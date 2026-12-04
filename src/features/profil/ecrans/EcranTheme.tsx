import { ScrollView, StyleSheet } from "react-native"; // Défilement et outils
import { Ecran } from "@/composants/Ecran"; // Cadre commun des écrans
import { Retour } from "@/composants/Retour"; // En-tête avec la flèche de retour
import { Texte } from "@/composants/Texte"; // Texte au style de la maquette
import { reglageTheme } from "@/theme/reglageTheme"; // Thème choisi, partagé par toute l'application
import { espacements } from "@/theme/tokens"; // Mesures de la maquette
import { useTheme } from "@/theme/useTheme"; // Choix actuel
import { ListeChoix } from "../composants/ListeChoix"; // Liste à bouton radio
import { themes } from "../constantes"; // Les trois choix

// Écran « Thème (Clair/Sombre) » du Profil : le choix change immédiatement les couleurs de toute l'application
export function EcranTheme() {
  const { choix } = useTheme(); // « automatique », « clair » ou « sombre »
  return (
    // La barre d'onglets reste visible : on est dans la pile de l'onglet Profil
    <Ecran bords={["top"]}>
      <Retour titre="Thème" />
      <ScrollView contentContainerStyle={styles.contenu}>
        <Texte couleur="texteSecondaire">Le changement s’applique tout de suite à tous les écrans.</Texte>
        <ListeChoix options={themes} choisi={choix} surChoix={reglageTheme.changer} />
      </ScrollView>
    </Ecran>
  ); // Fin du rendu
}

const styles = StyleSheet.create({
  // Styles créés une seule fois
  contenu: { gap: espacements.m, paddingTop: espacements.m, paddingBottom: espacements.l }, // Pile du contenu
}); // Fin des styles
