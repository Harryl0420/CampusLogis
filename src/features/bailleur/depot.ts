import { demandes, logements, profil } from "./donnees"; // Données fictives
import type { Demande, LogementBailleur, ProfilBailleur } from "./types"; // Types de la fonctionnalité

// Le dépôt du bailleur : seul fichier qui sait d'où viennent ses données ; il changera à la séance 5
export function lireProfilBailleur(): ProfilBailleur {
  // Le bailleur connecté
  return profil;
}

export function listerLogementsBailleur(): readonly LogementBailleur[] {
  // Les logements publiés par le bailleur
  return logements;
}

export function listerDemandes(): readonly Demande[] {
  // Les demandes de visite reçues
  return demandes;
}
