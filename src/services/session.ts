import type { Session, User } from "@supabase/supabase-js"; // Types de la session et de l'utilisateur
import { create } from "zustand"; // Petit magasin d'état partagé
import { clientRequetes } from "./requetes"; // Cache des données du serveur
import { supabase } from "./supabase"; // Client Supabase

export type Role = "etudiant" | "bailleur"; // Les deux espaces de CampusLogis

type EtatSession = {
  // Ce que le magasin contient
  session: Session | null; // Session ouverte, ou null si personne n'est connecté
  utilisateur: User | null; // Utilisateur connecté (identifiant, métadonnées), ou null
  pret: boolean; // Vrai quand la session enregistrée a été relue au démarrage
}; // Fin du type

// Le magasin Zustand : un état client partagé par tous les écrans, sans Provider
export const useSession = create<EtatSession>()(() => ({
  // Les parenthèses vides avant l'appel sont exigées par TypeScript
  session: null, // Personne au départ
  utilisateur: null, // Personne au départ
  pret: false, // La session n'a pas encore été relue
})); // Fin du magasin

// Le rôle de l'utilisateur, lu dans les métadonnées envoyées à l'inscription (type_utilisateur)
export function roleDe(utilisateur: User | null): Role | null {
  const type: unknown = utilisateur?.user_metadata?.type_utilisateur; // "etudiant" ou "bailleur", ou rien
  return type === "bailleur" ? "bailleur" : utilisateur ? "etudiant" : null; // Étudiant par défaut ; null sans utilisateur
}

// Abonnement aux changements de session : connexion, déconnexion, renouvellement du jeton
export function suivreSession(): () => void {
  // Renvoie la fonction qui arrête l'abonnement
  const { data } = supabase.auth.onAuthStateChange((evenement, session) => {
    // Appelée au démarrage (INITIAL_SESSION) puis à chaque changement
    if (evenement === "SIGNED_OUT") clientRequetes.clear(); // Déconnexion : on vide le cache, le prochain utilisateur ne verra pas les données du précédent
    useSession.setState({ session, utilisateur: session?.user ?? null, pret: true }); // Mise à jour du magasin : les écrans abonnés se redessinent
  }); // Fin de l'abonnement
  return () => data.subscription.unsubscribe(); // Nettoyage : fin de l'abonnement
}

// Déconnexion : partagée par toutes les fonctionnalités (Profil étudiant et Profil bailleur)
export async function deconnecter(): Promise<void> {
  // Ferme la session sur le serveur et sur le téléphone
  const { error } = await supabase.auth.signOut(); // Supabase efface aussi la session de SecureStore
  if (error) throw error; // L'erreur remonte à TanStack Query, qui l'expose à l'écran
}
