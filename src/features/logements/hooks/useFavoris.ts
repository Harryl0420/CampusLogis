import { useQuery } from "@tanstack/react-query"; // Requête simple
import { creerReglage } from "@/utils/reglage"; // Valeur partagée entre plusieurs écrans
import { listerLogementsParIds } from "../depot"; // Accès aux données

const favorisPartages = creerReglage<readonly string[]>([]); // Identifiants aimés : vides au départ, partagés par le Détail et l'onglet Favoris

// Hook des favoris : la liste des logements aimés, lue sur le serveur, et le cœur qui ajoute ou retire un logement
export function useFavoris() {
  const identifiants = favorisPartages.useValeur(); // Se redessine dès qu'un cœur est touché, sur n'importe quel écran
  const requete = useQuery({
    queryKey: ["logements", "favoris", identifiants], // Une requête par liste d'identifiants
    queryFn: () => listerLogementsParIds(identifiants), // Les logements aimés
  });
  const estFavori = (id: string) => identifiants.includes(id); // Vrai si le logement est aimé
  const basculer = (id: string) =>
    // Ajoute ou retire un logement des favoris
    favorisPartages.changer(estFavori(id) ? identifiants.filter((x) => x !== id) : [...identifiants, id]);
  return { favoris: requete.data ?? [], chargement: requete.isPending, estFavori, basculer }; // Ce dont les écrans ont besoin
}
