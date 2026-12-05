import { nettoyerTelephone } from "@/utils/validation"; // Retire les espaces et l'indicatif +237

// L'application identifie les utilisateurs par leur numéro de téléphone, mais Supabase exige un e-mail ou un SMS.
// Les SMS sont payants : on construit donc un e-mail technique à partir du numéro. L'utilisateur ne le voit jamais.
// Aucun message n'est envoyé à cette adresse, car l'option « Confirm email » est désactivée dans le projet Supabase.
const DOMAINE_TECHNIQUE = "campuslogis.app"; // Domaine propre à l'application ; jamais example.com ni test.com, que Supabase refuse

export function chiffresTelephone(telephone: string): string {
  // "+237 6 77 12 34 56" devient "677123456" : la forme enregistrée dans la table profils
  return nettoyerTelephone(telephone).replace(/\D/g, ""); // Sans indicatif, sans espaces ni autres caractères
}

export function emailTechnique(telephone: string): string {
  // "6 77 12 34 56" devient "677123456@campuslogis.app" : le même numéro donne toujours le même e-mail
  return `${chiffresTelephone(telephone)}@${DOMAINE_TECHNIQUE}`; // Adresse unique par numéro
}
