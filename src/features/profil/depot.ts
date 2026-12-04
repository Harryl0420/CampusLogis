import { utilisateur } from "./donnees"; // Données fictives de la séance 4
import type { Utilisateur } from "./types"; // Type de la fonctionnalité

// Le dépôt du profil : seul fichier qui sait d'où vient l'utilisateur ; à la séance 5, ce sera celui qui s'est connecté
export function lireUtilisateur(): Utilisateur {
  // L'utilisateur affiché sur l'écran 8. Profil
  return utilisateur; // Pour l'instant, l'utilisateur fictif
}
