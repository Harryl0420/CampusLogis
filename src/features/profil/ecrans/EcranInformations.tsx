import { zodResolver } from "@hookform/resolvers/zod"; // Fait valider le formulaire par un schéma Zod
import { useRouter } from "expo-router"; // Hook de navigation d'Expo Router
import { useForm } from "react-hook-form"; // Gestion du formulaire
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from "react-native"; // Composants et outils
import { Bouton } from "@/composants/Bouton"; // Composant Bouton
import { ChampFormulaire } from "@/composants/ChampFormulaire"; // Champ de saisie relié au formulaire
import { Ecran } from "@/composants/Ecran"; // Cadre commun des écrans
import { Retour } from "@/composants/Retour"; // En-tête avec la flèche de retour
import { espacements } from "@/theme/tokens"; // Mesures de la maquette
import { reglageUtilisateur } from "../reglages"; // Utilisateur partagé avec l'écran Profil
import { schemaInformations, type ValeursInformations } from "../schemas"; // Règles du formulaire et type des valeurs

// Calcule les initiales de l'avatar : « Aïcha Diallo » donne « AD »
function initialesDe(nom: string): string {
  return nom
    .split(/\s+/) // Les mots du nom
    .filter(Boolean) // Sans mots vides
    .slice(0, 2) // Les deux premiers
    .map((mot) => mot[0].toUpperCase()) // Première lettre en majuscule
    .join(""); // Collées
}

// Écran « Informations du compte » : formulaire prérempli, validé avec React Hook Form et Zod
export function EcranInformations() {
  const router = useRouter(); // Objet de navigation
  const utilisateur = reglageUtilisateur.useValeur(); // Valeurs actuelles
  const valeursDeDepart: ValeursInformations = {
    nom: utilisateur.nom,
    telephone: utilisateur.telephone,
    email: utilisateur.email,
    etablissement: utilisateur.etablissement,
  }; // Le formulaire s'ouvre avec les informations actuelles
  const { control, handleSubmit } = useForm({
    // Le formulaire et ses outils
    resolver: zodResolver(schemaInformations), // Validation par le schéma Zod
    defaultValues: valeursDeDepart, // Champs préremplis
    mode: "onTouched", // Un champ est validé quand on le quitte, puis à chaque frappe
  }); // Fin de useForm

  const enregistrer = () =>
    void handleSubmit((valeurs) => {
      // Données valides : on met à jour l'utilisateur partagé, puis on revient au Profil
      reglageUtilisateur.changer({ ...utilisateur, ...valeurs, initiales: initialesDe(valeurs.nom) }); // L'envoi au serveur arrive à la séance 5
      Alert.alert("Informations enregistrées", "Votre profil est à jour.", [
        { text: "OK", onPress: () => router.back() },
      ]);
    })();

  return (
    // La barre d'onglets reste visible : on est dans la pile de l'onglet Profil
    <Ecran bords={["top"]}>
      <Retour titre="Informations du compte" />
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
          <ChampFormulaire
            control={control}
            nom="telephone"
            etiquette="Numéro de téléphone"
            icone="call-outline"
            keyboardType="phone-pad"
            obligatoire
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
  bas: { paddingTop: espacements.s, paddingBottom: espacements.m }, // Air au-dessus de la barre d'onglets
}); // Fin des styles
