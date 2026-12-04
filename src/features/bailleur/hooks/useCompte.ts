import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"; // Requêtes, mutations et cache
import { deconnecter, useSession } from "@/services/session"; // Session partagée et déconnexion
import { lireCompte, modifierCompte } from "../depotCompte"; // Accès aux données
import type { ModificationsCompte } from "../types"; // Champs modifiables

// Hook du Profil bailleur : son compte, lu dans la table profils
export function useCompte() {
  const id = useSession((etat) => etat.utilisateur?.id); // Identifiant du bailleur connecté
  const requete = useQuery({
    queryKey: ["compteBailleur", id], // Clé du cache
    queryFn: () => lireCompte(id ?? ""), // Fonction de chargement
    enabled: Boolean(id), // Pas de requête sans utilisateur connecté
  });
  return { compte: requete.data ?? null, erreur: requete.error }; // null tant que rien n'est chargé
}

// Enregistrement de « Informations du compte » : le cache est relu après la réussite
export function useModifierCompte() {
  const id = useSession((etat) => etat.utilisateur?.id);
  const cache = useQueryClient(); // Le cache de TanStack Query
  return useMutation({
    mutationFn: (modifications: ModificationsCompte) => modifierCompte(id ?? "", modifications),
    onSuccess: () => cache.invalidateQueries({ queryKey: ["compteBailleur", id] }), // Le Profil affiche tout de suite les nouvelles valeurs
  });
}

// Déconnexion : quand la session disparaît, le layout racine affiche l'écran Bienvenue
export function useDeconnexion() {
  return useMutation({ mutationFn: deconnecter });
}
