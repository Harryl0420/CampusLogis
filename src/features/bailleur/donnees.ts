import type { Demande, LogementBailleur, ProfilBailleur } from "./types"; // Types de la fonctionnalité

// Données fictives : seul le fichier depot.ts les lit ; à la séance 5, elles viendront du backend
export const profil: ProfilBailleur = {
  verifie: true,
  delaiReponse: "< 1h",
  satisfaction: 100,
  revenusMois: 450000,
}; // Le bailleur de la maquette

export const logements: readonly LogementBailleur[] = [
  {
    id: "b1",
    nom: "Studio Cité-Cicam #1",
    type: "Studio",
    description: "À 5 min du Campus B ESSEC",
    prix: 45000,
    statut: "Occupé",
    equipements: { wifi: true, compteur: true, securite: true, meuble: true, forage: false },
    enLigne: false, // Déjà présent dans l'espace étudiant (données fictives)
    photo: require("../../../assets/images/logements/logement-1.jpg"),
    couleurPhoto: "#F4C7D6",
  },
  {
    id: "b2",
    nom: "Chambre Cosy, Bonamoussadi",
    type: "Chambre",
    description: "Proche de Carrefour Market",
    prix: 30000,
    statut: "Libre",
    equipements: { wifi: true, compteur: false, securite: true, meuble: true, forage: true },
    enLigne: false, // Déjà présent dans l'espace étudiant (données fictives)
    photo: require("../../../assets/images/logements/logement-2.jpg"),
    couleurPhoto: "#D6E4F4",
  },
  {
    id: "b3",
    nom: "Colocation Yassa",
    type: "Colocation",
    description: "À 10 min de l'IUT de Douala",
    prix: 28000,
    statut: "Occupé",
    equipements: { wifi: true, compteur: false, securite: false, meuble: true, forage: true },
    enLigne: false, // Déjà présent dans l'espace étudiant (données fictives)
    photo: require("../../../assets/images/logements/logement-3.jpg"),
    couleurPhoto: "#E8DCC8",
  },
  {
    id: "b4",
    nom: "Studio Confort Cité-Cicam",
    type: "Studio",
    description: "À 8 min du Campus B ESSEC",
    prix: 45000,
    statut: "Occupé",
    equipements: { wifi: true, compteur: true, securite: true, meuble: true, forage: true },
    enLigne: false, // Déjà présent dans l'espace étudiant (données fictives)
    photo: require("../../../assets/images/logements/logement-4.jpg"),
    couleurPhoto: "#C8E8D0",
  },
  {
    id: "b5",
    nom: "Chambre Lumineuse, Ndokoti",
    type: "Chambre",
    description: "À 3 min du rond-point Ndokoti",
    prix: 25000,
    statut: "Libre",
    equipements: { wifi: false, compteur: true, securite: false, meuble: false, forage: true },
    enLigne: false, // Déjà présent dans l'espace étudiant (données fictives)
    photo: require("../../../assets/images/logements/logement-2.jpg"),
    couleurPhoto: "#D6E4F4",
  },
]; // Les cinq logements de « Mes logements (5 total) »

export const demandes: readonly Demande[] = [
  {
    id: "d1",
    etudiant: "Aïcha Diallo",
    telephone: "+237677123456",
    logement: "Studio Cité-Cicam #1",
    date: "Vendredi 15 Mars",
    creneau: "14:00 - 15:30",
    echeance: "18h",
    nouvelle: true,
    statut: "En attente",
  },
  {
    id: "d2",
    etudiant: "Paul Etoa",
    telephone: "+237690445566",
    logement: "Chambre Cosy, Bonamoussadi",
    date: "Samedi 16 Mars",
    creneau: "10:30 - 11:15",
    echeance: "20h",
    nouvelle: true,
    statut: "En attente",
  },
  {
    id: "d3",
    etudiant: "Marie Ngo",
    telephone: "+237699887766",
    logement: "Chambre Lumineuse, Ndokoti",
    date: "Lundi 18 Mars",
    creneau: "Matin (10h - 12h)",
    echeance: "demain",
    nouvelle: false,
    statut: "En attente",
  },
  {
    id: "d4",
    etudiant: "Kevin Mbarga",
    telephone: "+237655001122",
    logement: "Studio Confort Cité-Cicam",
    date: "Lundi 11 Mars",
    creneau: "16:00",
    echeance: "",
    nouvelle: false,
    statut: "Acceptée",
  },
]; // Demandes de visite reçues
