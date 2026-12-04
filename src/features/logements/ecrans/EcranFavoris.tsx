import { Ionicons } from "@expo/vector-icons"; // Jeu d'icônes Ionicons, inclus dans Expo
import { useRouter } from "expo-router"; // Hook de navigation d'Expo Router
import { FlatList, StyleSheet, View } from "react-native"; // Liste défilante, conteneur et outils
import { Badge } from "@/composants/Badge"; // Badge posé sur la photo
import { Carte } from "@/composants/Carte"; // Composant Carte
import { Ecran } from "@/composants/Ecran"; // Cadre commun des écrans
import { Texte } from "@/composants/Texte"; // Texte au style de la maquette
import { espacements } from "@/theme/tokens"; // Mesures de la maquette
import { useTheme } from "@/theme/useTheme"; // Couleurs du mode actif
import { formaterDistance } from "@/utils/formaterDistance"; // 350 devient « 350 m »
import { formaterPrix } from "@/utils/formaterPrix"; // 45000 devient « 45 000 FCFA »
import { BoutonRond } from "../composants/BoutonRond"; // Cœur posé sur la photo
import { BoutonVisiter } from "../composants/BoutonVisiter"; // Petit bouton « Visiter > »
import { Note } from "../composants/Note"; // « ★ 4.8 »
import { useFavoris } from "../hooks/useFavoris"; // Logements aimés, fournis par le dépôt

// Écran 9. Favoris : titre, compteur, puis les logements aimés en grandes cartes
export function EcranFavoris() {
  const { palette } = useTheme(); // Palette claire ou sombre
  const router = useRouter(); // Objet de navigation
  const { favoris, basculer } = useFavoris(); // Liste partagée et action du cœur
  return (
    // Seul le bord haut est protégé : en bas, la barre d'onglets gère la zone de sécurité
    <Ecran bords={["top"]}>
      <FlatList
        data={favoris} // Logements aimés
        keyExtractor={(logement) => logement.id} // Clé unique : l'identifiant
        contentContainerStyle={styles.liste} // Marges de la liste
        showsVerticalScrollIndicator={false} // Pas de barre de défilement visible
        ItemSeparatorComponent={() => <View style={styles.separateur} />} // Écart m entre deux cartes
        ListHeaderComponent={
          // Titre, compteur et pastille « Sauvegardés »
          <View style={styles.entete}>
            <View style={styles.extensible}>
              <Texte variante="titre">Mes favoris</Texte>
              <Texte variante="legende" couleur="texteSecondaire">
                {`${favoris.length} logement${favoris.length > 1 ? "s" : ""} enregistré${favoris.length > 1 ? "s" : ""}`}
              </Texte>
            </View>
            <Badge libelle="Sauvegardés" icone="heart" />
          </View>
        }
        ListEmptyComponent={
          // État vide : la maquette ne le dessine pas, le code le prévoit
          <View style={styles.vide}>
            <Ionicons name="heart-outline" size={56} color={palette.texteSecondaire} />
            <Texte couleur="texteSecondaire" style={styles.centre}>
              Touchez le cœur d’un logement pour le retrouver ici.
            </Texte>
          </View>
        }
        renderItem={({ item }) => (
          // Une grande carte par logement aimé, comme sur l'Accueil
          <Carte
            titre={item.nom} // Calque Titre
            onPress={() => router.push({ pathname: "/accueil/[id]", params: { id: item.id } })} // Ouvre le Détail dans l'onglet Accueil
            info={formaterPrix(item.prix)} // Calque Info : prix par mois
            detailInfo="/ mois" // Petit texte après le prix
            photos={item.photos} // Carrousel de photos
            couleurPhoto={item.couleurPhoto} // Couleur pendant le chargement
            hauteurPhoto={180} // Grande photo de la maquette
            surPhoto={
              // Badge à gauche, cœur plein à droite
              <View style={styles.hautPhoto}>
                {item.badge ? <Badge ton="neutre" libelle={item.badge.libelle} icone={item.badge.icone} /> : <View />}
                <BoutonRond
                  icone="heart" // Cœur plein : le logement est aimé
                  couleur="primaire" // Rose
                  accessibilityLabel="Retirer des favoris" // Action annoncée
                  onPress={() => basculer(item.id)} // Retire le logement de la liste
                />
              </View>
            }
            aCoteDuTitre={<Note valeur={item.note} />} // « ★ 4.8 »
            complement={
              // Calque ajouté : distance au repère
              <View style={styles.distance}>
                <Ionicons name="walk-outline" size={16} color={palette.texteSecondaire} />
                <Texte variante="legende" couleur="texteSecondaire">
                  {`À ${formaterDistance(item.distanceMetres)} ${item.reperage}`}
                </Texte>
              </View>
            }
            aCoteDeInfo={
              // Bouton « Visiter » à droite du prix
              <BoutonVisiter onPress={() => router.push({ pathname: "/demande/[id]", params: { id: item.id } })} />
            }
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
  entete: { flexDirection: "row", alignItems: "center", gap: espacements.s, paddingBottom: espacements.m }, // Titre à gauche, pastille à droite
  extensible: { flex: 1 }, // Prend la place restante
  hautPhoto: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }, // Badge à gauche, cœur à droite
  distance: { flexDirection: "row", alignItems: "center", gap: espacements.xs }, // Icône puis texte
  vide: { alignItems: "center", gap: espacements.m, paddingVertical: espacements.xl }, // Message centré, avec de l'air
  centre: { textAlign: "center" }, // Texte centré
}); // Fin des styles
