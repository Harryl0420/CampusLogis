import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"; // Requêtes, mutations et cache
import { deconnecter, useSession } from "@/services/session"; // Session partagée et déconnexion
import { compterVisites, lireProfil, modifierProfil } from "../depot"; // Accès aux données
import type { ModificationsProfil } from "../types"; // Champs modifiables

// Hook de l'écran 8. Profil : le profil de l'utilisateur connecté et son nombre de visites, lus sur le serveur
export function useProfil() {
  const id = useSession((etat) => etat.utilisateur?.id); // Identifiant de l'utilisateur connecté
  const profil = useQuery({
    queryKey: ["profil", id], // Clé du cache : un profil par utilisateur
    queryFn: () => lireProfil(id ?? ""), // Fonction de chargement
    enabled: Boolean(id), // Pas de requête sans utilisateur connecté
  });
  const visites = useQuery({
    queryKey: ["nombreVisites", id], // Clé du cache
    queryFn: () => compterVisites(id ?? ""),
    enabled: Boolean(id),
  });
  return { profil: profil.data ?? null, nombreVisites: visites.data ?? 0, erreur: profil.error }; // null tant que rien n'est chargé
}

// Enregistrement de « Informations du compte » : le cache du profil est relu après la réussite
export function useModifierProfil() {
  const id = useSession((etat) => etat.utilisateur?.id); // Identifiant de l'utilisateur connecté
  const cache = useQueryClient(); // Le cache de TanStack Query
  return useMutation({
    mutationFn: (modifications: ModificationsProfil) => modifierProfil(id ?? "", modifications), // L'action à exécuter
    onSuccess: () => cache.invalidateQueries({ queryKey: ["profil", id] }), // Le Profil affichera tout de suite les nouvelles valeurs
  });
}

// Déconnexion : aucune navigation ici ; quand la session disparaît, le layout racine affiche l'écran Bienvenue
export function useDeconnexion() {
  return useMutation({ mutationFn: deconnecter }); // Renvoie mutate, isPending et error
}
