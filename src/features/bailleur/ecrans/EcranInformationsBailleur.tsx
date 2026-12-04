import { zodResolver } from "@hookform/resolvers/zod"; // Fait valider le formulaire par un schéma Zod
import { useRouter } from "expo-router"; // Hook de navigation d'Expo Router
import { Controller, useForm, useWatch } from "react-hook-form"; // Gestion du formulaire
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Switch, View } from "react-native"; // Composants et outils
import { Bouton } from "@/composants/Bouton"; // Bouton d'enregistrement
import { ChampFormulaire } from "@/composants/ChampFormulaire"; // Champ de saisie relié au formulaire
import { ChampSaisie } from "@/composants/ChampSaisie"; // Champ en lecture seule pour le numéro d'appel
import { Ecran } from "@/composants/Ecran"; // Cadre commun des écrans
import { Retour } from "@/composants/Retour"; // En-tête avec la flèche de retour
import { Texte } from "@/composants/Texte"; // Texte au style de la maquette
import { espacements, rayons, tailleTactileMin } from "@/theme/tokens"; // Mesures de la maquette
import { useTheme } from "@/theme/useTheme"; // Couleurs du mode actif
import { formaterTelephone } from "@/utils/formaterTelephone"; // "690112233" devient "6 90 11 22 33"
import { messageErreur } from "@/utils/messageErreur"; // Erreur de Supabase vers phrase lisible
import { nettoyerTelephone } from "@/utils/validation"; // Numéro sans espaces ni indicatif
import { useCompte, useModifierCompte } from "../hooks/useCompte"; // Compte lu et modifié sur le serveur
import { schemaCompteBailleur, type ValeursCompteBailleur } from "../schemas"; // Règles du formulaire et type des valeurs
import type { CompteBailleur } from "../types"; // Type du compte

// « Informations du compte » du bailleur : attend le compte du serveur, puis affiche le formulaire prérempli
export function EcranInformationsBailleur() {
  const { compte } = useCompte(); // Compte lu dans la table profils
  return (
    // La barre d'onglets reste visible : on est dans la pile de l'onglet Profil du bailleur
    <Ecran bords={["top"]}>
      <Retour titre="Informations du compte" />
      {compte ? (
        <FormulaireCompte compte={compte} /* Créé une fois le compte chargé : les champs démarrent préremplis */ />
      ) : (
        <Texte couleur="texteSecondaire" style={styles.attente}>
          Chargement du compte…
        </Texte>
      )}
    </Ecran>
  ); // Fin du rendu
}

// Nom, numéro WhatsApp (identique ou différent) et e-mail, enregistrés dans la table profils
function FormulaireCompte({ compte }: { compte: CompteBailleur }) {
  const router = useRouter(); // Objet de navigation
  const { palette } = useTheme(); // Palette claire ou sombre
  const modification = useModifierCompte(); // mutate pour enregistrer, isPending pendant l'envoi, error en cas d'échec
  const valeursDeDepart: ValeursCompteBailleur = {
    nom: compte.nom,
    memeNumero: compte.whatsapp === compte.telephone, // Interrupteur allumé si les deux numéros sont égaux
    whatsapp: compte.whatsapp === compte.telephone ? "" : formaterTelephone(compte.whatsapp), // Champ vide si même numéro
    email: compte.email,
  }; // Formulaire prérempli
  const { control, handleSubmit } = useForm({
    resolver: zodResolver(schemaCompteBailleur), // Validation par le schéma Zod
    defaultValues: valeursDeDepart, // Valeurs de départ
    mode: "onTouched", // Un champ est validé quand on le quitte, puis à chaque frappe
  });
  const memeNumero = useWatch({ control, name: "memeNumero" }); // Affiche ou cache le champ WhatsApp

  const enregistrer = () =>
    void handleSubmit((valeurs) =>
      modification.mutate(
        {
          nom: valeurs.nom,
          whatsapp: valeurs.memeNumero ? compte.telephone : nettoyerTelephone(valeurs.whatsapp), // Même numéro, ou celui saisi sans espaces
          email: valeurs.email,
        },
        {
          onSuccess: () =>
            Alert.alert("Coordonnées enregistrées", "Les étudiants utiliseront ces numéros pour vous contacter.", [
              { text: "OK", onPress: () => router.back() },
            ]),
        },
      ),
    )();

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.plein} /* Remonte le contenu au-dessus du clavier */
    >
      <ScrollView contentContainerStyle={styles.contenu} keyboardShouldPersistTaps="handled">
        <ChampFormulaire control={control} nom="nom" etiquette="Nom complet" icone="person-outline" obligatoire />
        <ChampSaisie
          etiquette="Numéro d'appel"
          indication="Numéro d'inscription"
          icone="call-outline"
          valeur={formaterTelephone(compte.telephone)} // Appelé par le bouton « Contacter » des étudiants
          editable={false} // Ne se modifie pas : c'est aussi l'identifiant du compte
        />
        <View style={[styles.carte, { backgroundColor: palette.surface, borderColor: palette.bordure }]}>
          <View style={styles.extensible}>
            <Texte>Même numéro pour WhatsApp</Texte>
            <Texte variante="legende" couleur="texteSecondaire">
              Désactivez pour indiquer un autre numéro WhatsApp
            </Texte>
          </View>
          <Controller
            control={control}
            name="memeNumero"
            render={({ field }) => (
              <View style={styles.interrupteur} /* Interrupteur centré */>
                <Switch
                  accessibilityLabel="Même numéro pour WhatsApp"
                  value={field.value}
                  onValueChange={field.onChange}
                  trackColor={{ false: palette.bordure, true: palette.primaire }}
                  thumbColor={palette.fond}
                />
              </View>
            )}
          />
        </View>
        {memeNumero ? null : (
          <ChampFormulaire
            control={control}
            nom="whatsapp"
            etiquette="Numéro WhatsApp"
            indication="Bouton « WhatsApp »"
            icone="logo-whatsapp"
            keyboardType="phone-pad"
            placeholder="677 00 00 00"
          />
        )}
        <ChampFormulaire
          control={control}
          nom="email"
          etiquette="Adresse e-mail"
          indication="Optionnel"
          icone="mail-outline"
          keyboardType="email-address"
          autoCapitalize="none"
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
  carte: {
    // Ligne « Même numéro pour WhatsApp »
    flexDirection: "row", // Textes puis interrupteur
    gap: espacements.s + espacements.xs, // 12 dp
    minHeight: tailleTactileMin + espacements.m, // 64 dp
    paddingHorizontal: espacements.m - 1, // Marge m moins le contour
    borderWidth: 1, // Contour
    borderRadius: rayons.moyen, // Rayon moyen
  }, // Fin de la ligne
  extensible: { flex: 1, justifyContent: "center" }, // Les textes prennent la place restante, centrés
  interrupteur: { justifyContent: "center" }, // Interrupteur au milieu de la hauteur
  bas: { paddingTop: espacements.s, paddingBottom: espacements.m }, // Air au-dessus de la barre d'onglets
  erreur: { paddingBottom: espacements.s }, // Écart entre le message et le bouton
  attente: { paddingTop: espacements.m }, // Air sous l'en-tête
}); // Fin des styles
