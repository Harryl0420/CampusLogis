import type { Utilisateur } from "./types"; // Type de la fonctionnalité

// Données fictives : seul le fichier depot.ts les lit ; à la séance 5, l'utilisateur sera celui qui s'est connecté
export const utilisateur: Utilisateur = {
  // L'étudiante de la maquette ; seul un bailleur peut avoir un profil vérifié
  nom: "Aïcha Diallo",
  initiales: "AD",
  statut: "Étudiante à Douala",
  telephone: "6 77 12 34 56",
  email: "aicha.diallo@exemple.cm",
  etablissement: "Université de Douala",
  statistiques: { visites: 3, favoris: 3, dossier: 100 },
}; // Fin de l'utilisateur
