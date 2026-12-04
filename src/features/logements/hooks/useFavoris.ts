import { useState } from "react"; // État local
import { listerFavoris, listerLogements } from "../depot"; // Accès aux données

// Hook de l'onglet Favoris : les logements aimés, et la fonction qui en retire un
export function useFavoris() {
  const [identifiants, setIdentifiants] = useState<readonly string[]>(listerFavoris); // Identifiants aimés, fournis par le dépôt
  const favoris = listerLogements().filter((logement) => identifiants.includes(logement.id)); // Seulement les logements aimés
  const retirer = (id: string) => setIdentifiants((liste) => liste.filter((x) => x !== id)); // Le cœur retire le logement de la liste
  return { favoris, retirer }; // Ce dont l'écran a besoin
}
