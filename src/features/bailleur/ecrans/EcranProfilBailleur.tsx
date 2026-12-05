import { Ionicons } from "@expo/vector-icons"; // Jeu d'icônes Ionicons, inclus dans Expo
import { useRouter } from "expo-router"; // Hook de navigation d'Expo Router
import { Pressable, ScrollView, StyleSheet, View } from "react-native"; // Zone touchable, défilement, conteneur et outils
import { Ecran } from "@/composants/Ecran"; // Cadre commun des écrans
import { LigneParametre } from "@/composants/LigneParametre"; // Ligne de réglage, partagée avec l'étudiant
import { Lien } from "@/composants/Lien"; // Lien « Modifier »
import { SelecteurTheme } from "@/composants/SelecteurTheme"; // Auto, Clair, Sombre directement sur la ligne
import { Statistique } from "@/composants/Statistique"; // Colonne de la carte des chiffres, partagée avec l'étudiant
import { Texte } from "@/composants/Texte"; // Texte au style de la maquette
import { couleursFixes } from "@/theme/couleursFixes"; // Couleur de l'avatar factice
import { polices } from "@/theme/polices"; // Graisse des textes en gras
import { espacements, rayons } from "@/theme/tokens"; // Mesures de la maquette
import { useTheme } from "@/theme/useTheme"; // Mode et couleurs actifs
import { avecOpacite } from "@/utils/couleurs"; // Rouge transparent du bouton Déconnexion
import { formaterTelephone } from "@/utils/formaterTelephone"; // "690112233" devient "6 90 11 22 33"
import { initiales } from "@/utils/initiales"; // « M. Emmanuel K. » donne « EK »
import { useCompte, useDeconnexion } from "../hooks/useCompte"; // Compte lu sur le serveur et déconnexion
import { useDemandes } from "../hooks/useDemandes"; // Demandes reçues
import { useBiens } from "../hooks/useBiens"; // Nombre de biens et de logements occupés

// Profil du bailleur : même modèle que celui de l'étudiant, avec ses informations et le badge « vérifié »
export function EcranProfilBailleur() {
  const { mode, palette } = useTheme(); // Mode actif et palette
  const router = useRouter(); // Objet de navigation
  const { compte } = useCompte(); // Nom, numéros et « vérifié », lus dans la table profils (null pendant le chargement)
  const deconnexion = useDeconnexion(); // mutate pour se déconnecter
  const nom = compte ? compte.nom : " "; // Nom affiché
  const verifie = compte ? compte.verifie : false; // Coche posée par l'équipe CampusLogis dans la base
  const { demandes } = useDemandes(); // Demandes de visite reçues
  const { total, occupes } = useBiens(); // Biens
  const sombre = mode === "sombre"; // Vrai en mode sombre
  const whatsappDifferent = compte ? compte.whatsapp !== compte.telephone : false; // Deux numéros différents ?
  return (
    // Seul le bord haut est protégé : la barre d'onglets gère le bas
    <Ecran bords={["top"]}>
      <ScrollView contentContainerStyle={styles.contenu} showsVerticalScrollIndicator={false}>
        <View style={styles.identite} /* Avatar, nom et badge, centrés */>
          <View style={[styles.avatar, { borderColor: palette.teinte }]}>
            <Texte variante="titre" style={styles.initiales}>
              {initiales(nom)}
            </Texte>
            {verifie ? (
              <View style={[styles.coche, { backgroundColor: palette.primaire, borderColor: palette.fond }]}>
                <Ionicons name="checkmark" size={14} color={palette.surPrimaire} />
              </View>
            ) : null}
          </View>
          <Texte variante="sousTitre">{nom}</Texte>
          <View style={[styles.badge, { backgroundColor: palette.teinte, borderColor: palette.primaire }]}>
            <Ionicons name="business-outline" size={14} color={palette.primaire} />
            <Texte variante="legende" couleur="primaire" style={styles.gras}>
              {verifie ? "Bailleur à Douala • Profil vérifié" : "Bailleur à Douala"}
            </Texte>
          </View>
        </View>

        <View
          style={[styles.carte, styles.chiffres, { backgroundColor: palette.surface, borderColor: palette.bordure }]}
        >
          <Statistique valeur={String(total)} libelle="Biens" />
          <Statistique valeur={`${occupes}/${total}`} libelle="Occupés" />
          <Statistique
            valeur={String(demandes.length)}
            libelle="Demandes"
            onPress={() => router.navigate("/bailleur/visites")}
          />
        </View>

        <View style={styles.section} /* Titre de section et lien « Modifier » */>
          <Texte variante="legende" couleur="texteSecondaire" style={styles.surTitre}>
            PARAMÈTRES DU COMPTE
          </Texte>
          <Lien libelle="Modifier" variante="legende" onPress={() => router.push("/bailleur/profil/informations")} />
        </View>
        <View
          style={[styles.carte, styles.parametres, { backgroundColor: palette.surface, borderColor: palette.bordure }]}
        >
          <LigneParametre
            icone="person-outline"
            libelle="Informations du compte"
            onPress={() => router.push("/bailleur/profil/informations")} // Nom, numéros, e-mail
          />
          <LigneParametre
            icone="call-outline"
            libelle="Numéro d'appel"
            valeur={compte ? formaterTelephone(compte.telephone) : ""} // Celui de l'inscription : bouton « Contacter » des étudiants
            onPress={() => router.push("/bailleur/profil/informations")}
          />
          <LigneParametre
            icone="logo-whatsapp"
            libelle="WhatsApp"
            valeur={compte && whatsappDifferent ? formaterTelephone(compte.whatsapp) : "Même numéro"} // Bouton « WhatsApp » des étudiants
            onPress={() => router.push("/bailleur/profil/informations")}
          />
          <LigneParametre
            icone="globe-outline"
            libelle="Langue"
            onPress={() => router.push("/bailleur/profil/langue")}
          />
          <LigneParametre
            icone={sombre ? "moon-outline" : "sunny-outline"} // L'icône suit le mode
            libelle="Thème"
            valeur={<SelecteurTheme />} // Les trois choix, sans écran à part
            chevron={false}
          />
          <LigneParametre
            icone="notifications-outline"
            libelle="Mes notifications & alertes"
            onPress={() => router.push("/bailleur/profil/notifications")}
          />
          <LigneParametre
            icone="headset-outline"
            libelle="Aide & Assistance"
            separateur={false}
            onPress={() => router.push("/bailleur/profil/aide")}
          />
        </View>

        <View
          style={[styles.carte, styles.garantie, { backgroundColor: palette.surface, borderColor: palette.bordure }]}
        >
          <View style={[styles.cercle, { backgroundColor: palette.teinte }]}>
            <Ionicons name="shield-checkmark-outline" size={20} color={palette.primaire} />
          </View>
          <View style={styles.extensible}>
            <Texte variante="legende" style={styles.gras}>
              {verifie ? "Bailleur certifié CampusLogis" : "Vérification en cours"}
            </Texte>
            <Texte variante="legende" couleur="texteSecondaire">
              {verifie
                ? "Votre profil porte la coche de confiance CampusLogis."
                : "L'équipe CampusLogis vérifie votre identité et vos logements."}
            </Texte>
          </View>
        </View>

        <Pressable
          accessibilityRole="button" // Annoncé comme un bouton
          onPress={() => deconnexion.mutate()} // Session fermée : le layout racine affiche l'écran Bienvenue
          disabled={deconnexion.isPending} // Pas de double toucher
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
    // Pilule « Bailleur à Douala • Profil vérifié »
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
  garantie: {
    // Carte de confiance
    flexDirection: "row", // Icône puis textes
    alignItems: "center", // Centrés verticalement
    gap: espacements.s + espacements.xs, // 12 dp
    padding: espacements.m - 1, // Marge m moins le contour
  }, // Fin de la carte
  cercle: {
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
