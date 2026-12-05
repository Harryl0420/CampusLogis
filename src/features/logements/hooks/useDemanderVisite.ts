import { useMutation, useQueryClient } from "@tanstack/react-query"; // Mutation et cache
import { demanderVisite, type NouvelleVisite } from "../depot"; // Accès aux données

// Hook du Paiement : crée la visite sur le serveur, puis fait relire les listes qui en dépendent
export function useDemanderVisite() {
  const cache = useQueryClient(); // Le cache de TanStack Query
  return useMutation({
    mutationFn: (visite: NouvelleVisite) => demanderVisite(visite), // L'action à exécuter
    onSuccess: () => {
      // Visite enregistrée : l'onglet Visites et le compteur du Profil seront relus
      void cache.invalidateQueries({ queryKey: ["visites"] });
      void cache.invalidateQueries({ queryKey: ["nombreVisites"] });
    },
  }); // Donne mutate, isPending (envoi en cours) et error
}
