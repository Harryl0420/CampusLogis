import { Ionicons } from "@expo/vector-icons"; // Icônes Ionicons
import { useState } from "react"; // État local : question ouverte ou fermée
import { Pressable, StyleSheet, View } from "react-native"; // Zone touchable, conteneur et outils
import { Texte } from "@/composants/Texte"; // Texte au style de la maquette
import { espacements, tailleTactileMin } from "@/theme/tokens"; // Mesures de la maquette
import { useTheme } from "@/theme/useTheme"; // Couleurs du mode actif

type Props = {
  // Props d'une question
  question: string; // Texte de la question
  reponse: string; // Texte affiché quand la question est ouverte
  separateur?: boolean; // Trait sous la question
}; // Fin des props

// Question de l'écran Aide : un toucher l'ouvre ou la referme
export function QuestionFaq({ question, reponse, separateur = true }: Props) {
  const { palette } = useTheme(); // Palette claire ou sombre
  const [ouverte, setOuverte] = useState(false); // Fermée au départ
  return (
    // Question, puis réponse si ouverte
    <View style={separateur ? { borderBottomWidth: 1, borderBottomColor: palette.bordure } : null}>
      <Pressable
        accessibilityRole="button" // Annoncée comme un bouton
        accessibilityState={{ expanded: ouverte }} // Le lecteur d'écran dit si elle est ouverte
        onPress={() => setOuverte((actuelle) => !actuelle)} // Ouvre ou referme
        style={styles.question}
      >
        <Texte style={styles.extensible}>{question}</Texte>
        <Ionicons name={ouverte ? "chevron-up" : "chevron-down"} size={18} color={palette.texteSecondaire} />
      </Pressable>
      {ouverte ? (
        <Texte variante="legende" couleur="texteSecondaire" style={styles.reponse}>
          {reponse}
        </Texte>
      ) : null}
    </View>
  ); // Fin du rendu
}

const styles = StyleSheet.create({
  // Styles créés une seule fois
  question: {
    flexDirection: "row",
    alignItems: "center",
    gap: espacements.s,
    minHeight: tailleTactileMin + espacements.s,
  }, // 56 dp
  extensible: { flex: 1 }, // Le texte prend la place restante
  reponse: { paddingBottom: espacements.m }, // Air sous la réponse
}); // Fin des styles
