import { useSyncExternalStore } from "react"; // Hook de React qui relit une valeur gardée hors des composants

// Crée une valeur partagée entre plusieurs écrans (favoris, thème, langue...) : quand elle change, tous les écrans qui l'utilisent se redessinent
// Elle vit tant que l'application est ouverte ; l'enregistrement sur le téléphone arrive à la séance 5
export function creerReglage<T>(valeurInitiale: T) {
  let valeur = valeurInitiale; // Valeur actuelle
  const abonnes = new Set<() => void>(); // Composants à prévenir à chaque changement
  const lire = () => valeur; // Valeur actuelle, sans s'abonner
  const changer = (nouvelle: T) => {
    // Remplace la valeur et prévient tous les composants abonnés
    valeur = nouvelle;
    abonnes.forEach((prevenir) => prevenir());
  };
  const sAbonner = (prevenir: () => void) => {
    // React s'abonne quand le composant s'affiche, et se désabonne quand il disparaît
    abonnes.add(prevenir);
    return () => {
      abonnes.delete(prevenir);
    };
  };
  const useValeur = () => useSyncExternalStore(sAbonner, lire); // Hook : le composant se redessine quand la valeur change
  return { lire, changer, useValeur }; // Les trois outils du réglage
}
