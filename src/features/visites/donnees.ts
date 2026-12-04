import type { Visite } from "./types"; // Type de la fonctionnalité

// Données fictives : seul le fichier depot.ts les lit ; à la séance 5, les visites viendront du backend
export const visites: readonly Visite[] = [
  // Les trois visites de la maquette, de la plus proche à la plus ancienne
  {
    id: "v1",
    logement: "Studio Confort, Cité-Cicam",
    date: "Vendredi 15 Mars",
    creneau: "14:00 - 15:30",
    statut: "En attente",
    telephoneBailleur: "+237690112233",
    mention: "Réponse sous 24h",
    photo: require("../../../assets/images/logements/logement-4.jpg"),
    couleurPhoto: "#C8E8D0",
  }, // Le bailleur n'a pas encore répondu
  {
    id: "v2",
    logement: "Chambre Cosy, Bonamoussadi",
    date: "Samedi 16 Mars",
    creneau: "10:30 - 11:15",
    statut: "Confirmée",
    telephoneBailleur: "+237677445566",
    mention: "Demain",
    photo: require("../../../assets/images/logements/logement-2.jpg"),
    couleurPhoto: "#D6E4F4",
  }, // Rendez-vous confirmé
  {
    id: "v3",
    logement: "Résidence Palmier, Bonapriso",
    date: "Lundi 11 Mars",
    creneau: "16:00",
    statut: "Effectuée",
    telephoneBailleur: "+237699778899",
    mention: "Déposer dossier",
    photo: require("../../../assets/images/logements/logement-3.jpg"),
    couleurPhoto: "#E8DCC8",
  }, // Visite passée : l'étudiant peut déposer son dossier
]; // Fin des visites
