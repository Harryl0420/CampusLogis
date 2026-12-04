import { useAnnonces } from "@/hooks/useAnnonces"; // Annonces publiées par les bailleurs
import { creerReglage } from "@/utils/reglage"; // Valeur partagée entre plusieurs écrans
import { listerFavoris, listerLogements } from "../depot"; // Accès aux données

const favorisPartages = creerReglage<readonly string[]>(listerFavoris()); // Identifiants aimés, partagés par le Détail et l'onglet Favoris

// Hook des favoris : la liste des logements aimés, et le cœur qui ajoute ou retire un logement
export function useFavoris() {
  useAnnonces(); // S'abonne aux annonces : un favori publié par un bailleur reste à jour
  const identifiants = favorisPartages.useValeur(); // Se redessine dès qu'un cœur est touché, sur n'importe quel écran
  const favoris = listerLogements().filter((logement) => identifiants.includes(logement.id)); // Seulement les logements aimés
  const estFavori = (id: string) => identifiants.includes(id); // Vrai si le logement est aimé
  const basculer = (id: string) =>
    // Ajoute ou retire un logement des favoris
    favorisPartages.changer(estFavori(id) ? identifiants.filter((x) => x !== id) : [...identifiants, id]);
  return { favoris, estFavori, basculer }; // Ce dont les écrans ont besoin
}
