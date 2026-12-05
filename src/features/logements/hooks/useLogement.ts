import { useQuery } from "@tanstack/react-query"; // Requête simple : une donnée lue sur le serveur
import { trouverLogement } from "../depot"; // Accès aux données

// Hook des écrans Détail, Demande de visite et Paiement : le logement dont l'identifiant est dans l'adresse
export function useLogement(id: string | undefined) {
  const requete = useQuery({
    queryKey: ["logements", "detail", id], // Clé du cache : les trois écrans partagent le même logement
    queryFn: () => trouverLogement(id ?? ""), // Lecture du logement
    enabled: Boolean(id), // Sans identifiant, aucune requête
  });
  return { logement: requete.data ?? null, chargement: requete.isPending && Boolean(id), erreur: requete.error }; // null si introuvable
}
