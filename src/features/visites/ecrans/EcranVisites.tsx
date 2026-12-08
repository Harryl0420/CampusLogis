import { Ionicons } from "@expo/vector-icons"; // Jeu d'icônes Ionicons, inclus dans Expo
import { FlatList, StyleSheet, View } from "react-native"; // Liste défilante, conteneur et outils
import { BandeauReseau } from "@/composants/BandeauReseau"; // Bandeau hors ligne (séance 6)
import { Badge } from "@/composants/Badge"; // Pastille « 2 prévues »
import { Ecran } from "@/composants/Ecran"; // Cadre commun des écrans
import { Texte } from "@/composants/Texte"; // Texte au style de la maquette
import { useEnLigne } from "@/services/reseau"; // État du réseau (séance 6)
import { polices } from "@/theme/polices"; // Graisse des textes en gras
import { espacements, rayons, tailleTactileMin } from "@/theme/tokens"; // Mesures de la maquette
import { useTheme } from "@/theme/useTheme"; // Couleurs du mode actif
import { messageErreur } from "@/utils/messageErreur"; // Erreur de Supabase vers phrase lisible
import { avecOpacite } from "@/utils/couleurs"; // Rose transparent du conseil
import { CarteVisite } from "../composants/CarteVisite"; // Carte d'une visite
import { FiltresVisites } from "../composants/FiltresVisites"; // Pastilles de filtre
import { useVisites } from "../hooks/useVisites"; // Liste, filtre et compteurs

// Écran 10. Visites : titre, filtres, cartes des visites, puis le conseil CampusLogis
export function EcranVisites() {
  const { palette } = useTheme(); // Palette claire ou sombre
  const { filtre, setFiltre, resultats, total, prevues, chargement, horsLigne, erreur, actualiser, actualisation } =
    useVisites(); // Visites lues sur Supabase
  const enLigne = useEnLigne(); // Vrai si le téléphone est connecté (séance 6)
  return (
    // Seul le bord haut est protégé : en bas, la barre d'onglets gère la zone de sécurité
    <Ecran bords={["top"]}>
      <FlatList
        data={resultats} // Visites du filtre choisi
        refreshing={actualisation} // Roue du geste « tirer pour actualiser »
        onRefresh={actualiser} // Tirer la liste vers le bas la recharge (pour voir la réponse du bailleur)
        keyExtractor={(visite) => visite.id} // Clé unique : l'identifiant
        contentContainerStyle={styles.liste} // Marges de la liste
        showsVerticalScrollIndicator={false} // Pas de barre de défilement visible
        ItemSeparatorComponent={() => <View style={styles.separateur} />} // 12 dp entre deux cartes
        ListHeaderComponent={
          // Titre, pastille, sous-titre et filtres
          <View style={styles.entete}>
            <BandeauReseau enLigne={enLigne} /* Absent en ligne */ />
            <View style={styles.ligneTitre}>
              <Texte variante="titre" style={styles.extensible}>
                Mes visites
              </Texte>
              <Badge libelle={`${prevues} prévue${prevues > 1 ? "s" : ""}`} />
            </View>
            <Texte couleur="texteSecondaire">Suivez l’état de vos rendez-vous logement</Texte>
            <FiltresVisites actif={filtre} total={total} surChoix={setFiltre} />
          </View>
        }
        ListEmptyComponent={
          // État vide d'un filtre
          <Texte couleur={erreur ? "erreur" : "texteSecondaire"} style={styles.vide}>
            {horsLigne // Rien en cache et pas de réseau (séance 6)
              ? "Vous êtes hors ligne : vos visites s'afficheront au retour du réseau."
              : chargement
                ? "Chargement de vos visites…"
                : erreur
                  ? messageErreur(erreur)
                  : "Aucune visite dans cette liste. Réservez une visite depuis le détail d'un logement."}
          </Texte>
        }
        renderItem={({ item }) => <CarteVisite visite={item} />}
        ListFooterComponent={
          // Carte « Conseil CampusLogis »
          <View
            style={[
              styles.conseil,
              { backgroundColor: avecOpacite(palette.primaire, 0.08), borderColor: palette.bordure },
            ]}
          >
            <View style={[styles.cercle, { backgroundColor: palette.teinte }]}>
              <Ionicons name="bulb-outline" size={20} color={palette.primaire} />
            </View>
            <View style={styles.extensible}>
              <Texte variante="legende" style={styles.gras}>
                Conseil CampusLogis
              </Texte>
              <Texte variante="legende" couleur="texteSecondaire">
                Pensez à vérifier la pression de l’eau et la connexion 4G/Wifi durant votre visite physique.
              </Texte>
            </View>
          </View>
        }
      />
    </Ecran>
  ); // Fin du rendu
}

const styles = StyleSheet.create({
  // Styles créés une seule fois
  liste: { paddingTop: espacements.l, paddingBottom: espacements.l }, // Marges de la liste
  separateur: { height: espacements.s + espacements.xs }, // 12 dp entre deux cartes
  entete: { gap: espacements.s, paddingBottom: espacements.m }, // Titre, sous-titre et filtres
  ligneTitre: { flexDirection: "row", alignItems: "center", gap: espacements.s }, // Titre et pastille
  extensible: { flex: 1 }, // Prend la place restante
  vide: { textAlign: "center", paddingVertical: espacements.xl }, // Message centré, avec de l'air
  conseil: {
    // Carte du conseil
    marginTop: espacements.l, // Séparée de la dernière visite
    flexDirection: "row", // Icône puis textes
    gap: espacements.s + espacements.xs, // 12 dp
    padding: espacements.m - 1, // Marge m moins le contour
    borderWidth: 1, // Contour de 1
    borderRadius: rayons.moyen, // Rayon moyen
  }, // Fin du conseil
  cercle: {
    // Cercle de 40 dp
    width: tailleTactileMin - espacements.s, // 40 dp
    height: tailleTactileMin - espacements.s, // 40 dp
    borderRadius: rayons.pilule, // Cercle
    alignItems: "center", // Icône centrée
    justifyContent: "center", // Icône centrée
  }, // Fin du cercle
  gras: { fontFamily: polices["600"] }, // Demi-gras
}); // Fin des styles
