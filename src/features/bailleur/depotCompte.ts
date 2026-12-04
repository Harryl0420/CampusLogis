import { supabase } from "@/services/supabase"; // Client Supabase
import type { CompteBailleur, ModificationsCompte } from "./types"; // Types de la fonctionnalité

// Le dépôt du compte bailleur : lit et modifie sa ligne de la table profils
type LigneCompte = { nom: string; telephone: string; whatsapp: string; email: string; verifie: boolean }; // Ligne de la table

export async function lireCompte(id: string): Promise<CompteBailleur | null> {
  // Le compte du bailleur connecté
  const { data, error } = await supabase
    .from("profils")
    .select("nom, telephone, whatsapp, email, verifie") // Colonnes utiles
    .eq("id", id)
    .maybeSingle(); // Une ligne au plus
  if (error) throw error; // Erreur réseau ou refus
  if (!data) return null; // Profil absent
  const ligne: LigneCompte = data; // Typage de la ligne
  return { ...ligne, whatsapp: ligne.whatsapp || ligne.telephone }; // WhatsApp vide : même numéro que le téléphone
}

export async function modifierCompte(id: string, modifications: ModificationsCompte): Promise<void> {
  // Enregistre « Informations du compte » ; le téléphone et « vérifié » ne sont pas modifiables (GRANT)
  const { error } = await supabase
    .from("profils")
    .update({ nom: modifications.nom, whatsapp: modifications.whatsapp, email: modifications.email })
    .eq("id", id);
  if (error) throw error;
}
