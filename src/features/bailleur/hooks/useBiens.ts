import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"; // Requêtes, mutations et cache
import { useSession } from "@/services/session"; // Bailleur connecté
import { changerDisponibilite, listerBiens, modifierBien, publierBien } from "../depot"; // Accès aux données
import type { ValeursBien } from "../schemas"; // Valeurs du formulaire

// Hook des biens du bailleur : la liste lue sur Supabase, les compteurs, et les écritures de « Mes biens »
export function useBiens() {
  const id = useSession((etat) => etat.utilisateur?.id) ?? ""; // Bailleur connecté
  const cache = useQueryClient(); // Le cache de TanStack Query
  const requete = useQuery({
    queryKey: ["biens", id], // Clé du cache : les biens de ce bailleur
    queryFn: () => listerBiens(id),
    enabled: Boolean(id),
  });
  const rafraichir = () => {
    // Après une écriture : on relit les biens du bailleur et les listes des étudiants
    void cache.invalidateQueries({ queryKey: ["biens", id] });
    void cache.invalidateQueries({ queryKey: ["logements"] });
  };
  const publication = useMutation({
    mutationFn: (valeurs: ValeursBien) => publierBien(id, valeurs),
    onSuccess: rafraichir,
  });
  const modification = useMutation({
    mutationFn: ({ bienId, valeurs }: { bienId: string; valeurs: ValeursBien }) => modifierBien(id, bienId, valeurs),
    onSuccess: rafraichir,
  });
  const disponibilite = useMutation({
    mutationFn: ({ bienId, libre }: { bienId: string; libre: boolean }) => changerDisponibilite(bienId, libre),
    onSuccess: rafraichir,
  });
  const biens = requete.data ?? []; // Vide pendant le chargement
  return {
    biens,
    total: biens.length,
    occupes: biens.filter((b) => b.statut === "Occupé").length, // Pour la carte « 3/5 Occupés »
    revenus: biens.filter((b) => b.statut === "Occupé").reduce((somme, b) => somme + b.prix, 0), // Loyers des logements occupés
    chargement: requete.isPending && Boolean(id),
    horsLigne: requete.isPending && requete.fetchStatus === "paused", // Rien en cache et pas de réseau (séance 6)
    erreur: requete.error,
    actualiser: () => void requete.refetch(), // Geste « tirer pour actualiser »
    actualisation: requete.isRefetching,
    publication, // mutate, isPending et error de la publication
    modification, // mutate, isPending et error de la modification
    basculerStatut: (bienId: string, libre: boolean) => disponibilite.mutate({ bienId, libre: !libre }), // « Gérer »
  }; // Ce dont les écrans ont besoin
}
