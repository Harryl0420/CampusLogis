import { supabase } from "@/services/supabase"; // Client Supabase
import { versDateIso } from "@/utils/dates"; // « 25/12/2026 » devient « 2026-12-25 »
import { initiales } from "@/utils/initiales"; // « M. Emmanuel K. » donne « EK »
import { nettoyerTelephone } from "@/utils/validation"; // Retire les espaces et l'indicatif +237
import { distanceProche, TAILLE_PAGE } from "./constantes"; // Seuil du filtre « < 1 km » et taille d'une page
import type { Equipement, Logement, TypeLogement } from "./types"; // Types de la fonctionnalité

// Le dépôt : seul fichier qui sait d'où viennent les logements. Les hooks l'appellent, les écrans ne le connaissent pas.
// Depuis la séance 5, il interroge la table logements de Supabase : aucun logement n'est écrit dans le code.

// Colonnes demandées : le logement, et son bailleur lu dans la table profils (nom, coche, numéros)
const COLONNES = "*, bailleur:profils(nom, verifie, telephone, whatsapp)";

type LigneLogement = {
  // Une ligne de la table logements, telle que Supabase la renvoie (noms en snake_case)
  id: string;
  bailleur_nom: string;
  titre: string;
  description: string;
  type: TypeLogement;
  ville: string;
  quartier: string;
  prix: number;
  arrhes: number;
  charges_incluses: boolean;
  etiquette: string;
  distance_metres: number;
  campus: string;
  minutes_a_pied: number;
  note: number;
  verifie: boolean;
  wifi: boolean;
  compteur: boolean;
  securite: boolean;
  meuble: boolean;
  forage: boolean;
  photos: string[]; // Adresses des photos dans Supabase Storage
  couleur_photo: string;
  bailleur: { nom: string; verifie: boolean; telephone: string; whatsapp: string } | null; // Profil du bailleur, ou null
}; // Fin du type

// Ligne de la base vers type de l'application (noms en camelCase) : les écrans ne voient jamais les noms de colonnes
function versLogement(ligne: LigneLogement): Logement {
  const equipements: Equipement[] = [
    ligne.wifi ? { libelle: "Wi-Fi Haut Débit", icone: "wifi", misEnAvant: true } : null,
    ligne.compteur ? { libelle: "Compteur individuel", icone: "speedometer-outline", misEnAvant: true } : null,
    ligne.securite ? { libelle: "Sécurité 24/7", icone: "shield-outline", misEnAvant: true } : null,
    ligne.meuble ? { libelle: "Meublé", icone: "bed-outline", misEnAvant: true } : null,
    ligne.forage ? { libelle: "Forage continu", icone: "water-outline", misEnAvant: true } : null,
  ].filter((e): e is Equipement => e !== null); // Seulement les équipements cochés par le bailleur
  const nomBailleur = ligne.bailleur?.nom || ligne.bailleur_nom; // Nom à jour du profil, sinon celui copié à la publication
  return {
    id: ligne.id,
    nom: ligne.titre, // Le titre écrit par le bailleur
    type: ligne.type,
    ville: ligne.ville,
    quartier: ligne.quartier,
    prix: ligne.prix,
    arrhes: ligne.arrhes, // Caution lue sur le serveur : jamais envoyée par l'écran précédent
    chargesIncluses: ligne.charges_incluses,
    etiquette: ligne.etiquette || (ligne.meuble ? "Meublé" : "Non meublé"), // Pastille à droite du prix
    distanceMetres: ligne.distance_metres,
    campus: ligne.campus,
    description: ligne.description, // « À 500 m de l'ESSEC »
    minutesAPied: ligne.minutes_a_pied,
    note: Number(ligne.note), // numeric arrive parfois en texte : on le convertit
    verifie: ligne.verifie,
    badge: ligne.type === "Colocation" ? { libelle: "Colocation", icone: "people-outline" } : null,
    photos: (ligne.photos ?? []).map((uri) => ({ uri })), // Une photo en ligne s'affiche avec { uri }
    couleurPhoto: ligne.couleur_photo,
    equipements,
    bailleur: {
      nom: nomBailleur,
      initiales: initiales(nomBailleur),
      certifie: ligne.bailleur?.verifie ?? false,
      telephone: ligne.bailleur?.telephone ?? "",
      whatsapp: ligne.bailleur?.whatsapp || ligne.bailleur?.telephone || "",
    },
  };
}

export type FiltresLogements = {
  // Ce que l'Accueil envoie au serveur
  recherche: string; // Texte tapé
  type: TypeLogement | null; // Filtre « Type »
  procheSeulement: boolean; // Filtre « < 1 km »
  triParPrix: boolean; // Filtre « Prix » : du moins cher au plus cher
}; // Fin du type

export async function listerLogements(page: number, filtres: FiltresLogements): Promise<Logement[]> {
  // Une page de logements libres, filtrés et triés par le serveur
  const debut = page * TAILLE_PAGE; // Page 0 : lignes 0 à 4 ; page 1 : lignes 5 à 9...
  let requete = supabase.from("logements").select(COLONNES).eq("libre", true); // Seulement les logements libres
  const texte = filtres.recherche.trim().replace(/[,()%]/g, " "); // Sans les caractères qui ont un sens dans la requête
  if (texte) requete = requete.or(`titre.ilike.%${texte}%,quartier.ilike.%${texte}%,description.ilike.%${texte}%`); // Titre, quartier ou description
  if (filtres.type) requete = requete.eq("type", filtres.type); // Filtre « Type »
  if (filtres.procheSeulement) requete = requete.gt("distance_metres", 0).lt("distance_metres", distanceProche); // Distance connue et inférieure à 1 km
  const triee = filtres.triParPrix
    ? requete.order("prix", { ascending: true }) // Du moins cher au plus cher
    : requete.order("cree_le", { ascending: false }); // Les plus récents d'abord
  const { data, error } = await triee.order("id").range(debut, debut + TAILLE_PAGE - 1); // Ordre de secours, puis seulement cette page
  if (error) throw error; // Erreur réseau ou refus : TanStack Query la transmet à l'écran
  return ((data ?? []) as LigneLogement[]).map(versLogement); // Lignes converties
}

export async function trouverLogement(id: string): Promise<Logement | null> {
  // Un logement d'après son identifiant ; null si aucune ligne ne correspond
  const { data, error } = await supabase.from("logements").select(COLONNES).eq("id", id).maybeSingle();
  if (error) throw error;
  return data ? versLogement(data as LigneLogement) : null;
}

export async function listerLogementsParIds(ids: readonly string[]): Promise<Logement[]> {
  // Les logements aimés de l'onglet Favoris
  if (ids.length === 0) return []; // Rien à demander
  const { data, error } = await supabase
    .from("logements")
    .select(COLONNES)
    .in("id", [...ids])
    .eq("libre", true); // Seulement les libres, même si une visite donne aussi accès à un logement occupé
  if (error) throw error;
  return ((data ?? []) as LigneLogement[]).map(versLogement);
}

export type NouvelleVisite = {
  // Ce que l'étudiant envoie : jamais le montant, ni le bailleur, ni le statut (le trigger les fixe)
  logementId: string; // Logement visité
  date: string; // « 25/12/2026 », saisie dans le Formulaire
  creneau: string; // Créneau choisi dans le Formulaire
  message: string; // Message au bailleur, facultatif
  operateur: "mtn" | "orange"; // Moyen de paiement choisi
  numero: string; // Numéro débité, tel qu'il a été saisi
}; // Fin du type

export async function demanderVisite(visite: NouvelleVisite): Promise<void> {
  // Crée la visite dans la table visites ; le trigger completer_visite calcule la caution et copie le titre, le bailleur et l'étudiant
  const { error } = await supabase.from("visites").insert({
    logement_id: visite.logementId,
    date_visite: versDateIso(visite.date), // Format de la base : 2026-12-25
    creneau: visite.creneau,
    message: visite.message.trim(),
    operateur: visite.operateur,
    numero_debit: nettoyerTelephone(visite.numero).replace(/\D/g, ""), // Numéro sans espaces ni indicatif
  });
  if (error) throw error; // Refus (logement occupé entre-temps, réseau...) : l'écran affiche le message
}
