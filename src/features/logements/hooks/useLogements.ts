import { useState } from "react"; // État local
import { useAnnonces } from "@/hooks/useAnnonces"; // Annonces publiées par les bailleurs
import { distanceProche } from "../constantes"; // Seuil du filtre « < 1 km »
import { listerLogements, listerTypesLogement } from "../depot"; // Accès aux données
import type { TypeLogement } from "../types"; // Types de la fonctionnalité

// Hook de l'écran 4. Accueil : il lit les données par le dépôt, garde la recherche et les filtres, et calcule la liste à afficher
export function useLogements() {
  // L'écran ne sait plus d'où viennent les logements
  useAnnonces(); // S'abonne aux annonces : un logement publié par un bailleur apparaît tout de suite
  const logements = listerLogements(); // Liste complète, fournie par le dépôt
  const typesLogement = listerTypesLogement(); // Ordre du filtre « Type »
  const [recherche, setRecherche] = useState(""); // Texte tapé dans la barre de recherche
  const [triParPrix, setTriParPrix] = useState(false); // Filtre « Prix » : du moins cher au plus cher
  const [procheSeulement, setProcheSeulement] = useState(false); // Filtre « < 1 km »
  const [type, setType] = useState<TypeLogement | null>(null); // Filtre « Type », aucun au départ

  const basculerTriParPrix = () => setTriParPrix((actuel) => !actuel); // Retoucher le filtre l'annule
  const basculerProche = () => setProcheSeulement((actuel) => !actuel); // Retoucher le filtre l'annule
  const typeSuivant = () =>
    // Chaque toucher passe au type suivant : Tous, Studio, Chambre, Colocation, puis Tous
    setType((actuel) =>
      actuel === null ? typesLogement[0] : (typesLogement[typesLogement.indexOf(actuel) + 1] ?? null),
    );

  const texte = recherche.trim().toLowerCase(); // Recherche sans espaces superflus ni majuscules
  const filtres = logements.filter(
    // Liste recalculée à chaque affichage
    (l) =>
      (type === null || l.type === type) && // Filtre « Type »
      (!procheSeulement || l.distanceMetres < distanceProche) && // Filtre « < 1 km »
      `${l.nom} ${l.quartier} ${l.campus}`.toLowerCase().includes(texte), // Recherche sur le nom, le quartier et le campus
  );
  const resultats = triParPrix ? [...filtres].sort((a, b) => a.prix - b.prix) : filtres; // Copie triée : on ne modifie jamais les données

  return {
    recherche,
    setRecherche,
    triParPrix,
    basculerTriParPrix,
    procheSeulement,
    basculerProche,
    type,
    typeSuivant,
    resultats,
  }; // Ce dont l'écran a besoin
}
