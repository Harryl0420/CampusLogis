// Les types de données de la fonctionnalité « bailleur »
import type { ImageSourcePropType } from "react-native"; // Type d'une image

export type StatutLogement = "Occupé" | "Disponible"; // Pastille à droite du prix

export type LogementBailleur = {
  // Un logement publié par le bailleur
  id: string; // Identifiant unique
  nom: string; // « Studio Cité-Cicam #1 »
  type: string; // Badge sur la photo : « Studio », « Chambre »...
  repere: string; // « À 5 min du Campus B ESSEC »
  prix: number; // Loyer mensuel en francs CFA
  statut: StatutLogement; // Occupé ou disponible
  photo: ImageSourcePropType; // Photo du logement
  couleurPhoto: string; // Couleur affichée pendant le chargement
}; // Fin du type LogementBailleur

export type StatutDemande = "En attente" | "Acceptée" | "Refusée"; // Réponse du bailleur

export type Demande = {
  // Une demande de visite envoyée par un étudiant
  id: string; // Identifiant unique
  etudiant: string; // Nom de l'étudiant
  telephone: string; // Numéro de l'étudiant
  logement: string; // Logement demandé
  date: string; // « Vendredi 15 Mars »
  creneau: string; // « 14:00 - 15:30 »
  echeance: string; // Heure limite pour répondre : « 18h »
  nouvelle: boolean; // Arrivée aujourd'hui : compte dans le « +2 »
  statut: StatutDemande; // Réponse du bailleur
}; // Fin du type Demande

export type ProfilBailleur = {
  // Le bailleur connecté
  nom: string; // « M. Emmanuel K. »
  initiales: string; // « EK »
  telephone: string; // Numéro affiché sur le profil
  email: string; // Adresse e-mail
  verifie: boolean; // Seul un bailleur peut être vérifié par CampusLogis
  delaiReponse: string; // « < 1h »
  satisfaction: number; // Pourcentage de locataires satisfaits
  revenusMois: number; // Revenus du mois en francs CFA
}; // Fin du type ProfilBailleur
