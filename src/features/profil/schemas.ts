import { z } from "zod"; // Bibliothèque de validation
import { champTelephone } from "@/utils/validation"; // Règle partagée du numéro de téléphone

// Schéma de l'écran « Informations du compte »
export const schemaInformations = z.object({
  nom: z.string().trim().min(2, "Entrez votre nom complet"), // Au moins deux caractères
  telephone: champTelephone, // 9 chiffres commençant par 6
  email: z
    .string()
    .trim()
    .refine(
      (valeur) => valeur === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valeur), // Vide, ou une adresse valide
      "Écrivez une adresse e-mail complète, par exemple aicha@exemple.cm",
    ),
  etablissement: z.string().trim().min(2, "Indiquez votre université ou votre école"), // Au moins deux caractères
}); // Fin du schéma

export type ValeursInformations = z.infer<typeof schemaInformations>; // Type déduit du schéma
