import { FlatList, StyleSheet, View } from "react-native"; // Liste défilante, conteneur et outils
import { Ecran } from "@/composants/Ecran"; // Cadre commun des écrans
import { Texte } from "@/composants/Texte"; // Texte au style de la maquette
import { espacements } from "@/theme/tokens"; // Mesures de la maquette
import { CarteDemande } from "../composants/CarteDemande"; // Carte d'une demande
import { useDemandes } from "../hooks/useDemandes"; // Demandes partagées avec le tableau de bord

// Onglet Visites du bailleur : les demandes de visite reçues, à accepter ou refuser
export function EcranDemandesBailleur() {
  const { demandes, enAttente, repondre } = useDemandes(); // Liste, compteur et réponse
  return (
    // Seul le bord haut est protégé : la barre d'onglets gère le bas
    <Ecran bords={["top"]}>
      <FlatList
        data={demandes} // Toutes les demandes
        keyExtractor={(demande) => demande.id} // Clé unique : l'identifiant
        contentContainerStyle={styles.liste} // Marges de la liste
        showsVerticalScrollIndicator={false} // Pas de barre de défilement visible
        ItemSeparatorComponent={() => <View style={styles.separateur} />} // Écart entre deux cartes
        ListHeaderComponent={
          <View style={styles.entete}>
            <Texte variante="titre">Demandes de visite</Texte>
            <Texte couleur="texteSecondaire">
              {enAttente.length > 0
                ? `${enAttente.length} demande${enAttente.length > 1 ? "s" : ""} en attente de votre réponse`
                : "Toutes les demandes ont reçu une réponse"}
            </Texte>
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
}); // Fin des styles
