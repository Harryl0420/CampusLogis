// Outils de date partagés : la saisie se fait au format JJ/MM/AAAA, l'affichage en toutes lettres

const jours = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"]; // getDay() : 0 = dimanche
const mois = [
  "janvier",
  "février",
  "mars",
  "avril",
  "mai",
  "juin",
  "juillet",
  "août",
  "septembre",
  "octobre",
  "novembre",
  "décembre",
]; // getMonth() : 0 = janvier

// Transforme « 25/11/2026 » en date, ou null si le jour n'existe pas (31/02/2026 par exemple)
export function lireDate(texte: string): Date | null {
  const [j, m, a] = texte.split("/").map(Number); // Trois nombres : jour, mois, année
  const date = new Date(a, m - 1, j); // En JavaScript, janvier est le mois 0
  const existe = date.getFullYear() === a && date.getMonth() === m - 1 && date.getDate() === j; // Le 31/02 deviendrait le 03/03 : on le refuse
  return existe ? date : null; // La date, ou null
}

// « 25/11/2026 » devient « Mercredi 25 novembre 2026 » ; un texte illisible est rendu tel quel
export function formaterDateLongue(texte: string): string {
  const date = lireDate(texte); // Date lue
  if (!date) return texte; // Rien à mettre en forme
  return `${jours[date.getDay()]} ${date.getDate()} ${mois[date.getMonth()]} ${date.getFullYear()}`; // Jour, numéro, mois, année
}

// Date du serveur « 2026-12-15 » vers « Mardi 15 décembre » (sans l'année : les visites sont proches)
export function formaterDateCourte(iso: string): string {
  const [a, m, j] = iso.slice(0, 10).split("-").map(Number); // Année, mois, jour
  const date = new Date(a, m - 1, j); // Date locale, sans décalage horaire
  if (Number.isNaN(date.getTime())) return iso; // Format inattendu : affiché tel quel
  return `${jours[date.getDay()]} ${date.getDate()} ${mois[date.getMonth()]}`; // Jour, numéro, mois
}

// Nombre de jours entre aujourd'hui et une date du serveur : 0 aujourd'hui, 1 demain, -1 hier
export function joursAvant(iso: string): number {
  const [a, m, j] = iso.slice(0, 10).split("-").map(Number); // Année, mois, jour
  const cible = new Date(a, m - 1, j).getTime(); // Minuit du jour de la visite
  const maintenant = new Date(); // Aujourd'hui
  const aujourdhui = new Date(maintenant.getFullYear(), maintenant.getMonth(), maintenant.getDate()).getTime(); // Minuit aujourd'hui
  return Math.round((cible - aujourdhui) / 86400000); // 86 400 000 ms = un jour
}

// « 25/12/2026 » (saisie du Formulaire) devient « 2026-12-25 » (format des dates de la base)
export function versDateIso(texte: string): string {
  const [j, m, a] = texte.split("/"); // Jour, mois, année
  return `${a}-${m.padStart(2, "0")}-${j.padStart(2, "0")}`; // Année-mois-jour, sur deux chiffres
}
