import { zodResolver } from "@hookform/resolvers/zod"; // Fait valider le formulaire par un schéma Zod
import { useLocalSearchParams, useRouter } from "expo-router"; // Paramètres de l'adresse et navigation
import { Controller, useForm } from "react-hook-form"; // Gestion du formulaire
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from "react-native"; // Composants et outils
import { Bouton } from "@/composants/Bouton"; // Bouton d'enregistrement
import { ChampFormulaire } from "@/composants/ChampFormulaire"; // Champ de saisie relié au formulaire
import { Ecran } from "@/composants/Ecran"; // Cadre commun des écrans
import { Retour } from "@/composants/Retour"; // En-tête avec la flèche de retour
import { Texte } from "@/composants/Texte"; // Texte au style de la maquette
import { polices } from "@/theme/polices"; // Graisse des textes en gras
import { espacements, rayons, tailleTactileMin } from "@/theme/tokens"; // Mesures de la maquette
import { useTheme } from "@/theme/useTheme"; // Couleurs du mode actif
import { LigneEquipement } from "../composants/LigneEquipement"; // Équipement avec interrupteur
import { equipementsProposes, typesBien } from "../constantes"; // Types et équipements prédéfinis
import { useBiens } from "../hooks/useBiens"; // Biens partagés
import { schemaBien, type ValeursBien } from "../schemas"; // Règles du formulaire et type des valeurs

// Formulaire « Ajouter un nouveau logement » ; avec un identifiant dans l'adresse, il modifie ce logement
export function EcranFormulaireBien() {
  const router = useRouter(); // Objet de navigation
  const { palette } = useTheme(); // Palette claire ou sombre
  const { id } = useLocalSearchParams<{ id?: string }>(); // Présent pour « Modifier »
  const { biens, ajouter, modifier } = useBiens(); // Biens et actions
  const bien = id ? biens.find((b) => b.id === id) : undefined; // Bien à modifier, ou aucun
  const valeursDeDepart: ValeursBien = bien
    ? {
        titre: bien.nom,
        description: bien.description,
        prix: String(bien.prix),
        type: bien.type,
        equipements: bien.equipements,
      }
    : {
        titre: "",
        description: "",
        prix: "",
        type: "Studio",
        equipements: { wifi: false, compteur: false, securite: false, meuble: false, forage: false },
      }; // Formulaire prérempli ou vide
  const { control, handleSubmit } = useForm({
    // Le formulaire et ses outils
    resolver: zodResolver(schemaBien), // Validation par le schéma Zod
    defaultValues: valeursDeDepart, // Valeurs de départ
    mode: "onTouched", // Un champ est validé quand on le quitte, puis à chaque frappe
  }); // Fin de useForm

  const enregistrer = () =>
    void handleSubmit((valeurs) => {
      // Données valides : ajout ou modification, puis retour à « Mes biens »
      if (bien) modifier(bien.id, valeurs);
      else ajouter(valeurs);
      Alert.alert(
        bien ? "Logement modifié" : "Logement publié",
        "Les étudiants voient maintenant ce titre, cette description, ce prix et ces équipements.",
        [{ text: "OK", onPress: () => router.back() }],
      );
    })();

  return (
    // La barre d'onglets reste visible : on est dans la pile de l'onglet « Mes biens »
    <Ecran bords={["top"]}>
      <Retour titre={bien ? "Modifier le logement" : "Nouveau logement"} />
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.plein} /* Remonte le contenu au-dessus du clavier */
      >
        <ScrollView contentContainerStyle={styles.contenu} keyboardShouldPersistTaps="handled">
          <ChampFormulaire
            control={control}
            nom="titre"
            etiquette="Titre du logement"
            obligatoire
            placeholder="Studio Moderne, Cité-Cicam"
          />
          <ChampFormulaire
            control={control}
            nom="description"
            etiquette="Description (emplacement)"
            obligatoire
            icone="location-outline"
            placeholder="À 500 m de l'ESSEC"
          />
          <ChampFormulaire
            control={control}
            nom="prix"
            etiquette="Loyer par mois (FCFA)"
            obligatoire
            keyboardType="number-pad"
            placeholder="45000"
          />

          <View style={styles.groupe} /* Type du logement */>
            <Texte variante="legende" couleur="texteSecondaire" style={styles.gras}>
              Type de logement
            </Texte>
            <Controller
              control={control}
              name="type"
              render={({ field }) => (
                <View style={styles.types} accessibilityRole="radiogroup">
                  {typesBien.map((type) => {
                    const actif = field.value === type; // Type choisi
                    return (
                      <Pressable
                        key={type}
                        accessibilityRole="radio"
                        accessibilityState={{ checked: actif }}
                        onPress={() => field.onChange(type)} // Change la valeur du champ
                        style={[
                          styles.pastille,
                          {
                            backgroundColor: actif ? palette.primaire : palette.surface,
                            borderColor: actif ? palette.primaire : palette.bordure,
                          },
                        ]}
                      >
                        <Texte
                          variante="legende"
                          couleur={actif ? "surPrimaire" : "texteSecondaire"}
                          style={styles.gras}
                        >
                          {type}
                        </Texte>
                      </Pressable>
                    );
                  })}
                </View>
              )}
            />
          </View>

          <View style={styles.groupe} /* Équipements & atouts */>
            <Texte variante="legende" couleur="texteSecondaire" style={styles.gras}>
              ÉQUIPEMENTS & ATOUTS
            </Texte>
            <Controller
              control={control}
              name="equipements"
              render={({ field }) => (
                <View style={[styles.carte, { backgroundColor: palette.surface, borderColor: palette.bordure }]}>
                  {equipementsProposes.map((equipement, position) => (
                    <LigneEquipement
                      key={equipement.cle}
                      icone={equipement.icone}
                      libelle={equipement.libelle}
                      detail={equipement.detail}
                      present={field.value[equipement.cle]} // Oui ou non
                      surChangement={(present) => field.onChange({ ...field.value, [equipement.cle]: present })} // Change ce seul équipement
                      separateur={position < equipementsProposes.length - 1}
                    />
                  ))}
                </View>
              )}
            />
          </View>
        </ScrollView>
        <View style={styles.bas} /* Bouton dans la zone du pouce */>
          <Bouton
            libelle={bien ? "Enregistrer les modifications" : "Publier le logement"}
            icone={bien ? "checkmark" : "cloud-upload-outline"}
            positionIcone="debut"
            onPress={enregistrer}
          />
        </View>
      </KeyboardAvoidingView>
    </Ecran>
  ); // Fin du rendu
}

const styles = StyleSheet.create({
  // Styles créés une seule fois
  plein: { flex: 1 }, // Toute la hauteur sous l'en-tête
  contenu: { gap: espacements.m, paddingTop: espacements.m, paddingBottom: espacements.m }, // Pile du formulaire
  groupe: { gap: espacements.s }, // Titre de groupe puis contenu
  types: { flexDirection: "row", gap: espacements.s }, // Trois pastilles
  pastille: {
    // Pastille de 40 dp
    minHeight: tailleTactileMin - espacements.s, // 40 dp
    justifyContent: "center", // Texte centré
    paddingHorizontal: espacements.m - 1, // Marge m moins le contour
    borderRadius: rayons.pilule, // Pilule
    borderWidth: 1, // Contour
  }, // Fin de la pastille
  carte: { borderWidth: 1, borderRadius: rayons.moyen, paddingHorizontal: espacements.m - 1 }, // Cadre des équipements
  bas: { paddingTop: espacements.s, paddingBottom: espacements.m }, // Air au-dessus de la barre d'onglets
  gras: { fontFamily: polices["600"] }, // Demi-gras
}); // Fin des styles
