# Priorités des fonctionnalités frontend — Novelee

## Objectif

Ce document transforme la vision du dossier LSU en priorités de réalisation pour
l'espace utilisateur de Novelee. Il distingue le parcours MVP des évolutions
secondaires et respecte l'organisation actuelle du frontend React, TypeScript et Vite.

Les pages membre déjà présentes sont principalement des bases d'interface. Les
bibliothèques, archives, conversations, notifications et paramètres doivent encore
être connectés à des données et à des services réels.

## Priorité 0 — Parcours MVP utilisateur

Le MVP doit permettre à un membre de passer de la création de son profil à un échange
pertinent autour d'un livre. Les fonctionnalités ci-dessous forment un parcours unique
et devraient être livrées progressivement en tranches utilisables.

### 1. Profil lecteur et préférences

- Afficher et modifier les informations de profil prévues au lancement.
- Choisir ses genres favoris et ses préférences de lecture.
- Configurer la visibilité du profil et les préférences de contact.
- Présenter clairement les options de confidentialité.

**Critère de réussite :** les préférences sont enregistrées par le service de compte,
rechargées à la prochaine visite et utilisées dans la découverte.

**État frontend :** le formulaire et l'affichage du profil sont maintenant câblés sur
un service de démonstration en mémoire. La persistance après rechargement et la
synchronisation backend restent à réaliser.

### 2. Recherche et bibliothèques de livres

- Rechercher un livre et consulter sa fiche.
- Ajouter et retirer un livre de sa bibliothèque.
- Classer chaque livre dans un statut : « À lire », « En cours » ou « Lu ».
- Mettre à jour la progression de lecture, notamment le chapitre courant.
- Afficher les bibliothèques et états vides de manière compréhensible.

**Critère de réussite :** les changements persistent après rechargement et la
progression peut servir à limiter les spoilers.

### 3. Découverte et mise en relation

- Proposer des lecteurs associés à des livres ou genres communs.
- Présenter les raisons d'une suggestion sans exposer de données privées.
- Permettre d'accepter, d'ignorer ou de masquer une proposition.
- Fournir des filtres simples par livre et genre.

**Critère de réussite :** le membre comprend pourquoi une personne lui est proposée
et garde le contrôle sur la prise de contact.

Cette fonctionnalité n'a pas encore de route dédiée. Une page de découverte pourra
être ajoutée, par exemple sous `/decouverte`.

### 4. Conversations sûres

- Lister les conversations et afficher les messages non lus.
- Ouvrir une conversation et envoyer un message.
- Permettre des échanges privés autour d'un livre.
- Prévoir le signalement et le blocage d'un membre.
- Afficher un avertissement ou masquer les contenus au-delà de la progression de
  lecture déclarée par l'utilisateur.

**Critère de réussite :** un membre peut engager un échange sans recevoir par défaut
des informations au-delà de son chapitre courant.

### 5. Notifications essentielles

- Signaler un nouveau message, une mise en relation ou une activité pertinente.
- Afficher les états lu/non lu.
- Permettre d'ouvrir l'élément à l'origine de la notification.
- Prévoir les états de chargement, erreur et absence de notifications.

### 6. Accueil membre

- Remplacer les compteurs statiques par les données du membre.
- Résumer les lectures en cours, les nouvelles mises en relation et les messages.
- Proposer des raccourcis vers la bibliothèque, la découverte et les conversations.

Il faudra également clarifier le rôle de `/dashboard` et `/accueil`, qui correspondent
actuellement à deux pages d'accueil membre distinctes.

## Priorité 1 — Améliorations après validation du MVP

### Avis et partage autour des livres

- Rédiger, modifier et supprimer un avis.
- Afficher des avis associés à une fiche livre.
- Contrôler explicitement la visibilité des avis et leur contenu spoiler.

### Recommandations personnalisées

- Proposer des livres selon les genres et lectures du membre.
- Expliquer simplement les critères d'une recommandation.
- Permettre d'indiquer qu'une recommandation est utile ou non.

### Archives et historique

- Archiver et restaurer des livres ou conversations.
- Consulter les changements importants du compte et de la bibliothèque.
- Filtrer l'historique par type d'activité et par période.

### Paramètres complémentaires

- Gérer les préférences de notifications.
- Modifier les préférences de visibilité et de confidentialité.
- Fournir les actions de gestion de compte définies pour le lancement.

## Priorité 2 — Évolutions secondaires

- Clubs de lecture et groupes privés.
- Événements en ligne ou en présentiel.
- Défis de lecture, badges ou autres éléments de gamification.
- Recommandations avancées ou assistance par IA, après validation de leur utilité.
- Fonctionnalités premium, publicités ou partenariats éditeurs/libraires.

Le dossier LSU indique qu'aucun paiement n'est prévu au lancement. Les abonnements
et paiements sont donc hors périmètre du MVP.

## Organisation selon l'architecture existante

- `src/App.tsx` reste le point d'enregistrement des routes.
- `src/lib/navigation.ts` reste la source des liens du menu par rôle.
- `src/pages/user/` contient les composants de page, qui assemblent les écrans.
- `src/features/` contient la logique métier, les types, les services API et les
  composants propres à chaque domaine, selon le modèle de `src/features/auth/`.
- `src/components/user/` accueille les composants d'interface réutilisables entre
  plusieurs pages membre.
- `src/hooks/` contient uniquement les hooks réutilisables et transverses.
- `src/pages/styles/AccountPages.css` conserve les styles communs aux pages de compte ;
  les nouveaux styles spécifiques suivent les conventions déjà présentes.

Organisation possible, à créer seulement au fur et à mesure des fonctionnalités :

```text
src/
  features/
    books/
      bookService.ts
      types.ts
      components/
    discovery/
      discoveryService.ts
      types.ts
      components/
    conversations/
      conversationService.ts
      types.ts
      components/
    notifications/
      notificationService.ts
      types.ts
  pages/
    user/
      DiscoveryPage.tsx
```

Les pages ne devraient pas contenir directement la logique `fetch` ou la gestion des
données métier. Les appels réseau restent dans les services du domaine concerné.
Les chemins et contrats API doivent être définis avec le backend avant d'intégrer les
données réelles. Le mode d'authentification locale actuel est destiné à la démo et ne
doit pas être utilisé comme stockage de production.

## Exigences communes à chaque écran

Chaque fonctionnalité connectée à un service doit prévoir :

- un état de chargement ;
- un état vide avec une action compréhensible ;
- un affichage d'erreur avec possibilité de réessayer ;
- une validation accessible des formulaires ;
- une navigation clavier et des libellés accessibles ;
- des tests unitaires ou de composants dans `src/TESTS/` ;
- au moins un parcours E2E pour le flux utilisateur principal.

Les autorisations et la validation des données doivent être imposées côté serveur ;
les contrôles frontend ne constituent pas une barrière de sécurité.
