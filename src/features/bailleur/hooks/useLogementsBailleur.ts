import { useState } from "react"; // État local
import { listerLogementsBailleur } from "../depot"; // Accès aux données

const nombreApercu = 2; // Logements affichés avant « Tout voir », comme la maquette

// Hook de « Mes logements » : la liste, l'aperçu replié, et le changement de statut
export function useLogementsBailleur() {
  const [logements, setLogements] = useState(listerLogementsBailleur); // Liste fournie par le dépôt
  const [toutVoir, setToutVoir] = useState(false); // Liste repliée au départ
  const visibles = toutVoir ? logements : logements.slice(0, nombreApercu); // Liste affichée
  const basculerStatut = (id: string) =>
    // « Gérer » : un logement occupé devient disponible, et l'inverse
    setLogements((liste) =>
      liste.map((l) => (l.id === id ? { ...l, statut: l.statut === "Occupé" ? "Disponible" : "Occupé" } : l)),
    );
  return {
    visibles,
    total: logements.length,
    toutVoir,
    basculerToutVoir: () => setToutVoir((actuel) => !actuel),
    basculerStatut,
  }; // Ce dont l'écran a besoin
}
