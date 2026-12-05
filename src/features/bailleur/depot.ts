import { supabase } from "@/services/supabase"; // Client Supabase
import { formaterDateCourte } from "@/utils/dates"; // « 2026-12-15 » devient « Mardi 15 décembre »
import type { ValeursBien } from "./schemas"; // Valeurs du formulaire d'un logement
import type { Demande, LogementBailleur, StatutDemande, TypeBien } from "./types"; // Types de la fonctionnalité

// Le dépôt du bailleur : seul fichier de la fonctionnalité qui lit et écrit ses logements, ses photos et ses demandes
const DOSSIER_PHOTOS = "photos-logements"; // Bucket de Supabase Storage créé par le script SQL

type LigneBien = {
  // Une ligne de la table logements (colonnes utiles au bailleur)
  id: string;
  titre: string;
  type: TypeBien;
  description: string;
  prix: number;
  libre: boolean;
  wifi: boolean;
  compteur: boolean;
  securite: boolean;
  meuble: boolean;
  forage: boolean;
  photos: string[];
  couleur_photo: string;
}; // Fin du type

function versBien(ligne: LigneBien): LogementBailleur {
  // Ligne de la base vers type de l'application
  return {
    id: ligne.id,
    nom: ligne.titre,
    type: ligne.type,
    description: ligne.description,
    prix: ligne.prix,
    statut: ligne.libre ? "Libre" : "Occupé",
    equipements: {
      wifi: ligne.wifi,
      compteur: ligne.compteur,
      securite: ligne.securite,
      meuble: ligne.meuble,
      forage: ligne.forage,
    },
    photos: ligne.photos ?? [],
    couleurPhoto: ligne.couleur_photo,
  };
}

export async function listerBiens(bailleurId: string): Promise<LogementBailleur[]> {
  // Tous les logements du bailleur, libres ou occupés, les plus récents d'abord
  const { data, error } = await supabase
    .from("logements")
    .select(
      "id, titre, type, description, prix, libre, wifi, compteur, securite, meuble, forage, photos, couleur_photo",
    )
    .eq("bailleur_id", bailleurId)
    .order("cree_le", { ascending: false });
  if (error) throw error;
  return ((data ?? []) as LigneBien[]).map(versBien);
}

// Envoie une photo du téléphone dans Supabase Storage et renvoie son adresse publique
async function envoyerPhoto(bailleurId: string, uri: string): Promise<string> {
  const reponse = await fetch(uri); // Lit le fichier choisi sur le téléphone
  const contenu = await reponse.arrayBuffer(); // Son contenu binaire
  const png = uri.toLowerCase().includes(".png"); // Capture d'écran éventuelle
  const chemin = `${bailleurId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${png ? "png" : "jpg"}`; // Dossier du bailleur, nom unique
  const { error } = await supabase.storage
    .from(DOSSIER_PHOTOS)
    .upload(chemin, contenu, { contentType: png ? "image/png" : "image/jpeg" }); // La politique n'accepte que son propre dossier
  if (error) throw error;
  return supabase.storage.from(DOSSIER_PHOTOS).getPublicUrl(chemin).data.publicUrl; // Adresse lisible par les étudiants
}

// Envoie seulement les photos nouvelles ; celles déjà en ligne (https://...) sont gardées telles quelles
async function envoyerPhotos(bailleurId: string, photos: readonly string[]): Promise<string[]> {
  const adresses: string[] = []; // Adresses finales, dans l'ordre choisi
  for (const photo of photos) adresses.push(photo.startsWith("http") ? photo : await envoyerPhoto(bailleurId, photo)); // Une à une : moins de mémoire
  return adresses;
}

function colonnesDe(valeurs: ValeursBien, photos: string[]) {
  // Valeurs du formulaire vers colonnes de la table
  return {
    titre: valeurs.titre,
    description: valeurs.description,
    type: valeurs.type,
    prix: Number(valeurs.prix), // Le texte « 45000 » devient le nombre 45000
    quartier: valeurs.titre, // Utilisé par la recherche de l'Accueil
    ...valeurs.equipements, // wifi, compteur, securite, meuble, forage
    photos,
  };
}

export async function publierBien(bailleurId: string, valeurs: ValeursBien): Promise<void> {
  // Nouveau logement : photos envoyées d'abord, puis la ligne ; le trigger fixe le bailleur, la note et « vérifié »
  const photos = await envoyerPhotos(bailleurId, valeurs.photos);
  const { error } = await supabase.from("logements").insert(colonnesDe(valeurs, photos));
  if (error) throw error;
}

export async function modifierBien(bailleurId: string, id: string, valeurs: ValeursBien): Promise<void> {
  // Applique le formulaire à un logement existant ; la politique RLS n'autorise que ses propres logements
  const photos = await envoyerPhotos(bailleurId, valeurs.photos);
  const { error } = await supabase.from("logements").update(colonnesDe(valeurs, photos)).eq("id", id);
  if (error) throw error;
}

export async function changerDisponibilite(id: string, libre: boolean): Promise<void> {
  // « Gérer » : libre (proposé aux étudiants) ou occupé (retiré de l'Accueil)
  const { error } = await supabase.from("logements").update({ libre }).eq("id", id);
  if (error) throw error;
}

type LigneDemande = {
  // Une ligne de la table visites, vue par le bailleur
  id: string;
  etudiant_nom: string;
  etudiant_telephone: string;
  logement: string;
  date_visite: string;
  creneau: string;
  statut: StatutDemande;
  cree_le: string;
}; // Fin du type

export async function listerDemandes(bailleurId: string): Promise<Demande[]> {
  // Les demandes de visite reçues pour ses logements, les plus récentes d'abord
  const { data, error } = await supabase
    .from("visites")
    .select("id, etudiant_nom, etudiant_telephone, logement, date_visite, creneau, statut, cree_le")
    .eq("bailleur_id", bailleurId)
    .order("cree_le", { ascending: false });
  if (error) throw error;
  const hier = Date.now() - 24 * 60 * 60 * 1000; // Il y a 24 heures
  return ((data ?? []) as LigneDemande[]).map((ligne) => ({
    id: ligne.id,
    etudiant: ligne.etudiant_nom || "Étudiant",
    telephone: ligne.etudiant_telephone,
    logement: ligne.logement,
    date: formaterDateCourte(ligne.date_visite),
    creneau: ligne.creneau,
    nouvelle: new Date(ligne.cree_le).getTime() > hier, // Reçue depuis moins de 24 h
    statut: ligne.statut,
  }));
}

export async function repondreDemande(id: string, statut: StatutDemande): Promise<void> {
  // Confirmer, refuser ou marquer la visite comme effectuée ; seule la colonne statut est modifiable
  const { error } = await supabase.from("visites").update({ statut }).eq("id", id);
  if (error) throw error;
}
