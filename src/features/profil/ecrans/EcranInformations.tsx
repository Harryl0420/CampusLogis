import { zodResolver } from "@hookform/resolvers/zod"; // Fait valider le formulaire par un schéma Zod
import { useRouter } from "expo-router"; // Hook de navigation d'Expo Router
import { useForm } from "react-hook-form"; // Gestion du formulaire
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from "react-native"; // Composants et outils
import { Bouton } from "@/composants/Bouton"; // Composant Bouton
import { ChampFormulaire } from "@/composants/ChampFormulaire"; // Champ de saisie relié au formulaire
import { ChampSaisie } from "@/composants/ChampSaisie"; // Champ en lecture seule pour le numéro
import { Ecran } from "@/composants/Ecran"; // Cadre commun des écrans
import { Retour } from "@/composants/Retour"; // En-tête avec la flèche de retour
import { Texte } from "@/composants/Texte"; // Texte au style de la maquette
import { espacements } from "@/theme/tokens"; // Mesures de la maquette
import { formaterTelephone } from "@/utils/formaterTelephone"; // "677123456" devient "6 77 12 34 56"
import { messageErreur } from "@/utils/messageErreur"; // Erreur de Supabase vers phrase lisible
import { useModifierProfil, useProfil } from "../hooks/useProfil"; // Profil lu et modifié sur le serveur
import { schemaInformations, type ValeursInformations } from "../schemas"; // Règles du formulaire et type des valeurs
import type { Profil } from "../types"; // Type du profil

// Écran « Informations du compte » : attend le profil du serveur, puis affiche le formulaire prérempli
export function EcranInformations() {
  const { profil } = useProfil(); // Profil lu dans la table profils
  return (
    // La barre d'onglets reste visible : on est dans la pile de l'onglet Profil
    <Ecran bords={["top"]}>
      <Retour titre="Informations du compte" />
      {profil ? (
        <FormulaireInformations
          profil={profil} /* Créé une fois le profil chargé : les champs démarrent préremplis */
        />
      ) : (
        <Texte couleur="texteSecondaire" style={styles.attente}>
          Chargement du profil…
        </Texte>
      )}
    </Ecran>
  ); // Fin du rendu
}

// Le formulaire, validé avec React Hook Form et Zod, puis enregistré dans la table profils
function FormulaireInformations({ profil }: { profil: Profil }) {
  const router = useRouter(); // Objet de navigation
  const modification = useModifierProfil(); // mutate pour enregistrer, isPending pendant l'envoi, error en cas d'échec
  const valeursDeDepart: ValeursInformations = {
    nom: profil.nom,
    email: profil.email,
    etablissement: profil.etablissement,
  }; // Le formulaire s'ouvre avec les informations du serveur
  const { control, handleSubmit } = useForm({
    resolver: zodResolver(schemaInformations), // Validation par le schéma Zod
    defaultValues: valeursDeDepart, // Champs préremplis
    mode: "onTouched", // Un champ est validé quand on le quitte, puis à chaque frappe
  });

  const enregistrer = () =>
    void handleSubmit((valeurs) =>
      modification.mutate(valeurs, {
        // Données valides : envoi à Supabase, puis retour au Profil
        onSuccess: () =>
          Alert.alert("Informations enregistrées", "Votre profil est à jour.", [
            { text: "OK", onPress: () => router.back() },
          ]),
      }),
    )();

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.plein} /* Remonte le contenu au-dessus du clavier */
    >
      <ScrollView contentContainerStyle={styles.contenu} keyboardShouldPersistTaps="handled">
        <ChampFormulaire
          control={control}
          nom="nom"
          etiquette="Nom complet"
          icone="person-outline"
          autoCapitalize="words"
          obligatoire
        />
        <ChampSaisie
          etiquette="Numéro de téléphone"
          indication="Sert à la connexion"
          icone="call-outline"
          valeur={formaterTelephone(profil.telephone)} // Numéro d'inscription
          editable={false} // Ne se modifie pas : c'est l'identifiant du compte
        />
        <ChampFormulaire
          control={control}
          nom="email"
          etiquette="Adresse e-mail"
          icone="mail-outline"
          keyboardType="email-address"
          autoCapitalize="none"
          indication="Optionnel"
          placeholder="aicha@exemple.cm"
        />
        <ChampFormulaire
          control={control}
          nom="etablissement"
          etiquette="Université ou école"
          icone="school-outline"
          obligatoire
          placeholder="Université de Douala"
        />
      </ScrollView>
      <View style={styles.bas} /* Bouton dans la zone du pouce */>
        {modification.error ? (
          <Texte variante="legende" couleur="erreur" style={styles.erreur}>
            {messageErreur(modification.error)}
          </Texte>
        ) : null}
        <Bouton
          libelle="Enregistrer"
          icone="checkmark"
          positionIcone="debut"
          etat={modification.isPending ? "desactive" : "normal"} // Pas de double envoi
          onPress={enregistrer}
        />
      </View>
    </KeyboardAvoidingView>
  ); // Fin du rendu
}

const styles = StyleSheet.create({
  // Styles créés une seule fois
  plein: { flex: 1 }, // Toute la hauteur sous l'en-tête
  contenu: { gap: espacements.m, paddingTop: espacements.m, paddingBottom: espacements.m }, // Pile du formulaire
  bas: { paddingTop: espacements.s, paddingBottom: espacements.m }, // Air au-dessus de la barre d'onglets
  erreur: { paddingBottom: espacements.s }, // Écart entre le message et le bouton
  attente: { paddingTop: espacements.m }, // Air sous l'en-tête
}); // Fin des styles
