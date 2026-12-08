import { FlatList, StyleSheet, View } from "react-native"; // Liste défilante, conteneur et outils
import { BandeauReseau } from "@/composants/BandeauReseau"; // Bandeau hors ligne (séance 6)
import { Ecran } from "@/composants/Ecran"; // Cadre commun des écrans
import { Texte } from "@/composants/Texte"; // Texte au style de la maquette
import { useEnLigne } from "@/services/reseau"; // État du réseau (séance 6)
import { espacements } from "@/theme/tokens"; // Mesures de la maquette
import { messageErreur } from "@/utils/messageErreur"; // Erreur de Supabase vers phrase lisible
import { CarteDemande } from "../composants/CarteDemande"; // Carte d'une demande
import { useDemandes } from "../hooks/useDemandes"; // Demandes partagées avec le tableau de bord

// Onglet Visites du bailleur : les demandes de visite reçues, à accepter ou refuser
export function EcranDemandesBailleur() {
  const { demandes, enAttente, repondre, chargement, horsLigne, erreur, erreurReponse, actualiser, actualisation } =
    useDemandes(); // Demandes lues sur Supabase
  const enLigne = useEnLigne(); // Vrai si le téléphone est connecté (séance 6)
  return (
    // Seul le bord haut est protégé : la barre d'onglets gère le bas
    <Ecran bords={["top"]}>
      <FlatList
        data={demandes} // Toutes les demandes
        refreshing={actualisation} // Roue du geste « tirer pour actualiser »
        onRefresh={actualiser} // Tirer la liste vers le bas la recharge (nouvelles demandes)
        ListEmptyComponent={
          <Texte couleur={erreur ? "erreur" : "texteSecondaire"} style={styles.vide}>
            {horsLigne // Rien en cache et pas de réseau (séance 6)
              ? "Vous êtes hors ligne : les demandes s'afficheront au retour du réseau."
              : chargement
                ? "Chargement des demandes…"
                : erreur
                  ? messageErreur(erreur)
                  : "Aucune demande pour l'instant : elles arrivent quand un étudiant réserve une visite."}
          </Texte>
        }
        keyExtractor={(demande) => demande.id} // Clé unique : l'identifiant
        contentContainerStyle={styles.liste} // Marges de la liste
        showsVerticalScrollIndicator={false} // Pas de barre de défilement visible
        ItemSeparatorComponent={() => <View style={styles.separateur} />} // Écart entre deux cartes
        ListHeaderComponent={
          <View style={styles.entete}>
            <BandeauReseau enLigne={enLigne} /* Absent en ligne */ />
            <Texte variante="titre">Demandes de visite</Texte>
            <Texte couleur="texteSecondaire">
              {enAttente.length > 0
                ? `${enAttente.length} demande${enAttente.length > 1 ? "s" : ""} en attente de votre réponse`
                : "Toutes les demandes ont reçu une réponse"}
            </Texte>
            {erreurReponse ? (
              <Texte variante="legende" couleur="erreur">
                {messageErreur(erreurReponse)}
              </Texte>
            ) : null}
          </View>
        }
        renderItem={({ item }) => <CarteDemande demande={item} surReponse={(statut) => repondre(item.id, statut)} />}
      />
    </Ecran>
  ); // Fin du rendu
}

const styles = StyleSheet.create({
  // Styles créés une seule fois
  liste: { paddingTop: espacements.l, paddingBottom: espacements.l }, // Marges de la liste
  separateur: { height: espacements.s + espacements.xs }, // 12 dp entre deux cartes
  entete: { gap: espacements.xs, paddingBottom: espacements.m }, // Titre et sous-titre
  vide: { textAlign: "center", paddingVertical: espacements.xl }, // Message centré, avec de l'air
}); // Fin des styles
