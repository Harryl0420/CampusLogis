import { creerReglage } from "@/utils/reglage"; // Valeur partagée entre plusieurs écrans

export type CompteBailleur = {
  // Les coordonnées du bailleur, vues par les étudiants
  nom: string; // Nom affiché : « M. Emmanuel K. »
  telephone: string; // Numéro saisi à l'inscription : appelé par « Contacter le bailleur »
  whatsapp: string; // Numéro WhatsApp : le même que le téléphone, ou un autre choisi dans le Profil
  email: string; // Adresse e-mail, facultative
}; // Fin du type CompteBailleur

// Compte du bailleur partagé entre l'espace bailleur et l'espace étudiant
// Il simule le serveur jusqu'à la séance 5 : l'inscription d'un bailleur le remplit, son Profil le modifie
export const compteBailleur = creerReglage<CompteBailleur>({
  nom: "M. Emmanuel K.", // Le bailleur de la maquette
  telephone: "690112233", // Numéro de départ, remplacé par celui de l'inscription
  whatsapp: "690112233", // Même numéro au départ
  email: "",
});

// Hook : les coordonnées actuelles du bailleur, mises à jour sur tous les écrans
export function useCompteBailleur(): CompteBailleur {
  return compteBailleur.useValeur(); // Se redessine dès que le bailleur change un numéro
}
