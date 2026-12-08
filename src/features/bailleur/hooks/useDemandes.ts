import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"; // Requêtes, mutations et cache
import { useSession } from "@/services/session"; // Bailleur connecté
import { listerDemandes, repondreDemande } from "../depot"; // Accès aux données
import type { StatutDemande } from "../types"; // Type du statut

// Hook des demandes de visite : la liste lue sur Supabase, les compteurs et la réponse du bailleur
export function useDemandes() {
  const id = useSession((etat) => etat.utilisateur?.id) ?? ""; // Bailleur connecté
  const cache = useQueryClient(); // Le cache de TanStack Query
  const requete = useQuery({
    queryKey: ["demandes", id], // Clé du cache : les demandes reçues par ce bailleur
    queryFn: () => listerDemandes(id),
    enabled: Boolean(id),
  });
  const reponse = useMutation({
    mutationFn: ({ demandeId, statut }: { demandeId: string; statut: StatutDemande }) =>
      repondreDemande(demandeId, statut),
    onSuccess: () => void cache.invalidateQueries({ queryKey: ["demandes", id] }), // La liste et les compteurs se mettent à jour
  });
  const demandes = requete.data ?? []; // Vide pendant le chargement
  const enAttente = demandes.filter((d) => d.statut === "En attente"); // Demandes à valider
  return {
    demandes,
    enAttente,
    nouvelles: enAttente.filter((d) => d.nouvelle).length, // Le « +2 » du tableau de bord
    chargement: requete.isPending && Boolean(id),
    horsLigne: requete.isPending && requete.fetchStatus === "paused", // Rien en cache et pas de réseau (séance 6)
    erreur: requete.error,
    actualiser: () => void requete.refetch(), // Geste « tirer pour actualiser »
    actualisation: requete.isRefetching,
    repondre: (demandeId: string, statut: StatutDemande) => reponse.mutate({ demandeId, statut }), // Confirmer, refuser, effectuée
    erreurReponse: reponse.error, // Échec d'une réponse
  }; // Ce dont les écrans ont besoin
}
