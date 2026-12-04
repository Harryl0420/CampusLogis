import { Linking } from "react-native"; // Ouvre une adresse dans une autre application

// Ouvre l'application de cartes (Google Maps ou Plans) sur un lieu, par exemple « Campus B ESSEC, Douala »
// La carte intégrée à CampusLogis arrive à la séance 7 ; d'ici là, on confie l'itinéraire à l'application du téléphone
export function ouvrirCarte(lieu: string) {
  const adresse = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lieu)}`; // Recherche du lieu
  void Linking.openURL(adresse); // void : on n'attend pas l'ouverture
}
