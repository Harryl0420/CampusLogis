import { supabase } from "@/services/supabase"; // Client Supabase
import { formaterDateCourte, joursAvant } from "@/utils/dates"; // Mise en forme des dates du serveur
import type { StatutVisite, Visite } from "./types"; // Types de la fonctionnalité

// Le dépôt des visites : seul fichier de la fonctionnalité qui interroge la table visites
// Il demande aussi la photo du logement et les numéros du bailleur, grâce aux clés étrangères
const COLONNES =
  "id, logement, date_visite, creneau, statut, logement_info:logements(couleur_photo, photos), bailleur:profils!visites_bailleur_id_fkey(telephone, whatsapp)";

type LigneVisite = {
  // Une ligne de la table visites, avec ses deux jointures
  id: string;
  logement: string;
  date_visite: string; // « 2026-12-15 »
  creneau: string;
  statut: StatutVisite;
  logement_info: { couleur_photo: string; photos: string[] } | null; // Logement visité
  bailleur: { telephone: string; whatsapp: string } | null; // Bailleur du logement
}; // Fin du type

// Texte à droite du statut, calculé à partir du statut et de la date
function mentionDe(statut: StatutVisite, dateVisite: string): string {
  if (statut === "En attente") return "Réponse sous 24h"; // Le bailleur n'a pas encore répondu
  if (statut === "Refusée") return "Créneau refusé"; // Le bailleur a dit non
  if (statut === "Effectuée") return "Déposer dossier"; // Visite passée : étape suivante
  const jours = joursAvant(dateVisite); // Visite confirmée : dans combien de jours ?
  return jours === 0 ? "Aujourd'hui" : jours === 1 ? "Demain" : jours > 1 ? `Dans ${jours} jours` : "Passée"; // Rappel
}

function versVisite(ligne: LigneVisite): Visite {
  // Ligne de la base vers type de l'application
  const premierePhoto = ligne.logement_info?.photos?.[0]; // Première photo du logement, s'il en a
  return {
    id: ligne.id,
    logement: ligne.logement,
    date: formaterDateCourte(ligne.date_visite),
    creneau: ligne.creneau,
    statut: ligne.statut,
    passee: joursAvant(ligne.date_visite) < 0, // Date avant aujourd'hui
    mention: mentionDe(ligne.statut, ligne.date_visite),
    photo: premierePhoto, // Adresse prête à afficher par le composant Photo (séance 6)
    couleurPhoto: ligne.logement_info?.couleur_photo ?? "#F4C7D6",
    telephoneBailleur: ligne.bailleur?.telephone ?? "",
    whatsappBailleur: ligne.bailleur?.whatsapp || ligne.bailleur?.telephone || "",
  };
}

export async function listerVisites(etudiantId: string): Promise<Visite[]> {
  // Les visites de l'étudiant connecté, les plus proches d'abord ; la politique RLS ne renvoie de toute façon que les siennes
  const { data, error } = await supabase
    .from("visites")
    .select(COLONNES)
    .eq("etudiant_id", etudiantId)
    .order("date_visite", { ascending: true });
  if (error) throw error; // Erreur réseau ou refus : l'écran affiche le message
  return ((data ?? []) as unknown as LigneVisite[]).map(versVisite); // Lignes converties
}
