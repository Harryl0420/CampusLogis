// Les types de données de la fonctionnalité « profil »
export type Utilisateur = {
  // L'étudiant connecté
  nom: string; // Nom complet
  initiales: string; // Affichées dans l'avatar tant qu'il n'y a pas de photo
  statut: string; // Texte du badge sous le nom : « Étudiante à Douala »
  telephone: string; // Numéro, tel qu'il a été saisi
  email: string; // Adresse e-mail, facultative (chaîne vide si absente)
  etablissement: string; // Université ou école
  statistiques: { visites: number; favoris: number; dossier: number }; // Carte des trois chiffres ; dossier en pourcentage
}; // Fin du type Utilisateur

export type Langue = "fr" | "en"; // Les langues proposées

export type Notifications = {
  // Les interrupteurs de l'écran « Mes notifications & alertes »
  nouveautes: boolean; // Alerte Nouveautés Campus : un studio se libère près de la fac
  reponses: boolean; // Réponses des bailleurs
  rappels: boolean; // Rappel la veille d'une visite
  offres: boolean; // Offres et actualités CampusLogis
}; // Fin du type Notifications
