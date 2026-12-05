// Les types de données de la fonctionnalité « visites »
import type { ImageSourcePropType } from "react-native"; // Type d'une image (photo en ligne : { uri })

export type StatutVisite = "En attente" | "Confirmée" | "Refusée" | "Effectuée"; // Mêmes valeurs que la contrainte check de la table

export type FiltreVisites = "toutes" | "aVenir" | "historique"; // Les trois pastilles en haut de l'écran

export type Visite = {
  // Une visite demandée par l'étudiant, lue dans la table visites
  id: string; // Identifiant unique, utilisé comme clé dans la liste
  logement: string; // Titre du logement, copié par la base au moment de la demande
  date: string; // « Vendredi 15 décembre », déjà mise en forme
  creneau: string; // « 14:00 - 15:30 »
  statut: StatutVisite; // Réponse du bailleur
  passee: boolean; // Vrai si la date de la visite est déjà passée
  mention: string; // Texte à droite du statut : « Réponse sous 24h », « Demain », « Déposer dossier »
  photo: ImageSourcePropType | null; // Première photo du logement, ou null
  couleurPhoto: string; // Couleur affichée sans photo ou pendant le chargement
  telephoneBailleur: string; // Numéro d'inscription du bailleur : bouton « Contacter »
  whatsappBailleur: string; // Numéro WhatsApp choisi par le bailleur : bouton « WhatsApp »
}; // Fin du type Visite
