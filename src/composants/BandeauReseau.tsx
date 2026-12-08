import { Ionicons } from "@expo/vector-icons"; // Jeu d'icônes Ionicons, inclus dans Expo
import { useEffect } from "react"; // Effet après l'affichage
import { StyleSheet } from "react-native"; // Outils de style
import Animated, {
  cancelAnimation,
  FadeInUp,
  FadeOutUp,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from "react-native-reanimated"; // Animations exécutées sur le fil de l'interface (séance 6)
import { Texte } from "./Texte"; // Texte au style de la maquette
import { espacements, rayons } from "@/theme/tokens"; // Mesures de la maquette
import { useTheme } from "@/theme/useTheme"; // Couleurs du mode actif

type Props = {
  // Ce que le bandeau doit savoir
  enLigne: boolean; // Le téléphone est-il connecté ?
  enAttente?: number; // Nombre de publications faites hors ligne et pas encore envoyées (écrans du bailleur)
}; // Fin des props

function texteBandeau(enLigne: boolean, enAttente: number): string {
  // Le message, selon la situation
  const publications = enAttente > 1 ? `${enAttente} publications` : "1 publication"; // Accord du pluriel
  if (!enLigne && enAttente === 0) return "Hors ligne : affichage des dernières données reçues."; // Rien en attente
  if (!enLigne) return `Hors ligne : ${publications} en attente d'envoi.`; // Des actions attendent le réseau
  return `Envoi de ${publications} en attente…`; // Le réseau est revenu : la file part
}

// Bandeau de l'état du réseau : visible seulement hors ligne ou pendant l'envoi de la file d'attente (séance 6)
export function BandeauReseau({ enLigne, enAttente = 0 }: Props) {
  // Composant d'affichage pur : les données viennent de l'écran ; sans enAttente, il compte 0
  const { palette } = useTheme(); // Palette claire ou sombre
  const echelle = useSharedValue(1); // Valeur animée : taille de l'icône, 1 = taille normale
  useEffect(() => {
    // Chaque fois que le nombre d'actions en attente change
    if (enAttente > 0) echelle.set(withSequence(withTiming(1.3, { duration: 150 }), withTiming(1, { duration: 150 }))); // L'icône grossit puis revient : une pulsation de 300 ms ; set() plutôt que .value, compatible avec React Compiler
    return () => cancelAnimation(echelle); // Nettoyage : une pulsation en cours s'arrête si le nombre change encore ou si le bandeau disparaît
  }, [enAttente, echelle]); // Dépendances de l'effet
  const styleIcone = useAnimatedStyle(() => ({ transform: [{ scale: echelle.get() }] })); // Style recalculé sur le fil de l'interface à chaque image
  if (enLigne && enAttente === 0) return null; // Tout va bien : pas de bandeau (l'animation de sortie se joue)
  return (
    // Le bandeau glisse depuis le haut en apparaissant, et repart vers le haut en disparaissant
    <Animated.View
      entering={FadeInUp.duration(250)} // Animation d'entrée : fondu en montant, 250 ms
      exiting={FadeOutUp.duration(250)} // Animation de sortie : fondu vers le haut, 250 ms
      style={[styles.bandeau, { backgroundColor: palette.surface, borderColor: palette.bordure }]} // Mêmes couleurs que les cartes, dans les deux modes
      accessibilityLiveRegion="polite" // Android : le lecteur d'écran annonce le changement de message
    >
      <Animated.View style={styleIcone} /* L'icône pulse quand une publication est ajoutée */>
        <Ionicons
          name={enLigne ? "cloud-upload-outline" : "cloud-offline-outline"}
          size={20}
          color={palette.texteSecondaire}
        />
      </Animated.View>
      <Texte variante="legende" couleur="texteSecondaire" style={styles.texte}>
        {texteBandeau(enLigne, enAttente)}
      </Texte>
    </Animated.View>
  ); // Fin du rendu
}

const styles = StyleSheet.create({
  // Styles créés une seule fois
  bandeau: {
    // Le cadre du bandeau
    flexDirection: "row", // Icône puis texte
    alignItems: "center", // Centrés verticalement
    gap: espacements.s, // Écart s entre l'icône et le texte
    paddingHorizontal: espacements.m - 1, // Marge m moins le contour
    paddingVertical: espacements.s - 1, // Marge s moins le contour
    borderWidth: 1, // Contour de 1, comme la Carte
    borderRadius: rayons.moyen, // Rayon moyen
  }, // Fin du bandeau
  texte: { flex: 1 }, // Le texte prend la place restante et passe à la ligne si besoin
}); // Fin des styles
