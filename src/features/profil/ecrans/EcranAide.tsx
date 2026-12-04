import { Ionicons } from "@expo/vector-icons"; // Icônes Ionicons
import { Linking, Pressable, ScrollView, StyleSheet, View } from "react-native"; // Liens externes, zone touchable, défilement, conteneur
import type { NomIcone } from "@/composants/icones"; // Type des noms d'icônes
import { Ecran } from "@/composants/Ecran"; // Cadre commun des écrans
import { Retour } from "@/composants/Retour"; // En-tête avec la flèche de retour
import { Texte } from "@/composants/Texte"; // Texte au style de la maquette
import { polices } from "@/theme/polices"; // Graisse des textes en gras
import { espacements, rayons, tailleTactileMin } from "@/theme/tokens"; // Mesures de la maquette
import { useTheme } from "@/theme/useTheme"; // Couleurs du mode actif
import { QuestionFaq } from "../composants/QuestionFaq"; // Question qui s'ouvre
import { questionsFrequentes, support } from "../constantes"; // Questions et coordonnées du support

// Écran « Aide & Assistance » : trois façons de contacter le support, puis les questions fréquentes
export function EcranAide() {
  const { palette } = useTheme(); // Palette claire ou sombre
  const contacts: { libelle: string; icone: NomIcone; adresse: string }[] = [
    { libelle: "Appeler", icone: "call-outline", adresse: `tel:${support.telephone}` }, // Ouvre le clavier d'appel
    { libelle: "WhatsApp", icone: "logo-whatsapp", adresse: `https://wa.me/${support.whatsapp}` }, // Ouvre WhatsApp
    { libelle: "E-mail", icone: "mail-outline", adresse: `mailto:${support.email}` }, // Ouvre la messagerie
  ]; // Les trois boutons de contact
  return (
    // La barre d'onglets reste visible : on est dans la pile de l'onglet Profil
    <Ecran bords={["top"]}>
      <Retour titre="Aide & Assistance" />
      <ScrollView contentContainerStyle={styles.contenu}>
        <Texte couleur="texteSecondaire">Notre équipe répond 7 j/7, de 8 h à 20 h.</Texte>
        <View style={styles.contacts} /* Trois boutons côte à côte */>
          {contacts.map((contact) => (
            <Pressable
              key={contact.libelle} // Clé unique : le libellé
              accessibilityRole="button" // Annoncé comme un bouton
              onPress={() => void Linking.openURL(contact.adresse)} // Ouvre l'application correspondante
              style={({ pressed }) => [
                styles.contact,
                { backgroundColor: palette.surface, borderColor: palette.bordure },
                pressed ? styles.presse : null,
              ]}
            >
              <Ionicons name={contact.icone} size={22} color={palette.primaire} />
              <Texte variante="legende" style={styles.gras}>
                {contact.libelle}
              </Texte>
            </Pressable>
          ))}
        </View>
        <Texte variante="legende" couleur="texteSecondaire" style={styles.surTitre}>
          QUESTIONS FRÉQUENTES
        </Texte>
        <View style={[styles.carte, { backgroundColor: palette.surface, borderColor: palette.bordure }]}>
          {questionsFrequentes.map((item, position) => (
            <QuestionFaq
              key={item.question} // Clé unique : la question
              question={item.question}
              reponse={item.reponse}
              separateur={position < questionsFrequentes.length - 1} // Trait sauf sous la dernière
            />
          ))}
        </View>
      </ScrollView>
    </Ecran>
  ); // Fin du rendu
}

const styles = StyleSheet.create({
  // Styles créés une seule fois
  contenu: { gap: espacements.m, paddingTop: espacements.m, paddingBottom: espacements.l }, // Pile du contenu
  contacts: { flexDirection: "row", gap: espacements.s }, // Trois boutons côte à côte
  contact: {
    // Un bouton de contact
    flex: 1, // Même largeur pour les trois
    alignItems: "center", // Centré
    justifyContent: "center", // Centré
    gap: espacements.xs, // Icône puis texte
    minHeight: tailleTactileMin + espacements.l, // 72 dp
    borderWidth: 1, // Contour de 1
    borderRadius: rayons.moyen, // Rayon moyen
  }, // Fin du bouton
  presse: { opacity: 0.7 }, // Retour visuel sous le doigt
  gras: { fontFamily: polices["600"] }, // Demi-gras
  surTitre: { fontFamily: polices["600"], letterSpacing: 0.5 }, // « QUESTIONS FRÉQUENTES »
  carte: { borderWidth: 1, borderRadius: rayons.moyen, paddingHorizontal: espacements.m - 1 }, // Cadre des questions
}); // Fin des styles
