// Les types de données de la fonctionnalité « bailleur »
import type { ImageSourcePropType } from "react-native"; // Type d'une image
import type { EquipementsAnnonce, TypeAnnonce } from "@/hooks/useAnnonces"; // Types partagés avec l'espace étudiant

export type StatutLogement = "Occupé" | "Libre"; // Pastille à droite du prix

export type LogementBailleur = {
  // Un logement publié par le bailleur
  id: string; // Identifiant unique
  nom: string; // « Studio Cité-Cicam #1 »
  type: TypeAnnonce; // Badge sur la photo : Studio, Chambre ou Colocation
  description: string; // « À 500 m de l'ESSEC » : la ligne que voient les étudiants
  prix: number; // Loyer mensuel en francs CFA
  statut: StatutLogement; // Occupé ou libre
  equipements: EquipementsAnnonce; // Équipements & atouts cochés par le bailleur
  enLigne: boolean; // Publié pendant la session : envoyé à l'espace étudiant
  photo?: ImageSourcePropType; // Photo du logement (la caméra arrive à la séance 7)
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
  // Chiffres du bailleur connecté (son nom et ses numéros sont dans le compte partagé)
  delaiReponse: string; // « < 1h »
  satisfaction: number; // Pourcentage de locataires satisfaits
  revenusMois: number; // Revenus du mois en francs CFA
}; // Fin du type ProfilBailleur

export type CompteBailleur = {
  // Le bailleur connecté, lu dans la table profils
  nom: string; // Nom affiché aux étudiants
  telephone: string; // Numéro d'inscription : appelé par « Contacter » ; il ne se modifie pas
  whatsapp: string; // Numéro WhatsApp : le même ou un autre
  email: string; // Adresse e-mail facultative
  verifie: boolean; // Profil vérifié par l'équipe CampusLogis
}; // Fin du type CompteBailleur

export type ModificationsCompte = Pick<CompteBailleur, "nom" | "whatsapp" | "email">; // Les colonnes que le serveur laisse modifier
