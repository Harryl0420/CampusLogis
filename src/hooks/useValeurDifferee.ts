import { useEffect, useState } from "react"; // Effet de bord et état local

// Hook personnalisé : renvoie la valeur seulement quand elle n'a pas changé depuis « delai » millisecondes
export function useValeurDifferee<T>(valeur: T, delai: number): T {
  // Générique : marche pour un texte, un nombre ou tout autre type
  const [differee, setDifferee] = useState(valeur); // Dernière valeur restée stable, au départ la valeur reçue
  useEffect(() => {
    // S'exécute à chaque nouvelle valeur
    const minuteur = setTimeout(() => setDifferee(valeur), delai); // La valeur ne sera retenue qu'après le délai
    return () => clearTimeout(minuteur); // Nouvelle lettre avant la fin du délai : l'ancien minuteur est annulé
  }, [valeur, delai]); // Relancé quand la valeur ou le délai change
  return differee; // Valeur stable, envoyée au serveur
}
