import { onlineManager } from "@tanstack/react-query"; // État du réseau, tenu à jour par services/reseau.ts
import * as SQLite from "expo-sqlite"; // Base de données SQLite du téléphone
import { create } from "zustand"; // Petit magasin d'état partagé
import { estErreurReseau } from "@/utils/messageErreur"; // Reconnaît une erreur due à l'absence de réseau
import { envoyerPhotos } from "./photos"; // Envoi des photos dans Supabase Storage
import { clientRequetes } from "./requetes"; // Cache de TanStack Query, à rafraîchir après l'envoi
import { useSession } from "./session"; // Utilisateur connecté
import { supabase } from "./supabase"; // Client Supabase

// La file d'attente des actions faites hors ligne : chaque action est une ligne à insérer plus tard dans une table de Supabase
// Elle est gardée dans une table SQLite du téléphone : elle survit à la fermeture de l'application
type Action = { id: number; table_cible: string; ligne: string; utilisateur_id: string }; // Une ligne de la table actions

let base: Promise<SQLite.SQLiteDatabase> | null = null; // La base n'est ouverte qu'une fois, au premier usage

function ouvrir(): Promise<SQLite.SQLiteDatabase> {
  // Renvoie toujours la même base
  if (!base) {
    // Premier appel
    base = (async () => {
      // Ouverture et création de la table si elle n'existe pas
      const db = await SQLite.openDatabaseAsync("file-attente.db"); // Fichier de base de données de l'application
      await db.execAsync(`
        PRAGMA journal_mode = WAL;
        CREATE TABLE IF NOT EXISTS actions (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          table_cible TEXT NOT NULL,
          ligne TEXT NOT NULL,
          utilisateur_id TEXT NOT NULL,
          cree_le TEXT NOT NULL
        );
      `); // Mode WAL recommandé par Expo ; une colonne par information de l'action
      return db; // Base prête
    })(); // Fin de l'ouverture
  } // Fin du premier appel
  return base; // La même promesse pour tous les appels suivants
}

// Magasin Zustand : les écrans affichent le nombre d'actions en attente d'envoi
export const useFileAttente = create<{ enAttente: number }>()(() => ({ enAttente: 0 })); // Aucune au départ

async function actualiserCompteur(): Promise<void> {
  // Recompte les actions de l'utilisateur connecté
  const id = useSession.getState().utilisateur?.id; // Utilisateur connecté, lu hors d'un composant
  if (!id) {
    // Personne n'est connecté
    useFileAttente.setState({ enAttente: 0 }); // Rien à afficher
    return; // Fin
  } // Fin du cas sans utilisateur
  const db = await ouvrir(); // Base de la file
  const resultat = await db.getFirstAsync<{ nombre: number }>(
    "SELECT COUNT(*) AS nombre FROM actions WHERE utilisateur_id = ?",
    id,
  ); // Paramètre lié : pas d'injection SQL
  useFileAttente.setState({ enAttente: resultat?.nombre ?? 0 }); // Les écrans abonnés se redessinent
}

// Ajoute une action à la file : la ligne sera insérée dans la table dès que le réseau reviendra
export async function mettreEnAttente(
  table: string,
  ligne: Record<string, unknown>,
  utilisateurId: string,
): Promise<void> {
  // Appelée par un dépôt
  const db = await ouvrir(); // Base de la file
  await db.runAsync(
    // Écriture d'une ligne dans la table actions
    "INSERT INTO actions (table_cible, ligne, utilisateur_id, cree_le) VALUES (?, ?, ?, ?)", // Quatre paramètres liés
    table, // Table de Supabase visée, par exemple logements
    JSON.stringify(ligne), // La ligne, transformée en texte JSON
    utilisateurId, // Propriétaire de l'action
    new Date().toISOString(), // Date de l'action
  ); // Fin de l'insertion
  await actualiserCompteur(); // Le bandeau affiche aussitôt la nouvelle action
}

// Avant l'insertion : les photos encore sur le téléphone partent dans Storage, et la ligne garde leurs adresses en ligne
async function preparer(db: SQLite.SQLiteDatabase, action: Action): Promise<Record<string, unknown>> {
  const ligne = JSON.parse(action.ligne) as Record<string, unknown>; // La ligne enregistrée
  const photos = ligne.photos; // Colonne photos, si la table en a une (CampusLogis : logements)
  if (Array.isArray(photos) && photos.some((p) => typeof p === "string" && !p.startsWith("http"))) {
    // Au moins une photo locale (file://...)
    ligne.photos = await envoyerPhotos(action.utilisateur_id, photos as string[]); // Envoi dans Storage
    await db.runAsync("UPDATE actions SET ligne = ? WHERE id = ?", JSON.stringify(ligne), action.id); // Si l'insertion échoue, les photos ne seront pas renvoyées
  } // Fin des photos
  return ligne; // Prête à insérer
}

let enCours = false; // Empêche deux synchronisations en même temps

// Envoie les actions en attente de l'utilisateur connecté, dans l'ordre où elles ont été faites
export async function synchroniser(): Promise<void> {
  // Ne lance jamais d'erreur : une action non envoyée reste dans la file
  const id = useSession.getState().utilisateur?.id; // Seules les actions de l'utilisateur connecté sont envoyées
  if (enCours || !id || !onlineManager.isOnline()) return; // Déjà en cours, personne de connecté, ou hors ligne
  enCours = true; // Début de la synchronisation
  try {
    // Toute erreur inattendue laisse les actions en place pour la prochaine tentative
    const db = await ouvrir(); // Base de la file
    const actions = await db.getAllAsync<Action>(
      "SELECT id, table_cible, ligne, utilisateur_id FROM actions WHERE utilisateur_id = ? ORDER BY id",
      id,
    ); // Plus anciennes d'abord
    const tables = new Set<string>(); // Tables modifiées, pour rafraîchir leurs listes
    for (const action of actions) {
      // Une action après l'autre
      let erreur: unknown = null; // Erreur de l'envoi, s'il y en a une
      try {
        const { error } = await supabase.from(action.table_cible).insert(await preparer(db, action)); // Photos, puis la ligne
        erreur = error;
      } catch (e) {
        erreur = e; // Échec de l'envoi d'une photo
      }
      if (erreur && estErreurReseau(erreur)) break; // Le réseau est encore coupé : on s'arrête, on réessaiera plus tard
      // Autres cas : réussite, ligne déjà enregistrée (code 23505, la base refuse le doublon) ou refus définitif (RLS, contrainte)
      // Une ligne refusée ne passerait jamais : on la retire aussi. Le schéma Zod et les gardes de rôle rendent ce refus exceptionnel
      await db.runAsync("DELETE FROM actions WHERE id = ?", action.id); // Action traitée : on la retire de la file
      tables.add(action.table_cible); // Cette table a changé
    } // Fin de la boucle
    for (const table of tables) await clientRequetes.invalidateQueries({ queryKey: [table] }); // Les clés commencent par le nom de la table : ["logements", ...]
  } catch {
    // Base indisponible ou erreur imprévue : les actions restent dans la file
  } finally {
    // Dans tous les cas
    enCours = false; // Fin de la synchronisation
    await actualiserCompteur().catch(() => undefined); // Compteur à jour, sans lancer d'erreur
  } // Fin du try
}

// Démarre la synchronisation automatique : au lancement, au retour du réseau et à chaque connexion
export function demarrerSynchronisation(): () => void {
  // Renvoie la fonction qui arrête tout
  const arretReseau = onlineManager.subscribe((enLigne) => {
    // Appelée à chaque changement de réseau
    if (enLigne) void synchroniser(); // Retour du réseau : on envoie la file
  }); // Fin de l'abonnement au réseau
  const arretSession = useSession.subscribe((etat, avant) => {
    // Appelée à chaque changement du magasin de session
    if (etat.utilisateur?.id !== avant.utilisateur?.id) {
      // Connexion, déconnexion ou changement d'utilisateur
      actualiserCompteur().catch(() => undefined); // Compteur de ce nouvel utilisateur
      void synchroniser(); // Ses actions en attente partent
    } // Fin du changement d'utilisateur
  }); // Fin de l'abonnement à la session
  actualiserCompteur().catch(() => undefined); // Compteur au lancement
  void synchroniser(); // Envoi au lancement
  return () => {
    // Nettoyage
    arretReseau(); // Fin de l'écoute du réseau
    arretSession(); // Fin de l'écoute de la session
  }; // Fin du nettoyage
}
