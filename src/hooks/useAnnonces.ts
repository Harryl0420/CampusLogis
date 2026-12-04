import { creerReglage } from "@/utils/reglage"; // Valeur partagée entre plusieurs écrans

export type TypeAnnonce = "Studio" | "Chambre" | "Colocation"; // Les types proposés au bailleur

export type EquipementsAnnonce = {
  // Les équipements prédéfinis : le bailleur coche ceux de son logement
  wifi: boolean; // Wi-Fi Haut Débit
  compteur: boolean; // Compteur individuel
  securite: boolean; // Sécurité 24/7 : résidence gardée
  meuble: boolean; // Meublé
  forage: boolean; // Forage continu
}; // Fin du type EquipementsAnnonce

export type Annonce = {
  // Un logement publié par le bailleur, tel que les étudiants le reçoivent
  id: string; // Identifiant unique
  titre: string; // « Studio Moderne, Cité-Cicam » : le titre de la carte côté étudiant
  description: string; // « À 500 m de l'ESSEC » : la ligne sous le titre côté étudiant
  prix: number; // Loyer mensuel en francs CFA
  type: TypeAnnonce; // Studio, Chambre ou Colocation
  equipements: EquipementsAnnonce; // Équipements & atouts
  libre: boolean; // Seuls les logements libres sont proposés aux étudiants
}; // Fin du type Annonce

// Annonces publiées pendant la session : elles simulent le serveur jusqu'à la séance 5
// L'espace bailleur les publie, l'espace étudiant les lit ; aucune fonctionnalité n'importe l'autre
const annonces = creerReglage<readonly Annonce[]>([]);

// Publie une annonce, ou remplace celle qui a le même identifiant (après « Modifier » ou « Gérer »)
export function publierAnnonce(annonce: Annonce) {
  const liste = annonces.lire(); // Annonces actuelles
  const existe = liste.some((a) => a.id === annonce.id); // Déjà publiée ?
  annonces.changer(existe ? liste.map((a) => (a.id === annonce.id ? annonce : a)) : [...liste, annonce]); // Ajout ou remplacement
}

// Lecture sans abonnement : pour les dépôts
export function lireAnnonces(): readonly Annonce[] {
  return annonces.lire();
}

// Hook : les annonces publiées ; un écran qui l'appelle se redessine à chaque publication
export function useAnnonces(): readonly Annonce[] {
  return annonces.useValeur();
}
