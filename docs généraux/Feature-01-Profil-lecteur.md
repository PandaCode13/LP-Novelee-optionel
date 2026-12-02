# Feature 01 — Profil lecteur et préférences

## Objectif

Permettre à un membre de présenter ses goûts littéraires et de contrôler la
visibilité de son profil ainsi que les demandes de contact, conformément aux
règles RG-09 à RG-14 du document LSU V2.

Cette feature traduit la section « Profil lecteur et préférences » de
`Priorites-fonctionnalites-frontend.md` et la vision communautaire du dossier LSU.

## Parcours couvert

1. Le membre connecté ouvre `/profil/parametres`.
2. Il modifie son nom affiché et sa présentation.
3. Il sélectionne jusqu'à 10 genres littéraires.
4. Il choisit si son profil est visible ou masqué, et s'il accepte les suggestions
   de lecteurs compatibles ou aucune suggestion.
5. Il enregistre les changements ou les annule.
6. Il consulte l'aperçu public depuis `/profil`; les informations privées du compte
   restent présentées dans une section distincte.

Les routes existent déjà dans `src/App.tsx`; les liens de profil sont déjà déclarés
dans `src/lib/navigation.ts`.

## Données de profil

Le modèle frontend `ReaderProfile` contient :

| Champ | Règle |
| --- | --- |
| `displayName` | RG-09 : obligatoire, 1 à 40 caractères après suppression des espaces de début et de fin. |
| `bio` | RG-10 : facultative, 0 à 280 caractères. |
| `favoriteGenres` | RG-11 : genres issus de la liste définie dans `src/features/profile/types.ts`, sans doublons, 10 au maximum. |
| `visibility` | RG-12 : exactement `visible` ou `hidden`. Le profil masqué ne doit pas être proposé dans la découverte. |
| `contactPreference` | RG-13 : exactement `compatible-readers` ou `none`. `none` implique l'absence de suggestions. |
| `avatarUrl` | RG-14 : champ public autorisé; aucun téléversement d'avatar n'est implémenté dans cette feature. |

RG-14 limite la projection publique aux champs `displayName`, `avatarUrl`,
`bio`, `books` et `favoriteGenres`. L'e-mail, le prénom, le nom et la localisation
ne sont pas exposés par cette projection. Les préférences de visibilité et de
contact ne font pas partie du profil public.

Les genres proposés sont alignés sur le dossier LSU : contemporain, développement
personnel, thriller/policier, fantasy/science-fiction, romance, classiques et manga/BD.

## État actuel et limites

Le service `src/features/profile/profileService.ts` est une source de démonstration
frontend en mémoire, isolée par adresse e-mail. Le profil initial utilise un nom
neutre, sans dériver le nom affiché de l'adresse e-mail. La fonction
`toPublicReaderProfile` construit une projection limitée aux champs autorisés.
L'aperçu `/profil` utilise cette projection, avec une liste de livres vide en
attendant l'implémentation de la bibliothèque.

Le LSU V2 définit les valeurs possibles, mais pas leur valeur initiale. Le prototype
choisit `hidden` et `none` par défaut, par prudence; cette valeur par défaut reste
à confirmer avec le produit.

Les données sont réinitialisées lors d'un rechargement complet de l'application.
Elles ne sont pas envoyées à une API, stockées dans `localStorage` ou `sessionStorage`,
ni partagées entre navigateurs. Ce comportement est temporaire et ne constitue pas un
backend ni un stockage de production.

## Organisation des fichiers

- `src/features/profile/types.ts` : genres, types et options du profil.
- `src/features/profile/profileService.ts` : source de données temporaire et validation.
- `src/pages/user/ProfileSettingsPage.tsx` : formulaire de consultation et modification.
- `src/pages/user/ProfilePage.tsx` : aperçu public filtré et section séparée des informations privées du compte.
- `src/pages/styles/AccountPages.css` : présentation commune aux pages de compte.
- `src/TESTS/profileService.test.ts` : validation du service et isolation des profils.
- `src/TESTS/ProfileSettingsPage.test.tsx` : sauvegarde, annulation et affichage utilisateur.

Les composants de page n'accèdent pas directement au stockage. Lors de l'ajout du
faux backend, l'implémentation du service de profil pourra être remplacée par des
appels API tout en conservant le modèle utilisé par les pages.

## États d'interface

Les pages doivent présenter :

- un état de chargement ;
- une erreur explicite de chargement ou d'enregistrement ;
- une confirmation de sauvegarde ;
- une annulation qui restaure la dernière version chargée ou enregistrée ;
- des champs avec libellés accessibles et limites de saisie.

## Tests

Les tests associés vérifient les valeurs initiales, l'isolation des données par
compte, les bornes du nom et de la présentation, la déduplication des genres, les
deux seules options de RG-12/RG-13, l'exclusion des données privées dans la
projection publique, l'annulation et le parcours de consultation après sauvegarde.

## À définir avec le faux backend

- Le contrat de lecture et de mise à jour du profil.
- La persistance réelle et les erreurs réseau possibles.
- Les règles d'autorisation et de visibilité appliquées côté serveur.
- La liste finale des genres. Le maximum de sélection est fixé à 10 par RG-11.
- La gestion des conflits si un profil est modifié dans plusieurs sessions.

La visibilité et les autorisations affichées dans le frontend ne remplacent pas les
contrôles serveur.
