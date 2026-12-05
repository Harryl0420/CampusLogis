// Les types de données de la fonctionnalité « profil »
export type Profil = {
  // L'utilisateur connecté, lu dans la table profils
  nom: string; // Nom complet
  telephone: string; // Numéro d'inscription, sans espaces : il sert à la connexion et ne se modifie pas
  email: string; // Adresse e-mail facultative (chaîne vide si absente)
  etablissement: string; // Université ou école (chaîne vide si absente)
  creeLe: string; // Date de création du compte, au format ISO
}; // Fin du type Profil

export type ModificationsProfil = Pick<Profil, "nom" | "email" | "etablissement">; // Les seules colonnes que le serveur laisse modifier

export type Langue = "fr" | "en"; // Les langues proposées

export type Notifications = {
  // Les interrupteurs de l'écran « Mes notifications & alertes »
  nouveautes: boolean; // Alerte Nouveautés Campus : un studio se libère près de la fac
  reponses: boolean; // Réponses des bailleurs
  rappels: boolean; // Rappel la veille d'une visite
  offres: boolean; // Offres et actualités CampusLogis
  demandes: boolean; // Nouvelles demandes de visite, pour le bailleur
}; // Fin du type Notifications
