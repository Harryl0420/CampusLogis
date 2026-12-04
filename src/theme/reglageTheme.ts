import { creerReglage } from "@/utils/reglage"; // Valeur partagée entre plusieurs écrans

export type ChoixTheme = "automatique" | "clair" | "sombre"; // Les trois choix de l'écran « Thème »

// Thème choisi dans le Profil : « automatique » suit le réglage du téléphone, comme au début du cours
export const reglageTheme = creerReglage<ChoixTheme>("automatique");
