import { creerReglage } from "@/utils/reglage"; // Valeur partagée entre plusieurs écrans
import type { Langue, Notifications } from "./types"; // Types de la fonctionnalité

// Les réglages du Profil gardés sur le téléphone, partagés entre l'écran Profil et ses sous-écrans
export const reglageLangue = creerReglage<Langue>("fr"); // Langue choisie
export const reglageNotifications = creerReglage<Notifications>({
  nouveautes: false, // L'alerte Nouveautés Campus se met en marche depuis le Profil
  reponses: true,
  rappels: true,
  offres: false,
  demandes: true,
}); // Interrupteurs de départ
