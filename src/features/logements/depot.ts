import { compteBailleur } from "@/hooks/useCompteBailleur"; // Coordonnées du bailleur, partagées avec son espace
import { lireAnnonces, type Annonce } from "@/hooks/useAnnonces"; // Annonces publiées par les bailleurs
import { favorisInitiaux, logements, typesLogement } from "./donnees"; // Données fictives de la séance 4
import type { Equipement, Logement, TypeLogement } from "./types"; // Types de la fonctionnalité

// Le dépôt : seul fichier qui sait d'où viennent les logements. Les hooks l'appellent, les écrans ne le connaissent pas.
// À la séance 5, seul ce fichier changera : il interrogera Supabase au lieu de lire donnees.ts et les annonces de la session.

// Transforme une annonce du bailleur en logement affiché aux étudiants
function versLogement(annonce: Annonce): Logement {
  const { equipements } = annonce; // Cases cochées par le bailleur
  const liste: Equipement[] = [
    equipements.wifi ? { libelle: "Wi-Fi Haut Débit", icone: "wifi", misEnAvant: true } : null,
    equipements.compteur ? { libelle: "Compteur individuel", icone: "speedometer-outline", misEnAvant: true } : null,
    equipements.securite ? { libelle: "Sécurité 24/7", icone: "shield-outline", misEnAvant: true } : null,
    equipements.meuble ? { libelle: "Meublé", icone: "bed-outline", misEnAvant: true } : null,
    equipements.forage ? { libelle: "Forage continu", icone: "water-outline", misEnAvant: true } : null,
  ].filter((e): e is Equipement => e !== null); // Seulement les équipements présents
  const compte = compteBailleur.lire(); // Bailleur qui a publié l'annonce
  const initiales = compte.nom
    .replace(/^(M\.|Mme|Mlle)\s+/, "") // Sans la civilité
    .split(/\s+/)
    .slice(0, 2)
    .map((mot) => mot.charAt(0).toUpperCase())
    .join(""); // « M. Emmanuel K. » donne « EK »
  return {
    id: annonce.id,
    nom: annonce.titre, // Le titre écrit par le bailleur
    type: annonce.type,
    ville: "Douala",
    quartier: annonce.titre, // Utilisé par la recherche
    prix: annonce.prix,
    arrhes: 10000, // Caution standard de CampusLogis
    chargesIncluses: false,
    etiquette: equipements.meuble ? "Meublé" : "Non meublé", // Pastille à droite du prix
    distanceMetres: 0, // Inconnue : la description du bailleur la remplace
    campus: "", // Inconnu : le Détail n'affiche pas la carte du campus
    description: annonce.description, // « À 500 m de l'ESSEC »
    minutesAPied: 0, // Inconnu
    note: 0, // Pas encore de note
    verifie: false, // L'équipe campus ne l'a pas encore visité
    badge: annonce.type === "Colocation" ? { libelle: "Colocation", icone: "people-outline" } : null,
    photos: [], // Les photos arrivent avec la caméra (séance 7)
    couleurPhoto: "#F4C7D6", // Rose pâle en attendant les photos
    equipements: liste,
    bailleur: { nom: compte.nom, initiales, certifie: true, delaiReponse: "< 1h", satisfaction: 100 },
  };
}

export function listerLogements(): readonly Logement[] {
  // Tous les logements proposés : la liste fictive, puis les annonces libres publiées pendant la session
  return [
    ...logements,
    ...lireAnnonces()
      .filter((a) => a.libre)
      .map(versLogement),
  ];
}

export function listerTypesLogement(): readonly TypeLogement[] {
  // Les types du filtre « Type », dans l'ordre
  return typesLogement; // Pour l'instant, la liste fictive
}

export function trouverLogement(id: string): Logement | undefined {
  // Un logement d'après son identifiant
  return listerLogements().find((logement) => logement.id === id); // undefined si aucun logement ne porte cet identifiant
}

export function listerFavoris(): readonly string[] {
  // Identifiants des logements aimés par l'étudiant
  return favorisInitiaux; // Pour l'instant, la liste fictive
}
