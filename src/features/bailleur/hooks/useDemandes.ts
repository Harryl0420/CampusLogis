import { creerReglage } from "@/utils/reglage"; // Valeur partagée entre plusieurs écrans
import { listerDemandes } from "../depot"; // Accès aux données
import type { StatutDemande } from "../types"; // Type du statut

const demandesPartagees = creerReglage(listerDemandes()); // Partagées par le tableau de bord et l'onglet Visites

// Hook des demandes de visite : la liste, les compteurs et la réponse du bailleur
export function useDemandes() {
  const demandes = demandesPartagees.useValeur(); // Se redessine dès qu'une demande change
  const enAttente = demandes.filter((d) => d.statut === "En attente"); // Demandes à valider
  const nouvelles = enAttente.filter((d) => d.nouvelle).length; // Le « +2 » de la maquette
  const repondre = (id: string, statut: StatutDemande) =>
    // Accepte ou refuse une demande ; l'étudiant sera prévenu par le backend (séance 5)
    demandesPartagees.changer(demandes.map((d) => (d.id === id ? { ...d, statut, nouvelle: false } : d)));
  return { demandes, enAttente, nouvelles, repondre }; // Ce dont les écrans ont besoin
}
