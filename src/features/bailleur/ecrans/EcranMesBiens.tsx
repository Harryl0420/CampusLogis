import { useRouter } from "expo-router"; // Hook de navigation d'Expo Router
import { Alert, FlatList, StyleSheet, View } from "react-native"; // Fenêtre système, liste défilante, conteneur et outils
import { BandeauReseau } from "@/composants/BandeauReseau"; // Bandeau hors ligne (séance 6)
import { Bouton } from "@/composants/Bouton"; // « Ajouter un nouveau logement »
import { Ecran } from "@/composants/Ecran"; // Cadre commun des écrans
import { Texte } from "@/composants/Texte"; // Texte au style de la maquette
import { useFileAttente } from "@/services/fileAttente"; // Nombre de publications en attente d'envoi (séance 6)
import { useEnLigne } from "@/services/reseau"; // État du réseau (séance 6)
import { espacements } from "@/theme/tokens"; // Mesures de la maquette
import { messageErreur } from "@/utils/messageErreur"; // Erreur de Supabase vers phrase lisible
import { formaterPrix } from "@/utils/formaterPrix"; // 45000 devient « 45 000 FCFA »
import { CarteLogementBailleur } from "../composants/CarteLogementBailleur"; // Carte d'un bien, avec ses boutons
import { equipementsProposes } from "../constantes"; // Libellés des équipements
import { useBiens } from "../hooks/useBiens"; // Biens partagés avec le tableau de bord
import type { LogementBailleur } from "../types"; // Type de la fonctionnalité

// Résumé d'une annonce, telle que la voient les étudiants
function apercu(bien: LogementBailleur) {
  const equipements = equipementsProposes.filter((e) => bien.equipements[e.cle]).map((e) => e.libelle); // Équipements cochés
  Alert.alert(
    bien.nom, // Titre de l'annonce
    [
      bien.description,
      `${formaterPrix(bien.prix)} / mois • ${bien.type}`,
      equipements.length > 0 ? `Équipements : ${equipements.join(", ")}` : "Aucun équipement indiqué",
      bien.statut === "Libre" ? "Visible par les étudiants." : "Occupé : masqué pour les étudiants.",
    ].join("\n\n"), // Une information par paragraphe
  );
}

// Onglet « Mes biens » : tous les logements du bailleur, le bouton d'ajout, et les boutons Modifier, Aperçu, Gérer
export function EcranMesBiens() {
  const router = useRouter(); // Objet de navigation
  const { biens, occupes, total, basculerStatut, chargement, horsLigne, erreur, actualiser, actualisation } =
    useBiens(); // Biens lus sur Supabase
  const enLigne = useEnLigne(); // Vrai si le téléphone est connecté (séance 6)
  const enAttente = useFileAttente((etat) => etat.enAttente); // Logements publiés hors ligne, pas encore envoyés
  return (
    // Seul le bord haut est protégé : la barre d'onglets gère le bas
    <Ecran bords={["top"]}>
      <FlatList
        data={biens} // Tous les biens, le plus récent en premier
        refreshing={actualisation} // Roue du geste « tirer pour actualiser »
        onRefresh={actualiser} // Tirer la liste vers le bas la recharge
        keyExtractor={(bien) => bien.id} // Clé unique : l'identifiant
        contentContainerStyle={styles.liste} // Marges de la liste
        showsVerticalScrollIndicator={false} // Pas de barre de défilement visible
        ItemSeparatorComponent={() => <View style={styles.separateur} />} // Écart entre deux cartes
        ListHeaderComponent={
          <View style={styles.entete}>
            <BandeauReseau enLigne={enLigne} enAttente={enAttente} /* Absent quand tout va bien */ />
            <Texte variante="titre">Mes biens</Texte>
            <Texte couleur="texteSecondaire">{`${total} logement${total > 1 ? "s" : ""} • ${occupes} occupé${occupes > 1 ? "s" : ""}`}</Texte>
            <Bouton
              libelle="Ajouter un nouveau logement"
              icone="add-circle-outline"
              positionIcone="debut"
              onPress={() => router.push("/bailleur/biens/formulaire")} // Formulaire vide
            />
          </View>
        }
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
        renderItem={({ item }) => (
          <CarteLogementBailleur
            logement={item}
            actions={{
              surModifier: () => router.push({ pathname: "/bailleur/biens/formulaire", params: { id: item.id } }), // Formulaire prérempli
              surApercu: () => apercu(item), // Résumé de l'annonce
              surGerer: () =>
                Alert.alert(item.nom, `Ce logement est actuellement « ${item.statut} ».`, [
                  { text: "Annuler", style: "cancel" },
                  {
                    text: item.statut === "Occupé" ? "Marquer libre" : "Marquer occupé",
                    onPress: () => basculerStatut(item.id, item.statut === "Libre"), // Libre : proposé aux étudiants ; occupé : retiré
                  },
                ]),
            }}
          />
        )}
      />
    </Ecran>
  ); // Fin du rendu
}

const styles = StyleSheet.create({
  // Styles créés une seule fois
  liste: { paddingTop: espacements.l, paddingBottom: espacements.l }, // Marges de la liste
  separateur: { height: espacements.m }, // Écart m entre deux cartes
  entete: { gap: espacements.s, paddingBottom: espacements.m }, // Titre, compteur et bouton
  vide: { textAlign: "center", paddingVertical: espacements.xl }, // Message centré
}); // Fin des styles
