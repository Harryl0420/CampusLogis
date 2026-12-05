import { supabase } from "@/services/supabase"; // Client Supabase
import type { ModificationsProfil, Profil } from "./types"; // Types de la fonctionnalité

// Le dépôt du profil : seul fichier de la fonctionnalité qui parle à Supabase
type LigneProfil = { nom: string; telephone: string; email: string; etablissement: string; cree_le: string }; // Ligne de la table (snake_case)

export async function lireProfil(id: string): Promise<Profil | null> {
  // Le profil de l'utilisateur connecté
  const { data, error } = await supabase
    .from("profils") // Table
    .select("nom, telephone, email, etablissement, cree_le") // Colonnes utiles
    .eq("id", id) // La ligne de cet utilisateur
    .maybeSingle(); // Une ligne au plus
  if (error) throw error; // Erreur réseau ou refus
  if (!data) return null; // Profil absent (trigger non installé, par exemple)
  const ligne: LigneProfil = data; // Typage de la ligne
  return {
    nom: ligne.nom,
    telephone: ligne.telephone,
    email: ligne.email,
    etablissement: ligne.etablissement,
    creeLe: ligne.cree_le,
  }; // Conversion en camelCase
}

export async function modifierProfil(id: string, modifications: ModificationsProfil): Promise<void> {
  // Enregistre « Informations du compte » ; la politique RLS n'autorise que sa propre ligne
  const { error } = await supabase
    .from("profils")
    .update({ nom: modifications.nom, email: modifications.email, etablissement: modifications.etablissement })
    .eq("id", id);
  if (error) throw error; // Refus ou réseau : l'erreur remonte à l'écran
}

export async function compterVisites(id: string): Promise<number> {
  // Nombre de demandes de visite de l'étudiant, pour la carte des chiffres
  const { count, error } = await supabase
    .from("visites")
    .select("id", { count: "exact", head: true }) // On ne veut que le nombre, pas les lignes
    .eq("etudiant_id", id);
  if (error) throw error;
  return count ?? 0; // 0 si rien
}
