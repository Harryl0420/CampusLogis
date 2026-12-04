import { useColorScheme } from "react-native"; // Hook de React Native qui lit le thème choisi dans les réglages du téléphone
import { reglageTheme, type ChoixTheme } from "./reglageTheme"; // Thème choisi dans le Profil
import { couleurs } from "./tokens"; // Les vingt couleurs de la maquette

export type Mode = keyof typeof couleurs; // "clair" | "sombre", les deux groupes de variables de Figma
export type Palette = (typeof couleurs)[Mode]; // Les dix couleurs d'un groupe

// Hook personnalisé : il renvoie le choix de l'utilisateur, le mode actif et la palette correspondante
export function useTheme(): { choix: ChoixTheme; mode: Mode; palette: Palette } {
  // Le nom commence par « use » : c'est un hook
  const schema = useColorScheme(); // "dark" si le téléphone est en mode sombre
  const choix = reglageTheme.useValeur(); // « automatique », « clair » ou « sombre », choisi dans le Profil
  const modeTelephone: Mode = schema === "dark" ? "sombre" : "clair"; // Le mode du téléphone, clair par défaut
  const mode: Mode = choix === "automatique" ? modeTelephone : choix; // Le choix de l'utilisateur l'emporte sur le téléphone
  return { choix, mode, palette: couleurs[mode] }; // Chaque composant obtient ses couleurs par palette.fond, palette.texte...
}
