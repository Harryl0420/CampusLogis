// 450000 devient « 450k FCFA », 1200000 devient « 1,2M FCFA » : pour les petites cartes de chiffres
export function formaterMontantCourt(montant: number, unite = "FCFA"): string {
  if (montant >= 1000000) return `${(montant / 1000000).toFixed(1).replace(".", ",").replace(",0", "")}M ${unite}`; // Millions
  if (montant >= 1000) return `${Math.round(montant / 1000)}k ${unite}`; // Milliers
  return `${montant} ${unite}`; // Petits montants
}
