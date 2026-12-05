import { Ionicons } from "@expo/vector-icons"; // Icônes Ionicons
import { Linking, StyleSheet, View } from "react-native"; // Liens externes, conteneur et outils
import { Badge } from "@/composants/Badge"; // Statut de la demande
import { Bouton } from "@/composants/Bouton"; // Confirmer, Refuser, Appeler, Effectuée
import { Texte } from "@/composants/Texte"; // Texte au style de la maquette
import { espacements, rayons } from "@/theme/tokens"; // Mesures de la maquette
import { useTheme } from "@/theme/useTheme"; // Couleurs du mode actif
import type { Demande, StatutDemande } from "../types"; // Types de la fonctionnalité

type Props = {
  // Props de la carte
  demande: Demande; // La demande reçue
  surReponse: (statut: StatutDemande) => void; // Confirmer, refuser ou marquer comme effectuée
}; // Fin des props

// Carte d'une demande de visite reçue : étudiant, logement, date, puis les boutons de réponse
export function CarteDemande({ demande, surReponse }: Props) {
  const { palette } = useTheme(); // Palette claire ou sombre
  const enAttente = demande.statut === "En attente"; // Les boutons de réponse n'existent que pour une demande en attente
  return (
    // Cadre surface
    <View style={[styles.carte, { backgroundColor: palette.surface, borderColor: palette.bordure }]}>
      <View style={styles.entete}>
        <View style={styles.extensible}>
          <Texte variante="libelle">{demande.etudiant}</Texte>
          <Texte variante="legende" couleur="texteSecondaire">
            {demande.logement}
          </Texte>
        </View>
        <Badge
          libelle={demande.statut}
          icone={demande.statut === "Confirmée" ? "checkmark-circle" : undefined}
          ton={demande.statut === "Refusée" || demande.statut === "Effectuée" ? "neutre" : "teinte"}
        />
      </View>
      <View style={styles.ligne}>
        <Ionicons name="calendar-outline" size={14} color={palette.primaire} />
        <Texte variante="legende">{`${demande.date} • ${demande.creneau}`}</Texte>
      </View>
      {enAttente ? (
        <View style={styles.actions}>
          <View style={styles.extensible}>
            <Bouton libelle="Refuser" type="secondaire" onPress={() => surReponse("Refusée")} />
          </View>
          <View style={styles.extensible}>
            <Bouton
              libelle="Confirmer"
              icone="checkmark"
              positionIcone="debut"
              onPress={() => surReponse("Confirmée")}
            />
          </View>
        </View>
      ) : demande.statut === "Confirmée" ? (
        <View style={styles.actions} /* Joindre l'étudiant, puis noter la visite comme faite */>
          <View style={styles.extensible}>
            <Bouton
              libelle="Appeler"
              type="secondaire"
              icone="call-outline"
              positionIcone="debut"
              onPress={() => void Linking.openURL(`tel:+237${demande.telephone}`)} // Numéro d'inscription de l'étudiant
            />
          </View>
          <View style={styles.extensible}>
            <Bouton
              libelle="Effectuée"
              icone="checkmark-done"
              positionIcone="debut"
              onPress={() => surReponse("Effectuée")} // L'étudiant verra « Déposer dossier »
            />
          </View>
        </View>
      ) : null}
    </View>
  ); // Fin du rendu
}

const styles = StyleSheet.create({
  // Styles créés une seule fois
  carte: {
    // Le cadre de la carte
    gap: espacements.s + espacements.xs, // 12 dp
    padding: espacements.m - 1, // Marge m moins le contour
    borderWidth: 1, // Contour de 1
    borderRadius: rayons.moyen, // Rayon moyen
  }, // Fin de la carte
  entete: { flexDirection: "row", alignItems: "flex-start", gap: espacements.s }, // Textes puis statut
  extensible: { flex: 1 }, // Prend la place restante
  ligne: { flexDirection: "row", alignItems: "center", gap: espacements.xs }, // Icône puis texte
  actions: { flexDirection: "row", gap: espacements.s }, // Deux boutons
}); // Fin des styles
