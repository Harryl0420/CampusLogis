import { Ionicons } from "@expo/vector-icons"; // Jeu d'icônes Ionicons, inclus dans Expo
import { useRouter } from "expo-router"; // Hook de navigation d'Expo Router
import { Alert, Pressable, ScrollView, StyleSheet, View } from "react-native"; // Composants et outils
import { Ecran } from "@/composants/Ecran"; // Cadre commun des écrans
import { Lien } from "@/composants/Lien"; // « Voir », « Tout voir »
import { Texte } from "@/composants/Texte"; // Texte au style de la maquette
import { polices } from "@/theme/polices"; // Graisse des textes en gras
import { espacements, rayons, tailleTactileMin } from "@/theme/tokens"; // Mesures de la maquette
import { useTheme } from "@/theme/useTheme"; // Couleurs du mode actif
import { formaterMontantCourt } from "@/utils/formaterMontantCourt"; // 450000 devient « 450k FCFA »
import { CarteChiffre } from "../composants/CarteChiffre"; // Cartes de chiffres
import { CarteLogementBailleur } from "../composants/CarteLogementBailleur"; // Carte d'un logement publié
import { lireProfilBailleur } from "../depot"; // Accès aux données
import { useDemandes } from "../hooks/useDemandes"; // Demandes de visite partagées
import { useLogementsBailleur } from "../hooks/useLogementsBailleur"; // Logements du bailleur

// Écran 11. Dashboard Bailleur : chiffres, demandes à valider, puis « Mes logements »
export function EcranTableauDeBord() {
  const { palette } = useTheme(); // Palette claire ou sombre
  const router = useRouter(); // Objet de navigation
  const profil = lireProfilBailleur(); // Revenus du mois
  const { enAttente, nouvelles } = useDemandes(); // Demandes à valider et nouvelles du jour
  const { visibles, total, toutVoir, basculerToutVoir, basculerStatut } = useLogementsBailleur(); // Logements
  const premiere = enAttente[0]; // Demande la plus urgente, citée dans la carte
  const ouvrirDemandes = () => router.navigate("/bailleur/visites"); // Passe à l'onglet Visites du bailleur

  return (
    // Seul le bord haut est protégé : la barre d'onglets gère le bas
    <Ecran bords={["top"]}>
      <ScrollView contentContainerStyle={styles.contenu} showsVerticalScrollIndicator={false}>
        <View style={styles.entete} /* Pastille et titre à gauche, cloche à droite */>
          <View style={styles.titres}>
            <View style={[styles.espace, { backgroundColor: palette.teinte, borderColor: palette.primaire }]}>
              <Ionicons name="business-outline" size={16} color={palette.primaire} />
              <Texte variante="legende" couleur="primaire" style={styles.gras}>
                Espace Bailleur
              </Texte>
            </View>
            <Texte variante="titre">Tableau de bord</Texte>
          </View>
          <Pressable
            accessibilityRole="button" // Annoncé comme un bouton
            accessibilityLabel={`Notifications, ${enAttente.length} demandes en attente`} // Action annoncée
            onPress={ouvrirDemandes} // Ouvre les demandes
            style={[styles.cloche, { backgroundColor: palette.surface, borderColor: palette.bordure }]}
          >
            <Ionicons name="notifications-outline" size={22} color={palette.texte} />
            {enAttente.length > 0 ? (
              <View style={[styles.pointCloche, { backgroundColor: palette.primaire, borderColor: palette.fond }]} />
            ) : null}
          </Pressable>
        </View>

        <View style={styles.chiffres} /* Trois cartes côte à côte */>
          <CarteChiffre icone="business" valeur={String(total)} libelle="Logements" />
          <CarteChiffre
            icone="calendar-outline"
            valeur={String(enAttente.length)}
            libelle="Visites"
            nouveautes={nouvelles}
          />
          <CarteChiffre
            icone="cash-outline"
            valeur={formaterMontantCourt(profil.revenusMois)}
            libelle="Revenus"
            enAvant
          />
        </View>

        {premiere ? (
          <View
            style={[styles.carte, styles.demandes, { backgroundColor: palette.surface, borderColor: palette.bordure }]}
          >
            <View style={[styles.cercle, { backgroundColor: palette.teinte }]}>
              <Ionicons name="mail-unread-outline" size={20} color={palette.primaire} />
            </View>
            <View style={styles.extensible}>
              <Texte variante="legende" style={styles.gras}>
                {`${enAttente.length} demande${enAttente.length > 1 ? "s" : ""} de visite à valider`}
              </Texte>
              <Texte variante="legende" couleur="texteSecondaire">
                {`Pour le ${premiere.logement} avant ${premiere.echeance}.`}
              </Texte>
            </View>
            <Lien libelle="Voir" onPress={ouvrirDemandes} />
          </View>
        ) : null}

        <View style={styles.section} /* Titre de section et « Tout voir » */>
          <Texte variante="sousTitre">
            {"Mes logements "}
            <Texte variante="legende" couleur="texteSecondaire">{`(${total} total)`}</Texte>
          </Texte>
          <Lien libelle={toutVoir ? "Réduire" : "Tout voir >"} variante="legende" onPress={basculerToutVoir} />
        </View>
        {visibles.map((logement) => (
          <CarteLogementBailleur
            key={logement.id} // Clé unique : l'identifiant
            logement={logement}
            surModifier={() =>
              Alert.alert(
                logement.statut === "Disponible" ? "Aperçu" : "Modifier",
                "La modification d'une annonce arrive avec le backend (séance 5).",
              )
            } // Fenêtre d'information en attendant le backend
            surGerer={() =>
              Alert.alert(logement.nom, `Ce logement est actuellement « ${logement.statut} ».`, [
                { text: "Annuler", style: "cancel" },
                {
                  text: logement.statut === "Occupé" ? "Marquer disponible" : "Marquer occupé",
                  onPress: () => basculerStatut(logement.id), // Change le statut affiché
                },
              ])
            }
          />
        ))}
      </ScrollView>
    </Ecran>
  ); // Fin du rendu
}

const styles = StyleSheet.create({
  // Styles créés une seule fois
  contenu: { gap: espacements.m, paddingTop: espacements.l, paddingBottom: espacements.l }, // Pile du contenu
  entete: { flexDirection: "row", alignItems: "flex-end", gap: espacements.s }, // Titres puis cloche
  titres: { flex: 1, gap: espacements.s, alignItems: "flex-start" }, // Pastille puis titre
  espace: {
    // Pastille « Espace Bailleur »
    flexDirection: "row", // Icône puis texte
    alignItems: "center", // Centrés verticalement
    gap: espacements.xs, // Écart xs
    paddingHorizontal: espacements.s + espacements.xs, // 12 dp
    paddingVertical: espacements.xs, // 4 dp
    borderRadius: rayons.pilule, // Pilule
    borderWidth: 1, // Contour rose
  }, // Fin de la pastille
  cloche: {
    // Bouton rond de 48 dp
    width: tailleTactileMin, // 48 dp
    height: tailleTactileMin, // 48 dp
    borderRadius: rayons.pilule, // Cercle
    borderWidth: 1, // Contour
    alignItems: "center", // Icône centrée
    justifyContent: "center", // Icône centrée
  }, // Fin de la cloche
  pointCloche: {
    // Point rose en haut à droite de la cloche
    position: "absolute", // Par-dessus la cloche
    top: espacements.s, // 8 dp du haut
    right: espacements.s, // 8 dp de la droite
    width: espacements.s + espacements.xs / 2, // 10 dp
    height: espacements.s + espacements.xs / 2, // 10 dp
    borderRadius: rayons.pilule, // Cercle
    borderWidth: 2, // Anneau couleur du fond
  }, // Fin du point
  chiffres: { flexDirection: "row", gap: espacements.s }, // Trois cartes
  carte: { borderWidth: 1, borderRadius: rayons.moyen }, // Cadre commun
  demandes: {
    flexDirection: "row",
    alignItems: "center",
    gap: espacements.s + espacements.xs,
    padding: espacements.m - 1,
  }, // Icône, textes, lien
  cercle: {
    // Cercle de 40 dp
    width: tailleTactileMin - espacements.s, // 40 dp
    height: tailleTactileMin - espacements.s, // 40 dp
    borderRadius: rayons.pilule, // Cercle
    alignItems: "center", // Icône centrée
    justifyContent: "center", // Icône centrée
  }, // Fin du cercle
  extensible: { flex: 1 }, // Prend la place restante
  section: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: espacements.s }, // Titre et lien
  gras: { fontFamily: polices["600"] }, // Demi-gras
}); // Fin des styles
