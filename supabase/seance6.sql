-- Séance 6 : photos, FlashList et mode hors ligne
-- Aucune modification de la base n'a été nécessaire pour CampusLogis :
--   * la colonne logements.photos (text[]) existe depuis la séance 5 : schema.sql, section 11 ;
--   * le bucket public « photos-logements » et ses politiques existent depuis la séance 5 : schema.sql, section 12.
-- Différence avec le TP : la colonne photos garde l'adresse publique complète de chaque photo, et non le nom du fichier.
-- La file d'attente hors ligne crée l'identifiant du logement sur le téléphone (randomUUID) :
-- la colonne logements.id (text, valeur par défaut gen_random_uuid()) l'accepte déjà, et la clé primaire refuse un doublon (code 23505).

-- Contrôle, sans effet sur la base : le bucket doit être public
select id, public from storage.buckets where id = 'photos-logements';