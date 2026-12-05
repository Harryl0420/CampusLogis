// Les types de données de la fonctionnalité « bailleur »
export type TypeBien = "Studio" | "Chambre" | "Colocation"; // Mêmes valeurs que la contrainte check de la table logements

export type EquipementsBien = {
  // Les cinq équipements prédéfinis : le bailleur coche ceux de son logement
  wifi: boolean; // Wi-Fi Haut Débit
  compteur: boolean; // Compteur individuel
  securite: boolean; // Sécurité 24/7 : résidence gardée
  meuble: boolean; // Meublé
  forage: boolean; // Forage continu
}; // Fin du type EquipementsBien

export type StatutLogement = "Occupé" | "Libre"; // Pastille à droite du prix (colonne libre de la table)

export type LogementBailleur = {
  // Un logement publié par le bailleur, lu dans la table logements
  id: string; // Identifiant unique
  nom: string; // Titre vu par les étudiants : « Studio Moderne, Cité-Cicam »
  type: TypeBien; // Studio, Chambre ou Colocation
  description: string; // « À 500 m de l'ESSEC » : la ligne que voient les étudiants
  prix: number; // Loyer mensuel en francs CFA
  statut: StatutLogement; // Occupé ou libre
  equipements: EquipementsBien; // Équipements & atouts cochés par le bailleur
  photos: string[]; // Adresses des photos dans Supabase Storage
  couleurPhoto: string; // Couleur affichée sans photo ou pendant le chargement
}; // Fin du type LogementBailleur

export type StatutDemande = "En attente" | "Confirmée" | "Refusée" | "Effectuée"; // Mêmes valeurs que la table visites

export type Demande = {
  // Une demande de visite reçue, lue dans la table visites
  id: string; // Identifiant unique
  etudiant: string; // Nom de l'étudiant, copié par la base
  telephone: string; // Numéro de l'étudiant, copié par la base
  logement: string; // Titre du logement demandé
  date: string; // « Vendredi 15 décembre », déjà mise en forme
  creneau: string; // « 14:00 - 15:30 »
  nouvelle: boolean; // Reçue il y a moins de 24 h : compte dans le « +2 »
  statut: StatutDemande; // Réponse du bailleur
}; // Fin du type Demande

export type CompteBailleur = {
  // Le bailleur connecté, lu dans la table profils
  nom: string; // Nom affiché aux étudiants
  telephone: string; // Numéro d'inscription : appelé par « Contacter » ; il ne se modifie pas
  whatsapp: string; // Numéro WhatsApp : le même ou un autre
  email: string; // Adresse e-mail facultative
  verifie: boolean; // Profil vérifié par l'équipe CampusLogis
}; // Fin du type CompteBailleur

export type ModificationsCompte = Pick<CompteBailleur, "nom" | "whatsapp" | "email">; // Les colonnes que le serveur laisse modifier
