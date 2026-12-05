// Initiales de l'avatar : « Aïcha Diallo » donne « AD », « M. Emmanuel K. » donne « EK »
export function initiales(nom: string): string {
  return nom
    .replace(/^(M\.|Mme|Mlle)\s+/, "") // Sans la civilité
    .split(/\s+/) // Les mots du nom
    .filter(Boolean) // Sans mots vides
    .slice(0, 2) // Les deux premiers
    .map((mot) => mot.charAt(0).toUpperCase()) // Première lettre en majuscule
    .join(""); // Collées
}
