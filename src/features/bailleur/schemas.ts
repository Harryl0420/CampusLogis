import { z } from "zod"; // Bibliothèque de validation
import { nettoyerTelephone } from "@/utils/validation"; // Règle partagée du numéro de téléphone

// Schéma du formulaire « Ajouter un nouveau logement » (et de sa modification)
export const schemaBien = z.object({
  titre: z.string().trim().min(5, "Donnez un titre, par exemple « Studio Moderne, Cité-Cicam »"), // Titre vu par les étudiants
  description: z.string().trim().min(5, "Décrivez l'emplacement, par exemple « À 500 m de l'ESSEC »"), // Ligne sous le titre
  prix: z
    .string() // Le prix est tapé au clavier : c'est un texte
    .trim()
    .min(1, "Indiquez le loyer par mois")
    .regex(/^\d+$/, "Le loyer ne doit contenir que des chiffres")
    .refine((valeur) => Number(valeur) >= 5000, "Le loyer minimum est de 5 000 FCFA"), // Règle métier
  type: z.enum(["Studio", "Chambre", "Colocation"]), // Badge et filtre « Type » côté étudiant
  equipements: z.object({
    wifi: z.boolean(), // Wi-Fi Haut Débit
    compteur: z.boolean(), // Compteur individuel
    securite: z.boolean(), // Sécurité 24/7 (gardien)
    meuble: z.boolean(), // Meublé
    forage: z.boolean(), // Forage continu
  }), // Les cinq équipements prédéfinis
  photos: z
    .array(z.string()) // Adresses des photos : locales (pas encore envoyées) ou déjà en ligne
    .min(1, "Ajoutez au moins une photo du logement") // Les étudiants doivent voir le logement
    .max(6, "6 photos au maximum"), // Même limite que le sélecteur
}); // Fin du schéma

export type ValeursBien = z.infer<typeof schemaBien>; // Type déduit du schéma

// Schéma de « Informations du compte » du bailleur : le numéro d'appel, et un numéro WhatsApp identique ou différent
export const schemaCompteBailleur = z
  .object({
    nom: z.string().trim().min(2, "Entrez votre nom complet"), // Nom affiché aux étudiants
    memeNumero: z.boolean(), // Vrai : WhatsApp utilise le même numéro
    whatsapp: z.string().trim(), // Numéro WhatsApp, vérifié ci-dessous seulement s'il est différent
    email: z
      .string()
      .trim()
      .refine(
        (valeur) => valeur === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valeur),
        "Écrivez une adresse e-mail complète, par exemple bailleur@exemple.cm",
      ), // Facultative
  })
  .refine((valeurs) => valeurs.memeNumero || /^6\d{8}$/.test(nettoyerTelephone(valeurs.whatsapp)), {
    message: "Le numéro WhatsApp doit contenir 9 chiffres et commencer par 6",
    path: ["whatsapp"], // Le message s'affiche sous le champ WhatsApp
  }); // Fin du schéma

export type ValeursCompteBailleur = z.infer<typeof schemaCompteBailleur>; // Type déduit du schéma
