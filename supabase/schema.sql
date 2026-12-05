-- CampusLogis, séance 5 : tables, sécurité et données de départ.
-- À coller en entier dans l'éditeur SQL de Supabase (menu SQL Editor), puis à exécuter avec le bouton Run.
-- Le script peut être relancé sans erreur : les fonctions, triggers et politiques sont supprimés puis recréés.

-- 1. Les profils : une ligne par utilisateur inscrit, liée au compte de Supabase Auth
create table if not exists public.profils (
  id uuid primary key references auth.users (id) on delete cascade, -- Même identifiant que le compte
  nom text not null, -- Nom complet saisi à l'inscription
  telephone text not null, -- Numéro saisi à l'inscription, sans espaces : c'est le numéro d'appel du bailleur
  whatsapp text not null default '', -- Numéro WhatsApp : le même que le téléphone au départ, modifiable dans le Profil
  email text not null default '', -- Adresse e-mail facultative, saisie dans « Informations du compte »
  etablissement text not null default '', -- Université ou école (étudiant)
  type_utilisateur text not null default 'etudiant' check (type_utilisateur in ('etudiant', 'bailleur')), -- Les deux cartes de l'Inscription
  verifie boolean not null default false, -- Profil vérifié par l'équipe CampusLogis : seuls les bailleurs peuvent l'être
  cree_le timestamptz not null default now() -- Date de création
);

-- 2. Les logements : ce que montrent l'Accueil, les Favoris, le Détail, et « Mes biens » du bailleur
create table if not exists public.logements (
  id text primary key default gen_random_uuid()::text, -- l1, l2... pour les données de départ, un UUID pour les nouveaux logements
  bailleur_id uuid references public.profils (id) on delete set null, -- Bailleur qui a publié le logement ; vide pour les données de départ
  bailleur_nom text not null default 'CampusLogis', -- Nom affiché sur la carte du bailleur du Détail
  titre text not null check (char_length(titre) >= 5), -- Titre de la carte : même règle que le schéma Zod
  description text not null check (char_length(description) >= 5), -- « À 500 m de l'ESSEC » : la ligne sous le titre
  type text not null check (type in ('Studio', 'Chambre', 'Colocation')), -- Badge et filtre « Type »
  ville text not null default 'Douala',
  quartier text not null default '', -- Utilisé par la recherche
  prix integer not null check (prix >= 5000), -- Loyer mensuel en francs CFA : même règle que le schéma Zod
  arrhes integer not null default 10000 check (arrhes >= 0), -- Caution de réservation d'une visite
  charges_incluses boolean not null default false,
  etiquette text not null default '', -- Pastille à droite du prix : « Charges incluses », « Meublée »...
  distance_metres integer not null default 0, -- Pour le filtre « < 1 km » ; 0 si inconnue
  campus text not null default '', -- Campus le plus proche ; vide si inconnu
  minutes_a_pied integer not null default 0,
  note numeric(2, 1) not null default 0 check (note between 0 and 5), -- Note sur 5 ; 0 pour un logement tout juste publié
  verifie boolean not null default false, -- Coche « vérifié » : posée par l'équipe campus, jamais par le bailleur
  wifi boolean not null default false, -- Les cinq équipements prédéfinis
  compteur boolean not null default false,
  securite boolean not null default false,
  meuble boolean not null default false,
  forage boolean not null default false,
  libre boolean not null default true, -- Libre : proposé aux étudiants ; occupé : visible seulement par son bailleur
  couleur_photo text not null default '#F4C7D6', -- Couleur de remplacement de la photo, jusqu'à la séance 7
  cree_le timestamptz not null default now() -- Date de publication : sert à trier du plus récent au plus ancien
);

-- 3. Les visites : créées par le Paiement, lues par l'onglet Visites de l'étudiant et par les demandes du bailleur
create table if not exists public.visites (
  id uuid primary key default gen_random_uuid(), -- Identifiant de la visite
  etudiant_id uuid not null default auth.uid() references public.profils (id) on delete cascade, -- Étudiant connecté
  logement_id text not null references public.logements (id), -- Logement visité
  logement text not null default '', -- Titre du logement, copié par la base
  bailleur_id uuid references public.profils (id) on delete set null, -- Bailleur du logement, copié par la base
  date_visite date not null, -- Date choisie dans le Formulaire
  creneau text not null check (creneau in ('14:00 - 15:30', '16:00 - 17:30', 'Matin (10h - 12h)')), -- Pastilles du Formulaire
  message text not null default '' check (char_length(message) <= 300), -- Message au bailleur, facultatif
  operateur text not null check (operateur in ('mtn', 'orange')), -- Moyen de paiement choisi
  numero_debit text not null, -- Numéro débité, sans espaces
  montant integer not null default 0, -- Caution calculée par la base, jamais envoyée par l'application
  statut text not null default 'En attente' check (statut in ('En attente', 'Confirmée', 'Refusée', 'Effectuée')), -- Réponse du bailleur
  cree_le timestamptz not null default now() -- Date de la demande
);

-- 4. Créer le profil automatiquement à chaque inscription, à partir des données envoyées par signUp
create or replace function public.creer_profil()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profils (id, nom, telephone, whatsapp, type_utilisateur)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'nom', ''),
    coalesce(new.raw_user_meta_data ->> 'telephone', ''),
    coalesce(new.raw_user_meta_data ->> 'telephone', ''), -- WhatsApp = numéro d'inscription au départ
    coalesce(new.raw_user_meta_data ->> 'type_utilisateur', 'etudiant')
  );
  return new;
end;
$$;

drop trigger if exists apres_inscription on auth.users;
create trigger apres_inscription
  after insert on auth.users
  for each row execute procedure public.creer_profil();

-- 5. Compléter chaque nouveau logement côté serveur : le bailleur, son nom, et ce qu'il ne peut pas décider lui-même
create or replace function public.completer_logement()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  new.bailleur_id := auth.uid(); -- Le logement appartient toujours à celui qui le publie
  select p.nom into new.bailleur_nom from public.profils p where p.id = auth.uid();
  new.verifie := false; -- La vérification est faite par l'équipe campus
  new.note := 0; -- Pas encore de note
  return new;
end;
$$;

drop trigger if exists avant_logement on public.logements;
create trigger avant_logement
  before insert on public.logements
  for each row execute procedure public.completer_logement();

-- 6. Compléter chaque visite côté serveur : étudiant, titre, bailleur, montant et statut ne viennent pas de l'application
create or replace function public.completer_visite()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  select l.titre, l.bailleur_id, l.arrhes
    into new.logement, new.bailleur_id, new.montant
    from public.logements l
    where l.id = new.logement_id and l.libre;
  if not found then
    raise exception 'Logement introuvable ou occupé : %', new.logement_id;
  end if;
  new.etudiant_id := auth.uid();
  new.statut := 'En attente';
  return new;
end;
$$;

drop trigger if exists avant_visite on public.visites;
create trigger avant_visite
  before insert on public.visites
  for each row execute procedure public.completer_visite();

-- 7. Sécurité au niveau des lignes (RLS) : sans politique, aucune ligne n'est accessible
alter table public.profils enable row level security;
alter table public.logements enable row level security;
alter table public.visites enable row level security;

-- Profils : chacun lit le sien ; tout utilisateur connecté lit les profils des bailleurs (numéros pour Contacter et WhatsApp)
drop policy if exists "Lire son profil" on public.profils;
create policy "Lire son profil" on public.profils
  for select to authenticated
  using ((select auth.uid()) = id or type_utilisateur = 'bailleur');

drop policy if exists "Modifier son profil" on public.profils;
create policy "Modifier son profil" on public.profils
  for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Logements : les libres pour tous ; un bailleur voit aussi les siens quand ils sont occupés
drop policy if exists "Lire les logements" on public.logements;
create policy "Lire les logements" on public.logements
  for select to authenticated
  using (libre or bailleur_id = (select auth.uid()));

drop policy if exists "Publier ses logements" on public.logements;
create policy "Publier ses logements" on public.logements
  for insert to authenticated
  with check (
    exists (
      select 1 from public.profils
      where profils.id = (select auth.uid()) and profils.type_utilisateur = 'bailleur'
    )
  );

drop policy if exists "Modifier ses logements" on public.logements;
create policy "Modifier ses logements" on public.logements
  for update to authenticated
  using (bailleur_id = (select auth.uid()))
  with check (bailleur_id = (select auth.uid()));

-- Visites : l'étudiant voit les siennes, le bailleur celles de ses logements
drop policy if exists "Lire ses visites" on public.visites;
create policy "Lire ses visites" on public.visites
  for select to authenticated
  using ((select auth.uid()) = etudiant_id or (select auth.uid()) = bailleur_id);

drop policy if exists "Demander une visite" on public.visites;
create policy "Demander une visite" on public.visites
  for insert to authenticated
  with check (
    (select auth.uid()) = etudiant_id
    and exists (
      select 1 from public.profils
      where profils.id = (select auth.uid()) and profils.type_utilisateur = 'etudiant'
    )
  );

drop policy if exists "Répondre aux demandes" on public.visites;
create policy "Répondre aux demandes" on public.visites
  for update to authenticated
  using ((select auth.uid()) = bailleur_id)
  with check ((select auth.uid()) = bailleur_id);

-- 8. Autoriser l'API de Supabase à atteindre les tables (GRANT explicite obligatoire)
-- Les colonnes modifiables sont listées : un utilisateur ne peut changer ni son téléphone de connexion, ni son rôle, ni « vérifié »
grant select on public.profils to authenticated;
grant update (nom, whatsapp, email, etablissement) on public.profils to authenticated;
grant select, insert on public.logements to authenticated;
grant update (titre, description, type, quartier, prix, wifi, compteur, securite, meuble, forage, libre) on public.logements to authenticated;
grant select, insert on public.visites to authenticated;
grant update (statut) on public.visites to authenticated;

-- CampusLogis, étape 5 : compléments du script de l'étape 1 (le bloc peut être relancé sans erreur)

-- 10. Visites : nom et numéro de l'étudiant, copiés par la base (le bailleur ne peut pas lire les profils des étudiants)
alter table public.visites add column if not exists etudiant_nom text not null default '';
alter table public.visites add column if not exists etudiant_telephone text not null default '';

create or replace function public.completer_visite()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  select l.titre, l.bailleur_id, l.arrhes
    into new.logement, new.bailleur_id, new.montant
    from public.logements l
    where l.id = new.logement_id and l.libre;
  if not found then
    raise exception 'Logement introuvable ou occupé : %', new.logement_id;
  end if;
  select p.nom, p.telephone
    into new.etudiant_nom, new.etudiant_telephone
    from public.profils p
    where p.id = auth.uid(); -- L'étudiant qui demande la visite
  new.etudiant_id := auth.uid();
  new.statut := 'En attente';
  return new;
end;
$$;

-- 11. Photos des logements : leurs adresses dans Supabase Storage
alter table public.logements add column if not exists photos text[] not null default '{}';
grant update (photos) on public.logements to authenticated;

-- 12. Stockage des photos : un dossier par bailleur, lisible par tous grâce à l'adresse publique
insert into storage.buckets (id, name, public)
values ('photos-logements', 'photos-logements', true)
on conflict (id) do nothing;

drop policy if exists "Bailleurs envoient leurs photos" on storage.objects;
create policy "Bailleurs envoient leurs photos" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'photos-logements'
    and (storage.foldername(name))[1] = (select auth.uid())::text -- Seulement dans son propre dossier
    and exists (
      select 1 from public.profils
      where profils.id = (select auth.uid()) and profils.type_utilisateur = 'bailleur'
    )
  );

drop policy if exists "Bailleurs suppriment leurs photos" on storage.objects;
create policy "Bailleurs suppriment leurs photos" on storage.objects
  for delete to authenticated
  using (bucket_id = 'photos-logements' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- 13. Exercice 3 : un étudiant lit aussi le logement d'une de ses visites, même devenu occupé
-- Elle s'ajoute à « Lire les logements » : une ligne est visible dès qu'au moins une politique l'accepte
drop policy if exists "Lire les logements de ses visites" on public.logements;
create policy "Lire les logements de ses visites" on public.logements
  for select to authenticated
  using (
    exists (
      select 1 from public.visites
      where visites.logement_id = logements.id
        and visites.etudiant_id = (select auth.uid())
    )
  );

  update storage.buckets set public = true where id = 'photos-logements';