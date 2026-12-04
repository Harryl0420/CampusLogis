import { zodResolver } from "@hookform/resolvers/zod"; // Fait valider le formulaire par un schéma Zod
import { useRouter } from "expo-router"; // Hook de navigation d'Expo Router
import { Controller, useForm, useWatch } from "react-hook-form"; // Gestion du formulaire
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Switch, View } from "react-native"; // Composants et outils
import { Bouton } from "@/composants/Bouton"; // Bouton d'enregistrement
import { ChampFormulaire } from "@/composants/ChampFormulaire"; // Champ de saisie relié au formulaire
import { Ecran } from "@/composants/Ecran"; // Cadre commun des écrans
import { Retour } from "@/composants/Retour"; // En-tête avec la flèche de retour
import { Texte } from "@/composants/Texte"; // Texte au style de la maquette
import { compteBailleur, useCompteBailleur } from "@/hooks/useCompteBailleur"; // Coordonnées partagées avec l'espace étudiant
import { espacements, rayons, tailleTactileMin } from "@/theme/tokens"; // Mesures de la maquette
import { useTheme } from "@/theme/useTheme"; // Couleurs du mode actif
import { nettoyerTelephone } from "@/utils/validation"; // Compare deux numéros sans les espaces
import { schemaCompteBailleur, type ValeursCompteBailleur } from "../schemas"; // Règles du formulaire et type des valeurs

// « Informations du compte » du bailleur : nom, numéro d'appel, numéro WhatsApp (identique ou différent) et e-mail
export function EcranInformationsBailleur() {
  const router = useRouter(); // Objet de navigation
  const { palette } = useTheme(); // Palette claire ou sombre
  const compte = useCompteBailleur(); // Coordonnées actuelles
  const valeursDeDepart: ValeursCompteBailleur = {
    nom: compte.nom,
    telephone: compte.telephone,
    memeNumero: nettoyerTelephone(compte.whatsapp) === nettoyerTelephone(compte.telephone), // Interrupteur allumé si les deux numéros sont égaux
    whatsapp: compte.whatsapp,
    email: compte.email,
  }; // Formulaire prérempli
  const { control, handleSubmit } = useForm({
    // Le formulaire et ses outils
    resolver: zodResolver(schemaCompteBailleur), // Validation par le schéma Zod
    defaultValues: valeursDeDepart, // Valeurs de départ
    mode: "onTouched", // Un champ est validé quand on le quitte, puis à chaque frappe
  }); // Fin de useForm
  const memeNumero = useWatch({ control, name: "memeNumero" }); // Affiche ou cache le champ WhatsApp

  const enregistrer = () =>
    void handleSubmit((valeurs) => {
      // Données valides : les étudiants appelleront et écriront sur ces numéros
      compteBailleur.changer({
        nom: valeurs.nom,
        telephone: valeurs.telephone,
        whatsapp: valeurs.memeNumero ? valeurs.telephone : valeurs.whatsapp, // Même numéro, ou celui saisi
        email: valeurs.email,
      });
      Alert.alert("Coordonnées enregistrées", "Les étudiants utiliseront ces numéros pour vous contacter.", [
        { text: "OK", onPress: () => router.back() },
      ]);
    })();

  return (
    // La barre d'onglets reste visible : on est dans la pile de l'onglet Profil du bailleur
    <Ecran bords={["top"]}>
      <Retour titre="Informations du compte" />
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.plein} /* Remonte le contenu au-dessus du clavier */
      >
        <ScrollView contentContainerStyle={styles.contenu} keyboardShouldPersistTaps="handled">
          <ChampFormulaire control={control} nom="nom" etiquette="Nom complet" icone="person-outline" obligatoire />
          <ChampFormulaire
            control={control}
            nom="telephone"
            etiquette="Numéro d'appel"
            indication="Bouton « Contacter »"
            icone="call-outline"
            keyboardType="phone-pad"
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
          <Bouton libelle="Enregistrer" icone="checkmark" positionIcone="debut" onPress={enregistrer} />
        </View>
      </KeyboardAvoidingView>
    </Ecran>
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
}); // Fin des styles
