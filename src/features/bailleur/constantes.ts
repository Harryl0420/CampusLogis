import type { NomIcone } from "@/composants/icones"; // Type des noms d'icônes
import type { EquipementsAnnonce, TypeAnnonce } from "@/hooks/useAnnonces"; // Types partagés

// Textes fixes du formulaire d'un logement
export const typesBien: readonly TypeAnnonce[] = ["Studio", "Chambre", "Colocation"]; // Pastilles du type

export const equipementsProposes: {
  cle: keyof EquipementsAnnonce;
  libelle: string;
  detail: string;
  icone: NomIcone;
}[] = [
  { cle: "wifi", libelle: "Wi-Fi Haut Débit", detail: "Connexion internet incluse", icone: "wifi" },
  {
    cle: "compteur",
    libelle: "Compteur individuel",
    detail: "Électricité payée selon sa consommation",
    icone: "speedometer-outline",
  },
  { cle: "securite", libelle: "Sécurité 24/7", detail: "Résidence protégée par un gardien", icone: "shield-outline" },
  { cle: "meuble", libelle: "Meublé", detail: "Lit, table et rangements fournis", icone: "bed-outline" },
  { cle: "forage", libelle: "Forage continu", detail: "Eau disponible en permanence", icone: "water-outline" },
]; // Les cinq équipements prédéfinis, dans l'ordre du Détail étudiant
