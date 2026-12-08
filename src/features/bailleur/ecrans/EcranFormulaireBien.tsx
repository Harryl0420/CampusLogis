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
import { messageErreur } from "@/utils/messageErreur"; // Erreur de Supabase vers phrase lisible
import { LigneEquipement } from "../composants/LigneEquipement"; // Équipement avec interrupteur
import { SelecteurPhotos } from "../composants/SelecteurPhotos"; // Appareil photo et photothèque
import { equipementsProposes, NOMBRE_PHOTOS_MAX, typesBien } from "../constantes"; // Types, équipements et photos
import { useBiens } from "../hooks/useBiens"; // Biens lus et écrits sur Supabase
import { schemaBien, type ValeursBien } from "../schemas"; // Règles du formulaire et type des valeurs
import type { LogementBailleur } from "../types"; // Type d'un bien

// Formulaire « Ajouter un nouveau logement » ; avec un identifiant dans l'adresse, il modifie ce logement
export function EcranFormulaireBien() {
  const { id } = useLocalSearchParams<{ id?: string }>(); // Présent pour « Modifier »
  const { biens, chargement } = useBiens(); // Biens du bailleur, lus sur le serveur
  const bien = id ? biens.find((b) => b.id === id) : undefined; // Bien à modifier, ou aucun
  const enAttente = Boolean(id) && !bien && chargement; // « Modifier » : on attend la liste avant d'afficher le formulaire
  return (
    // La barre d'onglets reste visible : on est dans la pile de l'onglet « Mes biens »
    <Ecran bords={["top"]}>
      <Retour titre={id ? "Modifier le logement" : "Nouveau logement"} />
      {enAttente ? (
        <Texte couleur="texteSecondaire" style={styles.attente}>
          Chargement du logement…
        </Texte>
      ) : (
        <FormulaireBien bien={bien} /* Créé une fois le bien connu : les champs démarrent préremplis */ />
      )}
    </Ecran>
  ); // Fin du rendu
}

// Le formulaire lui-même : titre, description, loyer, type, équipements et photos, validés par Zod
function FormulaireBien({ bien }: { bien: LogementBailleur | undefined }) {
  const router = useRouter(); // Objet de navigation
  const { palette } = useTheme(); // Palette claire ou sombre
  const { publication, modification } = useBiens(); // Écritures sur Supabase
  const envoi = bien ? modification : publication; // La mutation de ce formulaire
  const valeursDeDepart: ValeursBien = bien
    ? {
        titre: bien.nom,
        description: bien.description,
        prix: String(bien.prix),
        type: bien.type,
        equipements: bien.equipements,
        photos: bien.photos,
      }
    : {
        titre: "",
        description: "",
        prix: "",
        type: "Studio",
        equipements: { wifi: false, compteur: false, securite: false, meuble: false, forage: false },
        photos: [],
      }; // Formulaire prérempli ou vide
  const { control, handleSubmit } = useForm({
    resolver: zodResolver(schemaBien), // Validation par le schéma Zod
    defaultValues: valeursDeDepart, // Valeurs de départ
    mode: "onTouched", // Un champ est validé quand on le quitte, puis à chaque frappe
  });

  const apresEnvoi = () =>
    // Réussite : message, puis retour à « Mes biens »
    Alert.alert(
      bien ? "Logement modifié" : "Logement publié",
      "Les étudiants voient maintenant ce titre, cette description, ce prix, ces équipements et ces photos.",
      [{ text: "OK", onPress: () => router.back() }],
    );

  const enregistrer = () =>
    void handleSubmit((valeurs) => {
      // Données valides : envoi des photos, puis écriture du logement dans Supabase
      if (bien) modification.mutate({ bienId: bien.id, valeurs }, { onSuccess: apresEnvoi });
      else
        publication.mutate(valeurs, {
          onSuccess: (resultat) =>
            // resultat : "publie" ou "en_attente" (séance 6)
            resultat === "publie"
              ? apresEnvoi()
              : Alert.alert(
                  "Logement enregistré",
                  `${valeurs.titre} sera publié automatiquement dès le retour du réseau.`, // Hors ligne : rien n'est perdu
                  [{ text: "OK", onPress: () => router.back() }],
                ),
        });
    })();

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.plein} /* Remonte le contenu au-dessus du clavier */
    >
      <ScrollView contentContainerStyle={styles.contenu} keyboardShouldPersistTaps="handled">
        <View style={styles.groupe} /* Photos du logement */>
          <Texte variante="legende" couleur="texteSecondaire" style={styles.gras}>
            PHOTOS DU LOGEMENT
          </Texte>
          <Controller
            control={control}
            name="photos"
            render={({ field, fieldState }) => (
              <SelecteurPhotos
                photos={field.value} // Photos choisies
                maximum={NOMBRE_PHOTOS_MAX} // 6 au plus
                surChangement={field.onChange} // Ajout ou retrait
                message={fieldState.error?.message} // « Ajoutez au moins une photo du logement »
              />
            )}
          />
        </View>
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
                      <Texte variante="legende" couleur={actif ? "surPrimaire" : "texteSecondaire"} style={styles.gras}>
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
        {envoi.error ? (
          <Texte variante="legende" couleur="erreur" style={styles.erreur}>
            {messageErreur(envoi.error)}
          </Texte>
        ) : null}
        <Bouton
          libelle={
            envoi.isPending ? "Envoi des photos…" : bien ? "Enregistrer les modifications" : "Publier le logement"
          }
          icone={bien ? "checkmark" : "cloud-upload-outline"}
          positionIcone="debut"
          etat={envoi.isPending ? "desactive" : "normal"} // Pas de double publication pendant l'envoi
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
  erreur: { paddingBottom: espacements.s }, // Écart entre le message et le bouton
  gras: { fontFamily: polices["600"] }, // Demi-gras
  attente: { paddingTop: espacements.m }, // Air sous l'en-tête
}); // Fin des styles
