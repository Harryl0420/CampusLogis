import { keepPreviousData, useInfiniteQuery } from "@tanstack/react-query"; // Requête paginée : les pages s'ajoutent les unes aux autres
import { useState } from "react"; // État local
import { useValeurDifferee } from "@/hooks/useValeurDifferee"; // Recherche envoyée après 400 ms sans frappe
import { TAILLE_PAGE, typesLogement } from "../constantes"; // Taille d'une page et ordre du filtre « Type »
import { listerLogements } from "../depot"; // Accès aux données
import type { TypeLogement } from "../types"; // Types de la fonctionnalité

// Hook de l'écran 4. Accueil : il garde la recherche et les filtres, et charge les logements page par page
export function useLogements() {
  const [recherche, setRecherche] = useState(""); // Texte tapé dans la barre de recherche
  const [triParPrix, setTriParPrix] = useState(false); // Filtre « Prix »
  const [procheSeulement, setProcheSeulement] = useState(false); // Filtre « < 1 km »
  const [type, setType] = useState<TypeLogement | null>(null); // Filtre « Type », aucun au départ
  const rechercheDifferee = useValeurDifferee(recherche.trim(), 400); // Le texte n'est retenu qu'après 400 ms sans nouvelle lettre
  const filtres = { recherche: rechercheDifferee, type, procheSeulement, triParPrix }; // Ce que l'on envoie au serveur

  const requete = useInfiniteQuery({
    // TanStack Query gère le chargement, le cache, les erreurs et les pages
    queryKey: ["logements", "liste", filtres], // Une liste en cache par recherche et par combinaison de filtres
    queryFn: ({ pageParam }) => listerLogements(pageParam, filtres), // Charge la page demandée
    initialPageParam: 0, // La première page porte le numéro 0
    getNextPageParam: (dernierePage, pages) => (dernierePage.length < TAILLE_PAGE ? undefined : pages.length), // Page incomplète : c'était la dernière
    placeholderData: keepPreviousData, // Pendant une nouvelle recherche, l'ancienne liste reste affichée
  });

  return {
    recherche,
    setRecherche,
    triParPrix,
    basculerTriParPrix: () => setTriParPrix((actuel) => !actuel), // Retoucher le filtre l'annule
    procheSeulement,
    basculerProche: () => setProcheSeulement((actuel) => !actuel), // Retoucher le filtre l'annule
    type,
    typeSuivant: () =>
      // Chaque toucher passe au type suivant : Tous, Studio, Chambre, Colocation, puis Tous
      setType((actuel) =>
        actuel === null ? typesLogement[0] : (typesLogement[typesLogement.indexOf(actuel) + 1] ?? null),
      ),
    resultats: requete.data?.pages.flat() ?? [], // Toutes les pages chargées, mises bout à bout
    chargement: requete.isPending, // Vrai au tout premier chargement
    horsLigne: requete.isPending && requete.fetchStatus === "paused", // Rien en cache et pas de réseau : la requête attend le retour du réseau (séance 6)
    erreur: requete.error, // Erreur du dernier chargement, ou null
    chargerLaSuite: () => {
      // Page suivante, s'il y en a une et qu'elle n'est pas déjà demandée
      if (requete.hasNextPage && !requete.isFetchingNextPage) void requete.fetchNextPage();
    },
    chargementSuite: requete.isFetchingNextPage, // Vrai pendant le chargement de la page suivante
    actualiser: () => void requete.refetch(), // Recharge la liste (geste « tirer pour actualiser »)
    actualisation: requete.isRefetching && !requete.isFetchingNextPage, // Vrai pendant l'actualisation
  }; // Ce dont l'écran a besoin
}
