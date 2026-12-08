import { Ionicons } from "@expo/vector-icons"; // Icônes Ionicons
import { FlashList } from "@shopify/flash-list"; // Liste qui recycle ses cellules (séance 6)
import { ActivityIndicator, Alert, StyleSheet, View } from "react-native"; // Roue de chargement, fenêtre système, conteneur et outils
import { BandeauReseau } from "@/composants/BandeauReseau"; // Bandeau hors ligne (séance 6)
import { Bouton } from "@/composants/Bouton"; // Bouton « Réessayer »
import { Ecran } from "@/composants/Ecran"; // Cadre commun des écrans
import { Lien } from "@/composants/Lien"; // Liens « Détails » et « Carte »
import { Texte } from "@/composants/Texte"; // Texte au style de la maquette
import { useEnLigne } from "@/services/reseau"; // État du réseau (séance 6)
import { polices } from "@/theme/polices"; // Graisse des textes en gras
import { espacements, rayons, tailleTactileMin } from "@/theme/tokens"; // Mesures de la maquette
import { useTheme } from "@/theme/useTheme"; // Couleurs du mode actif
import { messageErreur } from "@/utils/messageErreur"; // Erreur de Supabase vers phrase lisible
import { ouvrirCarte } from "@/utils/ouvrirCarte"; // Carte dans l'application du téléphone
import { CarteLogement } from "../composants/CarteLogement"; // Carte d'un logement, commune avec les Favoris
import { BarreRecherche } from "../composants/BarreRecherche"; // Barre de recherche de la maquette
import { Filtres } from "../composants/Filtres"; // Rangée de filtres
import { useLogements } from "../hooks/useLogements"; // Recherche, filtres et liste calculée
import { useRouter } from "expo-router"; // Hook de navigation d'Expo Router

// Espace entre deux cartes de la liste
function Separateur() {
  return <View style={styles.separateur} />; // Écart m
}

// En-tête de la liste : carte « Baux sécurisés », puis titre de section
function EnTeteListe() {
  const { palette } = useTheme(); // Palette claire ou sombre
  return (
    // Deux blocs empilés
    <View style={styles.enTete}>
      <View
        style={[
          styles.encart,
          { backgroundColor: palette.surface, borderColor: palette.bordure },
        ]} /* Carte « Baux sécurisés » */
      >
        <View style={[styles.pictogramme, { backgroundColor: palette.teinte }]}>
          <Ionicons name="shield-checkmark" size={22} color={palette.primaire} />
        </View>
        <View style={styles.extensible}>
          <Texte variante="legende" style={styles.gras}>
            100% Baux sécurisés
          </Texte>
          <Texte variante="legende" couleur="texteSecondaire">
            Visités et validés par notre équipe campus
          </Texte>
        </View>
        <Lien
          libelle="Détails"
          variante="legende"
          onPress={() =>
            Alert.alert(
              "Baux sécurisés",
              "Chaque logement marqué d'une coche rose a été visité par notre équipe campus : bail vérifié, bailleur identifié et caution protégée.",
            )
          } // Explication de la garantie
        />
      </View>
      <View style={styles.section} /* Titre de section et lien « Carte » */>
        <View style={styles.extensible}>
          <Texte variante="sousTitre">Logements disponibles</Texte>
          <Texte variante="legende" couleur="texteSecondaire">
            Proches de vos facultés et écoles
          </Texte>
        </View>
        <Lien
          libelle="Carte"
          variante="legende"
          onPress={() => ouvrirCarte("Logement étudiant, Douala")} // La carte intégrée arrive à la séance 7
        />
      </View>
    </View>
  ); // Fin du rendu
}

// Écran 4. Accueil : recherche et filtres fixes, puis la liste des logements qui défile
export function EcranAccueil() {
  const { palette } = useTheme(); // Palette claire ou sombre
  const router = useRouter();
  const {
    recherche,
    setRecherche,
    triParPrix,
    basculerTriParPrix,
    procheSeulement,
    basculerProche,
    type,
    typeSuivant,
    resultats,
    chargement,
    horsLigne,
    erreur,
    chargerLaSuite,
    chargementSuite,
    actualiser,
    actualisation,
  } = useLogements(); // Toute la logique est dans le hook, qui lit les logements sur Supabase page par page
  const enLigne = useEnLigne(); // Vrai si le téléphone est connecté (séance 6)
  return (
    // Seul le bord haut est protégé : en bas, la barre d'onglets gère la zone de sécurité
    <Ecran bords={["top"]}>
      <View style={[styles.bandeau, { backgroundColor: palette.surface }]} /* Recherche et filtres, fixes */>
        <BandeauReseau enLigne={enLigne} /* Absent en ligne : l'écran est alors identique à la séance 5 */ />
        <BarreRecherche valeur={recherche} surChangement={setRecherche} />
        <Filtres
          triParPrix={triParPrix} // Filtre « Prix »
          surTriParPrix={basculerTriParPrix} // Toucher du filtre « Prix »
          procheSeulement={procheSeulement} // Filtre « < 1 km »
          surProche={basculerProche} // Toucher du filtre « < 1 km »
          type={type} // Filtre « Type »
          surType={typeSuivant} // Toucher du filtre « Type »
        />
      </View>
      <FlashList // Mêmes props que FlatList : les cartes qui sortent de l'écran sont réutilisées au lieu d'être recréées (séance 6)
        data={resultats} // Liste calculée par le hook
        keyExtractor={(logement) => logement.id} // Clé unique : l'identifiant, jamais l'index
        ListHeaderComponent={EnTeteListe} // Carte « Baux sécurisés » et titre de section
        ItemSeparatorComponent={Separateur} // Écart m entre deux cartes
        ListEmptyComponent={
          // Ce qui s'affiche quand il n'y a aucune carte : hors ligne, chargement, erreur, ou aucun logement
          horsLigne ? (
            <Texte couleur="texteSecondaire" style={styles.vide}>
              {"Vous êtes hors ligne : les logements s'afficheront au retour du réseau."}
            </Texte>
          ) : chargement ? (
            <ActivityIndicator color={palette.primaire} style={styles.vide} /* Premier chargement */ />
          ) : erreur ? (
            <View style={styles.erreur}>
              <Texte couleur="erreur" style={styles.centre}>
                {messageErreur(erreur)}
              </Texte>
              <Bouton libelle="Réessayer" type="secondaire" onPress={actualiser} /* Relance la requête */ />
            </View>
          ) : (
            <Texte couleur="texteSecondaire" style={styles.vide}>
              Aucun logement ne correspond à votre recherche.
            </Texte>
          )
        }
        ListFooterComponent={
          chargementSuite ? <ActivityIndicator color={palette.primaire} style={styles.suite} /> : undefined
        } // Roue pendant le chargement de la page suivante
        onEndReached={chargerLaSuite} // Approche du bas : on demande la page suivante
        onEndReachedThreshold={0.5} // « Approche » : à moins d'une demi-hauteur d'écran de la fin
        refreshing={actualisation} // Roue du geste « tirer pour actualiser »
        onRefresh={actualiser} // Tirer la liste vers le bas la recharge
        contentContainerStyle={styles.liste} // Marges de la liste
        showsVerticalScrollIndicator={false} // Pas de barre de défilement visible
        keyboardShouldPersistTaps="handled" // Un toucher fonctionne même clavier ouvert
        renderItem={({ item }) => (
          // Une carte par logement
          <CarteLogement
            logement={item}
            hauteurPhoto={160} // Grande photo de la maquette
            onPress={() => router.push({ pathname: "/accueil/[id]", params: { id: item.id } })} // Ouvre l'écran 5. Détail dans la pile de l'onglet
            aDroiteDuPrix={
              // Mention à droite du prix, dans une pastille
              <View style={[styles.etiquette, { borderColor: palette.bordure }]}>
                <Texte variante="legende" couleur="texteSecondaire">
                  {item.etiquette}
                </Texte>
              </View>
            }
          />
        )}
      />
    </Ecran>
  ); // Fin du rendu
}

const styles = StyleSheet.create({
  // Styles créés une seule fois
  bandeau: {
    // Bande grise du haut, sur toute la largeur
    marginHorizontal: -espacements.m, // Annule la marge latérale de l'Écran
    paddingHorizontal: espacements.m, // Remet la marge à l'intérieur
    paddingVertical: espacements.s, // Marge s en haut et en bas
    gap: espacements.s, // Écart s entre la recherche et les filtres
  }, // Fin du bandeau
  liste: { paddingTop: espacements.m, paddingBottom: espacements.l }, // Marges de la liste
  separateur: { height: espacements.m }, // Écart m entre deux cartes
  enTete: { gap: espacements.l, paddingBottom: espacements.m }, // Carte d'information, puis titre de section
  encart: {
    // Carte d'information « Baux sécurisés »
    flexDirection: "row", // Icône, textes et action côte à côte
    alignItems: "center", // Centrés verticalement
    gap: espacements.s + espacements.xs, // Écart de 12 dp
    padding: espacements.m, // Marge m
    borderRadius: rayons.moyen, // Rayon moyen
    borderWidth: 1, // Contour de 1
  }, // Fin des encarts
  pictogramme: {
    // Cercle de 40 dp
    width: tailleTactileMin - espacements.s, // 40 dp
    height: tailleTactileMin - espacements.s, // 40 dp
    borderRadius: rayons.pilule, // Cercle
    alignItems: "center", // Icône centrée
    justifyContent: "center", // Icône centrée
  }, // Fin du pictogramme
  section: { flexDirection: "row", alignItems: "flex-start", gap: espacements.s }, // Titre à gauche, lien à droite
  extensible: { flex: 1 }, // Prend la place restante
  gras: { fontFamily: polices["700"] }, // Texte en gras
  etiquette: {
    paddingHorizontal: espacements.s,
    paddingVertical: espacements.xs,
    borderRadius: rayons.pilule,
    borderWidth: 1,
  }, // Pastille à droite du prix
  vide: { textAlign: "center", paddingVertical: espacements.xl }, // Message centré, avec de l'air
  erreur: { gap: espacements.m, paddingVertical: espacements.xl }, // Message d'erreur et bouton Réessayer
  centre: { textAlign: "center" }, // Texte centré
  suite: { paddingVertical: espacements.m }, // Roue sous la dernière carte
}); // Fin des styles
