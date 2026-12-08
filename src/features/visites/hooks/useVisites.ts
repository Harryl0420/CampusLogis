import { useQuery } from "@tanstack/react-query"; // Requête simple : une liste lue sur le serveur
import { useState } from "react"; // État local
import { useSession } from "@/services/session"; // Utilisateur connecté
import { listerVisites } from "../depot"; // Accès aux données
import type { FiltreVisites } from "../types"; // Type du filtre

// Hook de l'onglet Visites : les visites lues sur Supabase, le filtre choisi et les compteurs
export function useVisites() {
  const id = useSession((etat) => etat.utilisateur?.id); // Étudiant connecté
  const [filtre, setFiltre] = useState<FiltreVisites>("toutes"); // « Toutes » au départ, comme la maquette
  const requete = useQuery({
    queryKey: ["visites", id], // Clé du cache : les visites de cet étudiant
    queryFn: () => listerVisites(id ?? ""), // Lecture sur le serveur
    enabled: Boolean(id), // Pas de requête sans utilisateur connecté
  });
  const visites = requete.data ?? []; // Liste vide pendant le chargement
  const aVenir = visites.filter((v) => (v.statut === "En attente" || v.statut === "Confirmée") && !v.passee); // Visites encore devant soi
  const historique = visites.filter((v) => v.statut === "Effectuée" || v.statut === "Refusée" || v.passee); // Terminées, refusées, ou dont la date est passée
  const resultats = filtre === "aVenir" ? aVenir : filtre === "historique" ? historique : visites; // Liste affichée
  return {
    filtre,
    setFiltre,
    resultats,
    total: visites.length,
    prevues: aVenir.length,
    chargement: requete.isPending && Boolean(id), // Premier chargement
    horsLigne: requete.isPending && requete.fetchStatus === "paused", // Rien en cache et pas de réseau (séance 6)
    erreur: requete.error, // Erreur du dernier chargement
    actualiser: () => void requete.refetch(), // Geste « tirer pour actualiser »
    actualisation: requete.isRefetching, // Roue de l'actualisation
  }; // Ce dont l'écran a besoin
}
