// Les types de données de la fonctionnalité « visites »
import type { ImageSourcePropType } from "react-native"; // Type d'une image

export type StatutVisite = "En attente" | "Confirmée" | "Effectuée"; // Les étapes d'une demande de visite

export type FiltreVisites = "toutes" | "aVenir" | "historique"; // Les trois pastilles en haut de l'écran

export type Visite = {
  // Une visite de logement demandée par l'étudiant
  id: string; // Identifiant unique, utilisé comme clé dans la liste
  logement: string; // Nom du logement visité (la fonctionnalité ne dépend pas de « logements »)
  date: string; // « Vendredi 15 Mars », déjà mise en forme
  creneau: string; // « 14:00 - 15:30 »
  statut: StatutVisite; // Où en est la visite
  telephoneBailleur: string; // Numéro appelé par « Contacter le bailleur »
  mention: string; // Texte à droite du statut : « Réponse sous 24h », « Demain », « Déposer dossier »
  photo: ImageSourcePropType; // Photo du logement
  couleurPhoto: string; // Couleur affichée pendant le chargement de la photo
}; // Fin du type Visite
