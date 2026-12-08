import { useQuery } from "@tanstack/react-query"; // Requête simple : une donnée lue sur le serveur
import { trouverLogement } from "../depot"; // Accès aux données

// Hook des écrans Détail, Demande de visite et Paiement : le logement dont l'identifiant est dans l'adresse
export function useLogement(id: string | undefined) {
  const requete = useQuery({
    queryKey: ["logements", "detail", id], // Clé du cache : les trois écrans partagent le même logement
    queryFn: () => trouverLogement(id ?? ""), // Lecture du logement
    enabled: Boolean(id), // Sans identifiant, aucune requête
  });
  return {
    logement: requete.data ?? null, // null si introuvable
    chargement: requete.isPending && Boolean(id), // Premier chargement en cours
    horsLigne: requete.isPending && requete.fetchStatus === "paused", // Logement jamais chargé et pas de réseau (séance 6)
    erreur: requete.error, // Erreur du chargement, ou null
  }; // Ce dont les écrans ont besoin
}
