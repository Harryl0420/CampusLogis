import { Ionicons } from "@expo/vector-icons"; // Jeu d'icônes Ionicons, inclus dans Expo
import { useRouter } from "expo-router"; // Hook de navigation d'Expo Router
import { Pressable, ScrollView, StyleSheet, View } from "react-native"; // Zone touchable, défilement, conteneur et outils
import { Ecran } from "@/composants/Ecran"; // Cadre commun des écrans
import { Lien } from "@/composants/Lien"; // Lien « Modifier »
import { Texte } from "@/composants/Texte"; // Texte au style de la maquette
import { couleursFixes } from "@/theme/couleursFixes"; // Couleur de l'avatar factice
import { polices } from "@/theme/polices"; // Graisse des textes en gras
import { espacements, rayons } from "@/theme/tokens"; // Mesures de la maquette
import { useTheme } from "@/theme/useTheme"; // Mode et couleurs actifs
import { avecOpacite } from "@/utils/couleurs"; // Rouge transparent du bouton Déconnexion
import { AlerteNouveautes } from "../composants/AlerteNouveautes"; // Carte « Alerte Nouveautés Campus »
import { LigneParametre } from "../composants/LigneParametre"; // Ligne de la carte « Paramètres du compte »
import { Statistique } from "../composants/Statistique"; // Colonne de la carte des chiffres
import { langues, themes } from "../constantes"; // Libellés des langues et des thèmes
import { reglageLangue, reglageUtilisateur } from "../reglages"; // Réglages partagés avec les sous-écrans

// Écran 8. Profil : avatar, nom, badge, chiffres, paramètres, garantie, puis déconnexion
export function EcranProfil() {
  const { choix, mode, palette } = useTheme(); // Choix de thème, mode actif (clair ou sombre) et palette
  const router = useRouter(); // Objet de navigation
  const utilisateur = reglageUtilisateur.useValeur(); // Utilisateur partagé : il change après « Informations du compte »
  const codeLangue = reglageLangue.useValeur(); // Langue choisie : « fr » ou « en » (hook appelé une seule fois, jamais dans une boucle)
  const langue = langues.find((l) => l.valeur === codeLangue); // Libellé de la langue choisie
  const theme = themes.find((t) => t.valeur === choix); // Thème choisi
  const sombre = mode === "sombre"; // Vrai en mode sombre
  return (
    // Seul le bord haut est protégé : la barre d'onglets gère le bas
    <Ecran bords={["top"]}>
      <ScrollView contentContainerStyle={styles.contenu} showsVerticalScrollIndicator={false} /* Cadre « Contenu » */>
        <View style={styles.identite} /* Avatar, nom et badge, centrés */>
          <View style={[styles.avatar, { borderColor: palette.teinte }]} /* Avatar de 88 dp */>
            <Texte variante="titre" style={styles.initiales}>
              {utilisateur.initiales}
            </Texte>
          </View>
          <Texte variante="sousTitre">{utilisateur.nom}</Texte>
          <View style={[styles.badge, { backgroundColor: palette.teinte, borderColor: palette.primaire }]}>
            <Ionicons name="school-outline" size={14} color={palette.primaire} />
            <Texte variante="legende" couleur="primaire" style={styles.gras}>
              {utilisateur.statut /* Seul un bailleur peut avoir un profil vérifié */}
            </Texte>
          </View>
        </View>

        <View
          style={[styles.carte, styles.chiffres, { backgroundColor: palette.surface, borderColor: palette.bordure }]}
        >
          <Statistique
            valeur={String(utilisateur.statistiques.visites)}
            libelle="Visites"
            onPress={() => router.navigate("/visites")} // Passe à l'onglet Visites
          />
          <Statistique
            valeur={String(utilisateur.statistiques.favoris)}
            libelle="Favoris"
            onPress={() => router.navigate("/favoris")} // Passe à l'onglet Favoris
          />
          <Statistique valeur={`${utilisateur.statistiques.dossier}%`} libelle="Dossier" />
        </View>

        <View style={styles.section} /* Titre de section et lien « Modifier » */>
          <Texte variante="legende" couleur="texteSecondaire" style={styles.surTitre}>
            PARAMÈTRES DU COMPTE
          </Texte>
          <Lien libelle="Modifier" variante="legende" onPress={() => router.push("/profil/informations")} />
        </View>
        <View
          style={[styles.carte, styles.parametres, { backgroundColor: palette.surface, borderColor: palette.bordure }]}
        >
          <LigneParametre
            icone="person-outline"
            libelle="Informations du compte"
            onPress={() => router.push("/profil/informations")} // Formulaire du compte
          />
          <LigneParametre
            icone="globe-outline"
            libelle="Langue"
            valeur={langue ? langue.libelle : "Français"} // Langue choisie
            onPress={() => router.push("/profil/langue")} // Choix de la langue
          />
          <LigneParametre
            icone={sombre ? "moon-outline" : "sunny-outline"} // L'icône suit le mode
            libelle="Thème (Clair/Sombre)"
            valeur={
              // Pastille du choix actuel : Automatique, Clair ou Sombre
              <View style={[styles.pastille, { borderColor: sombre ? palette.primaire : palette.bordure }]}>
                <Texte variante="legende" couleur={sombre ? "primaire" : "texteSecondaire"}>
                  {theme ? theme.libelle : "Automatique"}
                </Texte>
                <Ionicons name={sombre ? "moon" : "sunny"} size={14} color={palette.primaire} />
              </View>
            }
            onPress={() => router.push("/profil/theme")} // Choix du thème
          />
          <LigneParametre
            icone="notifications-outline"
            libelle="Mes notifications & alertes"
            alerte
            onPress={() => router.push("/profil/notifications")} // Interrupteurs des notifications
          />
          <LigneParametre
            icone="headset-outline"
            libelle="Aide & Assistance"
            separateur={false}
            onPress={() => router.push("/profil/aide")} // Contact et questions fréquentes
          />
        </View>

        <View
          style={[styles.carte, styles.garantie, { backgroundColor: palette.surface, borderColor: palette.bordure }]}
        >
          <View style={[styles.cercleGarantie, { backgroundColor: palette.teinte }]}>
            <Ionicons name="shield-checkmark-outline" size={20} color={palette.primaire} />
          </View>
          <View style={styles.extensible}>
            <Texte variante="legende" style={styles.gras}>
              Garantie Logement Étudiant
            </Texte>
            <Texte variante="legende" couleur="texteSecondaire">
              Bénéficiez de la caution certifiée CampusLogis.
            </Texte>
          </View>
        </View>

        <AlerteNouveautes />

        <Pressable
          accessibilityRole="button" // Annoncé comme un bouton
          onPress={() => router.replace("/")} // L'authentification remplace les onglets : Retour ne ramène pas au profil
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
  badge: {
    // Pilule « Étudiante à Douala • Profil vérifié »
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
  section: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" }, // Titre et lien
  surTitre: { fontFamily: polices["600"], letterSpacing: 0.5 }, // « PARAMÈTRES DU COMPTE »
  parametres: { paddingHorizontal: espacements.m - 1 }, // Marge m moins le contour
  pastille: {
    // Pastille « Clair » ou « Sombre »
    flexDirection: "row", // Texte puis icône
    alignItems: "center", // Centrés verticalement
    gap: espacements.xs, // Écart xs
    paddingHorizontal: espacements.s, // 8 dp
    paddingVertical: espacements.xs / 2, // 2 dp
    borderRadius: rayons.pilule, // Pilule
    borderWidth: 1, // Contour
  }, // Fin de la pastille
  garantie: {
    // Carte « Garantie Logement Étudiant »
    flexDirection: "row", // Icône puis textes
    alignItems: "center", // Centrés verticalement
    gap: espacements.s + espacements.xs, // 12 dp
    padding: espacements.m - 1, // Marge m moins le contour
  }, // Fin de la garantie
  cercleGarantie: {
    // Cercle de 40 dp
    width: espacements.xl + espacements.s, // 40 dp
    height: espacements.xl + espacements.s, // 40 dp
    borderRadius: rayons.pilule, // Cercle
    alignItems: "center", // Icône centrée
    justifyContent: "center", // Icône centrée
  }, // Fin du cercle
  extensible: { flex: 1 }, // Prend la place restante
  gras: { fontFamily: polices["600"] }, // Demi-gras
  deconnexion: {
    // Bouton rouge pâle « Déconnexion »
    flexDirection: "row", // Icône puis texte
    alignItems: "center", // Centrés verticalement
    justifyContent: "center", // Centrés horizontalement
    gap: espacements.s, // Écart s
    minHeight: espacements.xl + espacements.m, // 48 dp
    borderRadius: rayons.moyen, // Rayon moyen
    borderWidth: 1, // Contour rouge transparent
  }, // Fin du bouton
  presse: { opacity: 0.7 }, // Retour visuel sous le doigt
}); // Fin des styles
