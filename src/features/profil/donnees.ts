// Données fictives de la séance 4 : à la séance 5, l'utilisateur sera celui qui s'est connecté
export const utilisateur = {
  // L'étudiante de la maquette
  nom: "Aïcha Diallo", // Nom complet
  initiales: "AD", // Affichées dans l'avatar tant qu'il n'y a pas de photo
  statut: "Étudiante à Douala", // Première partie du badge sous le nom
  verifie: true, // « Profil vérifié » et coche sur l'avatar
  telephone: "6 77 12 34 56", // Numéro, déjà mis en forme
  statistiques: { visites: 4, favoris: 12, dossier: 100 }, // Carte des trois chiffres ; dossier en pourcentage
} as const; // Valeurs figées
