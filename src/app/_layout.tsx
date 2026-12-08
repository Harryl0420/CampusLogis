import { Roboto_400Regular } from "@expo-google-fonts/roboto/400Regular"; // Fichier de la police Roboto Regular
import { Roboto_600SemiBold } from "@expo-google-fonts/roboto/600SemiBold"; // Roboto SemiBold
import { Roboto_700Bold } from "@expo-google-fonts/roboto/700Bold"; // Roboto Bold
import { PersistQueryClientProvider } from "@tanstack/react-query-persist-client"; // Comme QueryClientProvider, et enregistre le cache sur le téléphone (séance 6)
import { useFonts } from "expo-font"; // Hook de chargement des polices
import { Stack, useRouter, useSegments } from "expo-router"; // Pile d'écrans, navigation et adresse actuelle
import * as SplashScreen from "expo-splash-screen"; // Écran de démarrage
import { StatusBar } from "expo-status-bar"; // Barre d'état du téléphone
import { useEffect, useRef } from "react"; // Effet de bord, et valeur gardée d'un affichage à l'autre
import { demarrerSynchronisation } from "@/services/fileAttente"; // Envoi automatique des actions faites hors ligne (séance 6)
import { clientRequetes, persisteur, UNE_JOURNEE } from "@/services/requetes"; // Le cache des données du serveur et son persisteur
import { roleDe, suivreSession, useSession } from "@/services/session"; // Session partagée, rôle et abonnement à ses changements
import { useTheme } from "@/theme/useTheme"; // Couleurs du mode actif

SplashScreen.preventAutoHideAsync(); // Garde l'écran de démarrage affiché tant que les polices et la session ne sont pas prêtes

// Layout racine : la pile principale, protégée depuis la séance 5
// Sans session, seul le groupe (auth) existe ; avec une session, seul l'espace du rôle de l'utilisateur existe
export default function RacineLayout() {
  // Expo Router utilise l'export par défaut de ce fichier
  const { mode, palette } = useTheme(); // Mode actif et palette
  const [policesChargees, erreurPolices] = useFonts({ Roboto_400Regular, Roboto_600SemiBold, Roboto_700Bold }); // Charge les trois graisses
  const session = useSession((etat) => etat.session); // Session ouverte, ou null
  const sessionPrete = useSession((etat) => etat.pret); // Vrai quand la session enregistrée a été relue
  const role = useSession((etat) => roleDe(etat.utilisateur)); // « etudiant », « bailleur », ou null sans session
  const policesPretes = policesChargees || erreurPolices !== null; // Polices chargées, ou échec : on continue avec la police du système
  const segments = useSegments(); // Morceaux de l'adresse actuelle : ["(onglets)", "accueil"], ["bailleur", "biens"]...
  const router = useRouter(); // Objet de navigation
  const groupe: string | undefined = segments[0]; // Premier morceau : le groupe ou le dossier affiché

  useEffect(() => suivreSession(), []); // Abonnement aux changements de session au montage ; la fonction renvoyée l'arrête au démontage
  useEffect(() => demarrerSynchronisation(), []); // La file d'attente part au lancement, au retour du réseau et à chaque connexion (séance 6)
  const dernierUtilisateur = useRef<string | null>(null); // Identifiant du dernier utilisateur vu : détecte une nouvelle connexion
  const accueilAOuvrir = useRef(false); // Vrai juste après une connexion : il faudra ouvrir l'accueil du rôle
  useEffect(() => {
    // À chaque connexion, on ouvre l'accueil du rôle, et pas le dernier onglet affiché avant la déconnexion
    if (!sessionPrete) return; // La session enregistrée n'a pas encore été relue
    const id = session ? session.user.id : null; // Utilisateur connecté, ou null
    if (id !== null && id !== dernierUtilisateur.current) accueilAOuvrir.current = true; // Quelqu'un vient de se connecter
    dernierUtilisateur.current = id; // On s'en souvient pour la prochaine fois
    if (!session || !role) {
      accueilAOuvrir.current = false; // Personne de connecté : rien à ouvrir
      return;
    }
    const accueil = role === "bailleur" ? "/bailleur/tableau-de-bord" : "/accueil"; // Accueil du rôle
    const dansSonEspace =
      role === "bailleur"
        ? groupe === "bailleur"
        : groupe === "(onglets)" || groupe === "demande" || groupe === "paiement"; // L'espace du rôle est-il affiché ?
    if (!dansSonEspace || accueilAOuvrir.current) {
      // Hors de son espace (adresse « / »), ou juste après la connexion
      accueilAOuvrir.current = false; // Une seule redirection par connexion
      setTimeout(() => router.replace(accueil), 0); // Au tour suivant : la barre d'onglets est alors prête à recevoir la navigation
    }
  }, [sessionPrete, session, role, groupe, router]); // Se relance à chaque changement de session ou d'adresse

  useEffect(() => {
    // S'exécute après l'affichage, puis à chaque changement des dépendances
    if (policesPretes && sessionPrete) SplashScreen.hideAsync(); // Tout est prêt : on retire l'écran de démarrage
  }, [policesPretes, sessionPrete]); // L'effet se relance quand l'une d'elles change

  if (!policesPretes || !sessionPrete) return null; // Rien à afficher tant que le chargement n'est pas terminé

  return (
    // Le Provider entoure toute l'application : chaque écran peut utiliser useQuery et useMutation
    <PersistQueryClientProvider
      client={clientRequetes}
      persistOptions={{
        persister: persisteur,
        maxAge: UNE_JOURNEE,
      }} /* Le cache est relu au lancement, puis enregistré à chaque changement */
    >
      <StatusBar
        style={mode === "sombre" ? "light" : "dark"} /* Icônes claires en mode sombre, foncées en mode clair */
      />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: palette.fond },
        }} /* Pas d'en-tête : chaque écran a son titre */
      >
        <Stack.Protected guard={!session} /* Accessible seulement sans session */>
          <Stack.Screen name="(auth)" /* Groupe Bienvenue, Connexion, Inscription : sa propre pile */ />
        </Stack.Protected>
        <Stack.Protected guard={role === "etudiant"} /* Accessible seulement à un étudiant connecté */>
          <Stack.Screen name="(onglets)" /* Groupe des onglets de l'étudiant */ />
          <Stack.Screen name="demande/[id]" /* Formulaire de demande de visite, par-dessus les onglets */ />
          <Stack.Screen name="paiement/[id]" /* Paiement, par-dessus les onglets */ />
        </Stack.Protected>
        <Stack.Protected guard={role === "bailleur"} /* Accessible seulement à un bailleur connecté */>
          <Stack.Screen name="bailleur" /* Espace bailleur, avec sa propre barre d'onglets */ />
        </Stack.Protected>
      </Stack>
    </PersistQueryClientProvider>
  ); // Fin du rendu
}
