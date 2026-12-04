import { useState } from "react"; // État local
import { listerVisites } from "../depot"; // Accès aux données
import type { FiltreVisites } from "../types"; // Type du filtre

// Hook de l'onglet Visites : la liste du dépôt, le filtre choisi et les compteurs
export function useVisites() {
  const visites = listerVisites(); // Toutes les visites, fournies par le dépôt
  const [filtre, setFiltre] = useState<FiltreVisites>("toutes"); // « Toutes » au départ, comme la maquette
  const aVenir = visites.filter((v) => v.statut !== "Effectuée"); // En attente ou confirmées
  const historique = visites.filter((v) => v.statut === "Effectuée"); // Déjà passées
  const resultats = filtre === "aVenir" ? aVenir : filtre === "historique" ? historique : visites; // Liste affichée
  return { filtre, setFiltre, resultats, total: visites.length, prevues: aVenir.length }; // Ce dont l'écran a besoin
}
