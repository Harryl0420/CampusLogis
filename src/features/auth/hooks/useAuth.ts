import { useMutation } from "@tanstack/react-query"; // Mutation : une action qui modifie des données sur le serveur
import { connecter, inscrire } from "../depot"; // Accès à Supabase Auth
import type { ValeursInscription } from "../schemas"; // Valeurs du formulaire

// Hooks des écrans Connexion et Inscription. Aucune navigation ici : quand la session change, le layout racine affiche l'espace du rôle.
export function useConnexion() {
  // Pour l'écran 2. Connexion
  return useMutation({
    // Donne mutate, isPending (envoi en cours) et error
    mutationFn: ({ telephone, motDePasse }: { telephone: string; motDePasse: string }) =>
      connecter(telephone, motDePasse), // L'action à exécuter
  });
}

export function useInscription() {
  // Pour l'écran 3. Inscription
  return useMutation({ mutationFn: (valeurs: ValeursInscription) => inscrire(valeurs) }); // Même principe
}
