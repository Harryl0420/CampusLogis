import { Ionicons } from "@expo/vector-icons"; // Jeu d'icônes Ionicons, inclus dans Expo
import { useRouter } from "expo-router"; // Hook de navigation d'Expo Router
import { Pressable, ScrollView, StyleSheet, View } from "react-native"; // Zone touchable, défilement, conteneur et outils
import type { NomIcone } from "@/composants/icones"; // Type des noms d'icônes
import { Ecran } from "@/composants/Ecran"; // Cadre commun des écrans
import { Texte } from "@/composants/Texte"; // Texte au style de la maquette
import { couleursFixes } from "@/theme/couleursFixes"; // Couleur de l'avatar factice
import { polices } from "@/theme/polices"; // Graisse des textes en gras
import { espacements, rayons, tailleTactileMin } from "@/theme/tokens"; // Mesures de la maquette
import { useTheme } from "@/theme/useTheme"; // Couleurs du mode actif
import { avecOpacite } from "@/utils/couleurs"; // Rouge transparent du bouton Déconnexion
import { lireProfilBailleur, listerLogementsBailleur } from "../depot"; // Accès aux données

// Onglet Profil du bailleur : identité vérifiée, chiffres de confiance, coordonnées, puis déconnexion
export function EcranProfilBailleur() {
  const { palette } = useTheme(); // Palette claire ou sombre
  const router = useRouter(); // Objet de navigation
  const profil = lireProfilBailleur(); // Le bailleur connecté
  const nombreLogements = listerLogementsBailleur().length; // Pour la carte des chiffres
  const coordonnees: { icone: NomIcone; valeur: string }[] = [
    { icone: "call-outline", valeur: profil.telephone },
    { icone: "mail-outline", valeur: profil.email },
  ]; // Les lignes de coordonnées
  const chiffres = [
    { valeur: String(nombreLogements), libelle: "Logements" },
    { valeur: profil.delaiReponse, libelle: "Réponse" },
    { valeur: `${profil.satisfaction}%`, libelle: "Satisfaits" },
  ]; // La carte des trois chiffres
  return (
    // Seul le bord haut est protégé : la barre d'onglets gère le bas
    <Ecran bords={["top"]}>
      <ScrollView contentContainerStyle={styles.contenu} showsVerticalScrollIndicator={false}>
        <View style={styles.identite}>
          <View style={[styles.avatar, { borderColor: palette.teinte }]}>
            <Texte variante="titre" style={styles.initiales}>
              {profil.initiales}
            </Texte>
            {profil.verifie ? (
              <View style={[styles.coche, { backgroundColor: palette.primaire, borderColor: palette.fond }]}>
                <Ionicons name="checkmark" size={14} color={palette.surPrimaire} />
              </View>
            ) : null}
          </View>
          <Texte variante="sousTitre">{profil.nom}</Texte>
          {profil.verifie ? (
            <View style={[styles.badge, { backgroundColor: palette.teinte, borderColor: palette.primaire }]}>
              <Ionicons name="shield-checkmark" size={14} color={palette.primaire} />
              <Texte variante="legende" couleur="primaire" style={styles.gras}>
                Bailleur certifié CampusLogis • Profil vérifié
              </Texte>
            </View>
          ) : null}
        </View>

        <View
          style={[styles.carte, styles.chiffres, { backgroundColor: palette.surface, borderColor: palette.bordure }]}
        >
          {chiffres.map((chiffre) => (
            <View key={chiffre.libelle} style={styles.colonne}>
              <Texte variante="sousTitre" couleur="primaire">
                {chiffre.valeur}
              </Texte>
              <Texte variante="legende" couleur="texteSecondaire">
                {chiffre.libelle}
              </Texte>
            </View>
          ))}
        </View>

        <View style={[styles.carte, styles.liste, { backgroundColor: palette.surface, borderColor: palette.bordure }]}>
          {coordonnees.map((ligne, position) => (
            <View
              key={ligne.icone}
              style={[
                styles.ligne,
                position < coordonnees.length - 1 ? { borderBottomWidth: 1, borderBottomColor: palette.bordure } : null,
              ]}
            >
              <Ionicons name={ligne.icone} size={18} color={palette.primaire} />
              <Texte>{ligne.valeur}</Texte>
            </View>
          ))}
        </View>

        <Pressable
          accessibilityRole="button" // Annoncé comme un bouton
          onPress={() => router.replace("/")} // L'authentification remplace l'espace bailleur : Retour ne ramène pas ici
          style={({ pressed }) => [
            styles.deconnexion,
            { backgroundColor: avecOpacite(palette.erreur, 0.1), borderColor: avecOpacite(palette.erreur, 0.4) },
            pressed ? styles.presse : null,
          ]}
        >
          <Ionicons name="log-out-outline" size={20} color={palette.erreur} />
          <Texte variante="libelle" couleur="erreur">
            Déconnexion
          </Texte>
        </Pressable>
      </ScrollView>
    </Ecran>
  ); // Fin du rendu
}

const styles = StyleSheet.create({
  // Styles créés une seule fois
  contenu: { gap: espacements.m, paddingTop: espacements.l, paddingBottom: espacements.l }, // Pile du contenu
  identite: { alignItems: "center", gap: espacements.s }, // Avatar, nom et badge centrés
  avatar: {
    // Cercle de 88 dp avec un anneau rose pâle
    width: 88,
    height: 88,
    borderRadius: rayons.pilule, // Cercle
    borderWidth: 3, // Anneau
    backgroundColor: couleursFixes.avatar, // Couleur factice, identique dans les deux modes
    alignItems: "center", // Initiales centrées
    justifyContent: "center", // Initiales centrées
  }, // Fin de l'avatar
  initiales: { color: couleursFixes.texteSurPhoto }, // Initiales en blanc
  coche: {
    // Coche rose « vérifié » en bas à droite de l'avatar
    position: "absolute", // Par-dessus l'avatar
    right: -espacements.xs, // Déborde un peu à droite
    bottom: -espacements.xs, // Déborde un peu en bas
    width: espacements.l, // 24 dp
    height: espacements.l, // 24 dp
    borderRadius: rayons.pilule, // Cercle
    borderWidth: 2, // Anneau couleur du fond
    alignItems: "center", // Icône centrée
    justifyContent: "center", // Icône centrée
  }, // Fin de la coche
  badge: {
    // Pilule « Bailleur certifié »
    flexDirection: "row", // Icône puis texte
    alignItems: "center", // Centrés verticalement
    gap: espacements.xs, // Écart xs
    paddingHorizontal: espacements.s + espacements.xs, // 12 dp
    paddingVertical: espacements.xs, // 4 dp
    borderRadius: rayons.pilule, // Pilule
    borderWidth: 1, // Contour rose
  }, // Fin du badge
  carte: { borderWidth: 1, borderRadius: rayons.moyen }, // Cadre commun des cartes
  chiffres: { flexDirection: "row", paddingVertical: espacements.m - 1 }, // Trois colonnes
  colonne: { flex: 1, alignItems: "center" }, // Une colonne
  liste: { paddingHorizontal: espacements.m - 1 }, // Marge m moins le contour
  ligne: {
    flexDirection: "row",
    alignItems: "center",
    gap: espacements.s + espacements.xs,
    minHeight: tailleTactileMin + espacements.s,
  }, // 56 dp
  gras: { fontFamily: polices["600"] }, // Demi-gras
  deconnexion: {
    // Bouton rouge pâle « Déconnexion »
    flexDirection: "row", // Icône puis texte
    alignItems: "center", // Centrés verticalement
    justifyContent: "center", // Centrés horizontalement
    gap: espacements.s, // Écart s
    minHeight: tailleTactileMin, // 48 dp
    borderRadius: rayons.moyen, // Rayon moyen
    borderWidth: 1, // Contour rouge transparent
  }, // Fin du bouton
  presse: { opacity: 0.7 }, // Retour visuel sous le doigt
}); // Fin des styles
