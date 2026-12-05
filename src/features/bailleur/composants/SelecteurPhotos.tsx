import { Ionicons } from "@expo/vector-icons"; // Icônes Ionicons
import * as ImagePicker from "expo-image-picker"; // Appareil photo et photothèque du téléphone
import { Alert, Image, Pressable, StyleSheet, View } from "react-native"; // Fenêtre système, image, zone touchable, conteneur
import { Bouton } from "@/composants/Bouton"; // Boutons « Prendre » et « Importer »
import { Texte } from "@/composants/Texte"; // Texte au style de la maquette
import { espacements, rayons, tailleTactileMin } from "@/theme/tokens"; // Mesures de la maquette
import { useTheme } from "@/theme/useTheme"; // Couleurs du mode actif

type Props = {
  // Props du sélecteur
  photos: readonly string[]; // Adresses des photos : locales (file://...) ou déjà en ligne (https://...)
  maximum: number; // Nombre de photos autorisé
  surChangement: (photos: string[]) => void; // Prévient le formulaire à chaque ajout ou retrait
  message?: string; // Message d'erreur du schéma Zod, sous les photos
}; // Fin des props

const options: ImagePicker.ImagePickerOptions = {
  mediaTypes: ["images"], // Photos seulement, pas de vidéos
  quality: 0.7, // Compression : des photos plus légères, plus rapides à envoyer et à afficher
}; // Réglages communs à l'appareil photo et à la photothèque

// Sélecteur de photos du formulaire d'un logement : prendre une photo avec l'appareil, ou importer depuis la photothèque
export function SelecteurPhotos({ photos, maximum, surChangement, message }: Props) {
  const { palette } = useTheme(); // Palette claire ou sombre
  const place = maximum - photos.length; // Nombre de photos qu'on peut encore ajouter

  const prendrePhoto = async () => {
    // Ouvre l'appareil photo, après avoir demandé l'autorisation
    const permission = await ImagePicker.requestCameraPermissionsAsync(); // Fenêtre système la première fois
    if (!permission.granted) {
      Alert.alert(
        "Appareil photo refusé",
        "Autorisez l'appareil photo dans les réglages du téléphone pour prendre une photo.",
      );
      return;
    }
    const resultat = await ImagePicker.launchCameraAsync(options); // L'utilisateur prend la photo
    if (!resultat.canceled) surChangement([...photos, ...resultat.assets.map((a) => a.uri)].slice(0, maximum)); // Ajout à la fin
  };

  const importerPhotos = async () => {
    // Ouvre la photothèque : plusieurs photos d'un coup, dans la limite restante
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync(); // Fenêtre système la première fois
    if (!permission.granted) {
      Alert.alert(
        "Photothèque refusée",
        "Autorisez l'accès aux photos dans les réglages du téléphone pour en importer.",
      );
      return;
    }
    const resultat = await ImagePicker.launchImageLibraryAsync({
      ...options,
      allowsMultipleSelection: true, // Plusieurs photos d'un coup
      selectionLimit: place, // Pas plus que la place restante
    });
    if (!resultat.canceled) surChangement([...photos, ...resultat.assets.map((a) => a.uri)].slice(0, maximum)); // Ajout à la fin
  };

  return (
    // Vignettes, puis les deux boutons
    <View style={styles.conteneur}>
      {photos.length > 0 ? (
        <View style={styles.grille} /* Vignettes de 96 dp, la première sert de couverture */>
          {photos.map((photo, position) => (
            <View key={photo} style={[styles.vignette, { backgroundColor: palette.surface }]}>
              <Image source={{ uri: photo }} style={styles.image} accessibilityIgnoresInvertColors />
              {position === 0 ? (
                <View style={[styles.couverture, { backgroundColor: palette.primaire }]}>
                  <Texte variante="legende" couleur="surPrimaire">
                    Couverture
                  </Texte>
                </View>
              ) : null}
              <Pressable
                accessibilityRole="button" // Annoncé comme un bouton
                accessibilityLabel={`Retirer la photo ${position + 1}`} // Action annoncée
                hitSlop={espacements.s} // Zone tactile agrandie
                onPress={() => surChangement(photos.filter((p) => p !== photo))} // Retire cette photo
                style={[styles.retirer, { backgroundColor: palette.fond }]}
              >
                <Ionicons name="close" size={16} color={palette.texte} />
              </Pressable>
            </View>
          ))}
        </View>
      ) : (
        <View style={[styles.vide, { backgroundColor: palette.surface, borderColor: palette.contourChamp }]}>
          <Ionicons name="images-outline" size={32} color={palette.texteSecondaire} />
          <Texte variante="legende" couleur="texteSecondaire">
            Ajoutez des photos de chaque pièce : la première sera la couverture.
          </Texte>
        </View>
      )}
      <Texte variante="legende" couleur="texteSecondaire">{`${photos.length} / ${maximum} photos`}</Texte>
      <View style={styles.boutons}>
        <View style={styles.moitie}>
          <Bouton
            libelle="Prendre"
            type="secondaire"
            icone="camera-outline"
            positionIcone="debut"
            etat={place > 0 ? "normal" : "desactive"} // Plus de place : bouton grisé
            onPress={() => void prendrePhoto()}
          />
        </View>
        <View style={styles.moitie}>
          <Bouton
            libelle="Importer"
            type="secondaire"
            icone="images-outline"
            positionIcone="debut"
            etat={place > 0 ? "normal" : "desactive"} // Plus de place : bouton grisé
            onPress={() => void importerPhotos()}
          />
        </View>
      </View>
      {message ? (
        <Texte variante="legende" couleur="erreur">
          {message}
        </Texte>
      ) : null}
    </View>
  ); // Fin du rendu
}

const styles = StyleSheet.create({
  // Styles créés une seule fois
  conteneur: { gap: espacements.s }, // Vignettes, compteur, boutons, message
  grille: { flexDirection: "row", flexWrap: "wrap", gap: espacements.s }, // Vignettes qui passent à la ligne
  vignette: { width: 96, height: 96, borderRadius: rayons.petit, overflow: "hidden" }, // Vignette carrée
  image: { width: "100%", height: "100%" }, // L'image remplit la vignette
  couverture: {
    // Étiquette « Couverture » en bas de la première photo
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
    paddingVertical: espacements.xs / 2, // 2 dp
  },
  retirer: {
    // Petit bouton rond « × » en haut à droite
    position: "absolute",
    top: espacements.xs,
    right: espacements.xs,
    width: espacements.l, // 24 dp
    height: espacements.l, // 24 dp
    borderRadius: rayons.pilule,
    alignItems: "center",
    justifyContent: "center",
  },
  vide: {
    // Cadre en pointillés tant qu'il n'y a aucune photo
    alignItems: "center",
    gap: espacements.s,
    padding: espacements.m,
    minHeight: tailleTactileMin * 2, // 96 dp
    justifyContent: "center",
    borderWidth: 1,
    borderStyle: "dashed",
    borderRadius: rayons.moyen,
  },
  boutons: { flexDirection: "row", gap: espacements.s }, // Deux boutons côte à côte
  moitie: { flex: 1 }, // Chaque bouton prend la moitié
}); // Fin des styles
