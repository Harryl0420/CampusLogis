// Transforme une erreur de Supabase (authentification ou base de données) en phrase compréhensible par l'utilisateur
const MESSAGES: Record<string, string> = {
  // Code d'erreur renvoyé par Supabase vers message affiché
  invalid_credentials: "Numéro ou mot de passe incorrect.", // Connexion refusée
  user_already_exists: "Un compte existe déjà avec ce numéro. Connectez-vous.", // Inscription en double
  weak_password: "Mot de passe trop faible : choisissez-en un plus long.", // Règle de mot de passe du projet
  over_request_rate_limit: "Trop de tentatives. Patientez quelques minutes.", // Limite de Supabase
  email_address_invalid: "Inscription refusée par le serveur : vérifiez la configuration du projet Supabase.", // Domaine technique refusé
  signup_disabled: "Les inscriptions sont fermées sur ce projet.", // Réglage « Allow new users to sign up » désactivé
  "42501": "Action non autorisée pour votre compte.", // Refus d'une politique RLS (par exemple un étudiant qui publie un logement)
}; // Fin des messages

// Vrai si l'erreur vient d'une absence de réseau : la requête n'a pas pu atteindre le serveur (séance 6)
export function estErreurReseau(erreur: unknown): boolean {
  // Utilisée par la file d'attente, le dépôt du bailleur et messageErreur
  if (!erreur || typeof erreur !== "object") return false; // Rien d'exploitable
  const { message } = erreur as { message?: unknown }; // fetch échoue avec « Network request failed »
  return typeof message === "string" && /network|fetch/i.test(message); // Même règle qu'à la séance 5
}

export function messageErreur(erreur: unknown): string {
  // Accepte n'importe quelle erreur, renvoie toujours un texte
  if (!erreur || typeof erreur !== "object") return "Une erreur inattendue est survenue."; // Rien d'exploitable
  const { code } = erreur as { code?: unknown }; // Les erreurs de Supabase ont un code
  if (typeof code === "string" && MESSAGES[code]) return MESSAGES[code]; // Code connu : message dédié
  if (estErreurReseau(erreur)) return "Pas de connexion au serveur. Vérifiez votre connexion internet."; // Réseau coupé
  return "Une erreur est survenue. Réessayez."; // Cas non prévu
}
