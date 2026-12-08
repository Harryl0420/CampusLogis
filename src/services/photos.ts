import { supabase } from "./supabase"; // Client Supabase

// Envoi des photos des logements dans Supabase Storage : partagé par le dépôt du bailleur et la file d'attente (séance 6)
const DOSSIER_PHOTOS = "photos-logements"; // Bucket de Supabase Storage créé par le script SQL

// Envoie une photo du téléphone dans Supabase Storage et renvoie son adresse publique
async function envoyerPhoto(bailleurId: string, uri: string): Promise<string> {
  const reponse = await fetch(uri); // Lit le fichier choisi sur le téléphone
  const contenu = await reponse.arrayBuffer(); // Son contenu binaire
  const png = uri.toLowerCase().includes(".png"); // Capture d'écran éventuelle
  const chemin = `${bailleurId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${png ? "png" : "jpg"}`; // Dossier du bailleur, nom unique
  const { error } = await supabase.storage
    .from(DOSSIER_PHOTOS)
    .upload(chemin, contenu, { contentType: png ? "image/png" : "image/jpeg" }); // La politique n'accepte que son propre dossier
  if (error) throw error; // Hors ligne : erreur « Network request failed »
  return supabase.storage.from(DOSSIER_PHOTOS).getPublicUrl(chemin).data.publicUrl; // Adresse lisible par les étudiants
}

// Envoie seulement les photos nouvelles ; celles déjà en ligne (https://...) sont gardées telles quelles
export async function envoyerPhotos(bailleurId: string, photos: readonly string[]): Promise<string[]> {
  const adresses: string[] = []; // Adresses finales, dans l'ordre choisi
  for (const photo of photos) adresses.push(photo.startsWith("http") ? photo : await envoyerPhoto(bailleurId, photo)); // Une à une : moins de mémoire
  return adresses;
}
