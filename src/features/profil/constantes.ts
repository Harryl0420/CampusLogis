import type { NomIcone } from "@/composants/icones"; // Type des noms d'icônes
import type { ChoixTheme } from "@/theme/reglageTheme"; // Les trois choix de thème
import type { Langue, Notifications } from "./types"; // Types de la fonctionnalité

// Textes fixes du Profil : ce ne sont pas des données du serveur
export const langues: { valeur: Langue; libelle: string; detail: string; icone: NomIcone }[] = [
  { valeur: "fr", libelle: "Français", detail: "Langue de l'application", icone: "language-outline" },
  { valeur: "en", libelle: "English", detail: "Traduction complète à la séance 8", icone: "globe-outline" },
]; // Les langues proposées

export const themes: { valeur: ChoixTheme; libelle: string; detail: string; icone: NomIcone }[] = [
  {
    valeur: "automatique",
    libelle: "Automatique",
    detail: "Suit le réglage du téléphone",
    icone: "phone-portrait-outline",
  },
  { valeur: "clair", libelle: "Clair", detail: "Fond blanc, texte foncé", icone: "sunny-outline" },
  { valeur: "sombre", libelle: "Sombre", detail: "Fond foncé, plus doux la nuit", icone: "moon-outline" },
]; // Les trois choix de l'écran Thème

export const libellesNotifications: { cle: keyof Notifications; libelle: string; detail: string; icone: NomIcone }[] = [
  {
    cle: "nouveautes",
    libelle: "Alerte Nouveautés Campus",
    detail: "Un studio se libère près de votre fac",
    icone: "notifications-outline",
  },
  {
    cle: "reponses",
    libelle: "Réponses des bailleurs",
    detail: "Confirmation ou refus d'une visite",
    icone: "chatbubble-outline",
  },
  { cle: "rappels", libelle: "Rappels de visite", detail: "La veille du rendez-vous", icone: "calendar-outline" },
  {
    cle: "offres",
    libelle: "Offres et actualités",
    detail: "Nouveaux services CampusLogis",
    icone: "megaphone-outline",
  },
]; // Les interrupteurs de l'écran Notifications

export const support = {
  // Coordonnées fictives du service client
  telephone: "+237690000000", // Numéro appelé par « Appeler »
  whatsapp: "237690000000", // Numéro WhatsApp, sans le +
  email: "support@campuslogis.cm", // Adresse du support
}; // Fin du support

export const questionsFrequentes: { question: string; reponse: string }[] = [
  {
    question: "Comment réserver une visite ?",
    reponse:
      "Ouvrez un logement, touchez « Réserver une visite », choisissez la date et le créneau, puis réglez la caution par Mobile Money.",
  },
  {
    question: "La caution est-elle remboursée ?",
    reponse: "Oui : si le bailleur annule la visite, la caution vous est rendue sous 48 h sur le même numéro.",
  },
  {
    question: "Que veut dire « Logement vérifié » ?",
    reponse: "L'équipe campus a visité le logement et validé le bail. La coche rose l'indique à côté de la note.",
  },
  {
    question: "Comment déposer mon dossier ?",
    reponse: "Après une visite effectuée, touchez « Déposer dossier » dans l'onglet Visites.",
  },
]; // Les questions de l'écran Aide
