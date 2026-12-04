import { creerReglage } from "@/utils/reglage"; // Valeur partagée entre plusieurs écrans
import { lireUtilisateur } from "./depot"; // Accès aux données
import type { Langue, Notifications } from "./types"; // Types de la fonctionnalité

// Les réglages du Profil, partagés entre l'écran Profil et ses sous-écrans : un changement se voit partout
export const reglageUtilisateur = creerReglage(lireUtilisateur()); // Informations du compte, modifiables
export const reglageLangue = creerReglage<Langue>("fr"); // Langue choisie
export const reglageNotifications = creerReglage<Notifications>({
  nouveautes: false, // L'alerte Nouveautés Campus se met en marche depuis le Profil
  reponses: true,
  rappels: true,
  offres: false,
}); // Interrupteurs de départ
