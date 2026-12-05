import { Ionicons } from "@expo/vector-icons"; // Jeu d'icônes Ionicons, inclus dans Expo
import { useRouter } from "expo-router"; // Hook de navigation d'Expo Router
import { FlatList, StyleSheet, View } from "react-native"; // Liste défilante, conteneur et outils
import { Badge } from "@/composants/Badge"; // Badge posé sur la photo
import { Ecran } from "@/composants/Ecran"; // Cadre commun des écrans
import { Texte } from "@/composants/Texte"; // Texte au style de la maquette
import { espacements } from "@/theme/tokens"; // Mesures de la maquette
import { useTheme } from "@/theme/useTheme"; // Couleurs du mode actif
import { CarteLogement } from "../composants/CarteLogement"; // Carte d'un logement, commune avec l'Accueil
import { BoutonVisiter } from "../composants/BoutonVisiter"; // Petit bouton « Visiter > »
import { useFavoris } from "../hooks/useFavoris"; // Logements aimés, fournis par le dépôt

// Écran 9. Favoris : titre, compteur, puis les logements aimés en grandes cartes
export function EcranFavoris() {
  const { palette } = useTheme(); // Palette claire ou sombre
  const router = useRouter(); // Objet de navigation
  const { favoris, chargement } = useFavoris(); // Logements aimés, lus sur le serveur ; le cœur du Détail les alimente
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
              {chargement
                ? "Chargement de vos favoris…"
                : "Touchez le cœur sur le détail d’un logement pour le retrouver ici."}
            </Texte>
          </View>
        }
        renderItem={({ item }) => (
          // Même carte que sur l'Accueil ; le bouton « Visiter » remplace la pastille
          <CarteLogement
            logement={item}
            hauteurPhoto={180} // Grande photo de la maquette
            onPress={() => router.push({ pathname: "/accueil/[id]", params: { id: item.id } })} // Ouvre le Détail, où se trouve le cœur
            aDroiteDuPrix={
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
  vide: { alignItems: "center", gap: espacements.m, paddingVertical: espacements.xl }, // Message centré, avec de l'air
  centre: { textAlign: "center" }, // Texte centré
}); // Fin des styles
