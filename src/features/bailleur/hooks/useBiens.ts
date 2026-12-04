import { publierAnnonce } from "@/hooks/useAnnonces"; // Envoie l'annonce à l'espace étudiant
import { creerReglage } from "@/utils/reglage"; // Valeur partagée entre plusieurs écrans
import { listerLogementsBailleur } from "../depot"; // Accès aux données
import type { ValeursBien } from "../schemas"; // Valeurs du formulaire d'un logement
import type { LogementBailleur } from "../types"; // Type de la fonctionnalité

const biensPartages = creerReglage<readonly LogementBailleur[]>(listerLogementsBailleur()); // Partagés par le tableau de bord et « Mes biens »

// Envoie un bien à l'espace étudiant, s'il a été publié pendant la session
function publier(bien: LogementBailleur) {
  if (!bien.enLigne) return; // Les biens fictifs existent déjà côté étudiant
  publierAnnonce({
    id: bien.id,
    titre: bien.nom,
    description: bien.description,
    prix: bien.prix,
    type: bien.type,
    equipements: bien.equipements,
    libre: bien.statut === "Libre", // Un logement occupé n'est plus proposé aux étudiants
  });
}

// Hook des biens du bailleur : la liste, les compteurs, et les actions de « Mes biens »
export function useBiens() {
  const biens = biensPartages.useValeur(); // Se redessine dès qu'un bien change
  const occupes = biens.filter((b) => b.statut === "Occupé").length; // Pour la carte « 3/5 Occupés »
  const remplacer = (bien: LogementBailleur) => {
    // Enregistre un bien modifié, puis le republie
    biensPartages.changer(biens.map((b) => (b.id === bien.id ? bien : b)));
    publier(bien);
  };
  const ajouter = (valeurs: ValeursBien) => {
    // Nouveau logement : libre, publié tout de suite pour les étudiants
    const bien: LogementBailleur = {
      id: `b${Date.now()}`, // Identifiant unique, en attendant celui du serveur
      nom: valeurs.titre,
      type: valeurs.type,
      description: valeurs.description,
      prix: Number(valeurs.prix), // Le texte « 45000 » devient le nombre 45000
      statut: "Libre",
      equipements: valeurs.equipements,
      enLigne: true,
      couleurPhoto: "#F4C7D6",
    };
    biensPartages.changer([bien, ...biens]); // Le plus récent en premier
    publier(bien);
  };
  const modifier = (id: string, valeurs: ValeursBien) => {
    // Applique le formulaire à un bien existant
    const bien = biens.find((b) => b.id === id);
    if (!bien) return;
    remplacer({
      ...bien,
      nom: valeurs.titre,
      type: valeurs.type,
      description: valeurs.description,
      prix: Number(valeurs.prix),
      equipements: valeurs.equipements,
    });
  };
  const basculerStatut = (id: string) => {
    // « Gérer » : occupé devient libre, et l'inverse
    const bien = biens.find((b) => b.id === id);
    if (bien) remplacer({ ...bien, statut: bien.statut === "Occupé" ? "Libre" : "Occupé" });
  };
  return { biens, occupes, total: biens.length, ajouter, modifier, basculerStatut }; // Ce dont les écrans ont besoin
}
