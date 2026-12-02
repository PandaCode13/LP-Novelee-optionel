# Tests actuels - Version 1

## Installation et mise à jour des dépendances de test

Exécute ces commandes depuis la racine du projet. Les numéros indiqués correspondent
aux versions déclarées dans le `package.json` actuel. Le préfixe `^` autorise npm à
installer une version plus récente compatible dans la même version majeure.

### Tests unitaires et composants React

```powershell
npm install --save-dev vitest@^5.1.2 jsdom@^29.1.1 @vitest/coverage-v8@^5.1.2
npm install --save-dev @testing-library/react@^16.3.3 @testing-library/dom@^10.4.2
npm install --save-dev @testing-library/user-event@^14.6.14 @testing-library/jest-dom@^8.0.0
```

### Tests E2E avec Playwright

```powershell
npm install --save-dev @playwright/test@^1.65.2
npx playwright install chromium
```

Pour installer aussi Firefox et WebKit :

```powershell
npx playwright install firefox webkit
```

### Tests d'accessibilité

```powershell
npm install --save-dev @axe-core/playwright@^4.14.1 axe-core@^4.14.1
```

### Simulation des API

```powershell
npm install --save-dev msw@^3.0.8
```

### Tests de régression visuelle

```powershell
npm install --save-dev pixelmatch@^8.0.0 pngjs@^7.0.0
```

### Mesures de performance Lighthouse

```powershell
npm install --save-dev lighthouse@^12.8.2
```

### Restaurer ou mettre à jour les dépendances

Après un clonage, restaure les versions verrouillées dans `package-lock.json` :

```powershell
npm install
```

Pour mettre à jour les dépendances de test dans les limites de versions déclarées
dans `package.json` :

```powershell
npm update vitest jsdom @vitest/coverage-v8 @testing-library/react @testing-library/dom @testing-library/user-event @testing-library/jest-dom @playwright/test @axe-core/playwright axe-core msw pixelmatch pngjs lighthouse
```

Après l'installation ou la mise à jour, vérifie le projet :

```powershell
npm run lint
npm run build
npm run test:run
npm run test:server
```

## Générer et rédiger un rapport de tests

### Rapport de couverture Vitest

Lance les tests avec la couverture :

```powershell
npm run test:coverage
```

Le résumé s'affiche dans le terminal. Le rapport détaillé au format HTML est généré
dans `coverage/index.html`. Ouvre ce fichier dans un navigateur pour consulter la
couverture par fichier et par ligne.

### Rapport HTML Playwright

Exécute d'abord les tests navigateur :

```powershell
npm run test:e2e
```

Playwright génère un rapport HTML dans `playwright-report/`. Pour l'ouvrir :

```powershell
npm run test:e2e:report
```

### Compte rendu de campagne

Après l'exécution, tu peux rédiger un compte rendu avec ce modèle et le conserver
dans l'emplacement choisi pour les rapports du projet :

```text
Rapport de tests — Novelee
Date :
Version ou commit testé :
Environnement (local, préproduction, production) :

Périmètre et commandes exécutées :
- (à compléter)

Résultats :
- Tests réussis :
- Tests échoués :
- Tests ignorés :
- Couverture (si disponible) :

Anomalies constatées :
- Description :
- Étapes pour reproduire :
- Résultat attendu :
- Résultat obtenu :

Conclusion :
- Conforme / Conforme avec réserves / Non conforme
```

Ne place pas de secrets, de données personnelles ou de mots de passe réels dans le
rapport. Les dossiers `coverage/` et `playwright-report/` contiennent les rapports
générés automatiquement.

## Objectif

Ce document recense les types de tests applicables au frontend actuel de Novelee.
Il sert de base pour construire la première version de la stratégie de validation.

## Etat actuel du projet

Le projet utilise React, TypeScript et Vite. Vitest, Testing Library et Playwright sont installés et une première suite ciblée se trouve dans ce dossier.

Les commandes principales sont :

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run lint`
- `npm run test:run`
- `npm run test:coverage`
- `npm run test:e2e`

Le frontend contient actuellement :

- une page d'accueil ;
- des formulaires de connexion, d'inscription et de réinitialisation ;
- un formulaire d'inscription à la liste d'attente ;
- une navigation avec des espaces membre et administrateur ;
- des pages légales ;
- une gestion locale des comptes de démonstration ;
- une gestion locale du consentement aux cookies ;
- des appels API optionnels pour la bêta et l'authentification ;
- un conteneur Docker utilisant Nginx.

## Tests unitaires

Objectif : vérifier isolément les fonctions et la logique applicative.

Tests à prévoir :

- normalisation des adresses e-mail ;
- validation des rôles `user` et `admin` ;
- lecture des comptes locaux ;
- lecture de la session courante ;
- sauvegarde et suppression de la session ;
- création des comptes locaux ;
- vérification des mots de passe ;
- création des comptes de démonstration ;
- validation des données conservées dans le navigateur ;
- gestion du consentement aux cookies ;
- gestion des événements d'ouverture des préférences cookies.

Outils recommandés :

- Vitest ;
- JSDOM ;
- `@vitest/coverage-v8`.

## Tests de composants React

Objectif : vérifier le rendu et les interactions des composants.

Composants prioritaires :

- page d'inscription ;
- page de connexion ;
- page de réinitialisation ;
- formulaire de la liste d'attente ;
- bannière de consentement aux cookies ;
- en-tête ;
- pied de page ;
- bouton retour en haut ;
- pages membre ;
- pages administrateur ;
- page 404.

Vérifications :

- affichage correct des champs ;
- validation HTML ;
- activation et désactivation du bouton de soumission ;
- affichage du mot de passe ou masquage ;
- affichage des messages de succès ;
- affichage des messages d'erreur ;
- respect des liens internes ;
- affichage des informations de démonstration.

Outils recommandés :

- Vitest ;
- Testing Library ;
- `@testing-library/jest-dom` ;
- `@testing-library/user-event`.

## Tests d'intégration

Objectif : vérifier la communication entre plusieurs éléments du frontend.

Scénarios à prévoir :

- inscription locale puis redirection ;
- connexion utilisateur puis redirection vers `/dashboard` ;
- connexion administrateur puis redirection vers `/admin/dashboard` ;
- compte invalide avec message d'erreur ;
- session créée puis lecture par une page protégée ;
- déconnexion puis suppression de la session ;
- consentement accepté ou refusé puis persistance ;
- formulaire bêta avec API configurée ;
- formulaire bêta sans API configurée ;
- formulaire d'authentification avec API configurée ;
- formulaire d'authentification en mode local ;
- changement de route avec React Router.

## Tests E2E avec navigateur

Objectif : reproduire les parcours utilisateur dans un vrai navigateur.

Scénarios prioritaires :

- visite de la page d'accueil ;
- création d'un compte utilisateur ;
- connexion utilisateur ;
- accès aux pages membre ;
- connexion administrateur ;
- accès aux pages administrateur ;
- déconnexion ;
- demande de réinitialisation ;
- inscription à la liste d'attente ;
- acceptation des cookies ;
- refus des cookies ;
- modification des préférences cookies ;
- navigation directe vers une route ;
- ouverture d'une route inconnue ;
- ouverture des pages légales ;
- affichage du rapport ;
- utilisation du retour en haut.

Outils recommandés :

- Playwright ;
- navigateur Chromium ;
- Firefox ;
- WebKit.

## Tests des API simulées

Objectif : tester les appels HTTP sans dépendre d'un backend réel.

Actions API à simuler :

- `login` ;
- `register` ;
- `reset` ;
- inscription à la liste d'attente.

Cas à tester :

- réponse HTTP 200 ;
- réponse HTTP 400 ;
- réponse HTTP 401 ;
- réponse HTTP 500 ;
- service indisponible ;
- réponse utilisateur valide ;
- réponse utilisateur invalide ;
- utilisateur avec rôle `user` ;
- utilisateur avec rôle `admin` ;
- champ `createdAt` présent ;
- champ `createdAt` absent ;
- réponse avec une propriété `user` ;
- réponse avec l'utilisateur à la racine.

Outils recommandés :

- MSW ;
- mock global de `fetch` ;
- Playwright avec interception réseau.

## Tests de contrats API

Objectif : vérifier les données échangées avec les services.

Corps attendu pour l'authentification :

```json
{
  "action": "login",
  "email": "lecteur@example.com",
  "password": "mot-de-passe"
}
```

Corps attendu pour l'inscription bêta :

```json
{
  "email": "lecteur@example.com",
  "consent": true
}
```

Vérifications :

- méthode HTTP `POST` ;
- en-tête `Content-Type: application/json` ;
- présence de `credentials: "include"` pour l'authentification ;
- ajout de `consent` pour l'inscription ;
- absence de mot de passe pour la réinitialisation ;
- format du rôle ;
- format de l'adresse e-mail ;
- format de `createdAt`.

## Tests d'autorisation

Objectif : vérifier les comportements d'accès implementes dans le frontend.

Cas à tester :

- utilisateur non connecté ;
- membre sur une page membre ;
- membre sur une page administrateur ;
- administrateur sur une page administrateur ;
- administrateur sur une page membre ;
- session invalide ;
- session avec rôle inconnu ;
- session supprimée ;
- accès direct à une URL protégée ;
- déconnexion depuis un espace membre ;
- déconnexion depuis un espace administrateur.

Important : ces tests vérifient uniquement la navigation frontend.
Les autorisations réelles doivent être imposées côté API.

## Tests d'accessibilité

Objectif : vérifier l'accessibilité des écrans et des interactions.

Tests à prévoir :

- présence d'un titre principal ;
- ordre logique des titres ;
- labels associés aux champs ;
- navigation au clavier ;
- focus visible ;
- lien d'accès au contenu principal ;
- libellés des boutons ;
- état du bouton de visibilité du mot de passe ;
- zones de feedback accessibles ;
- rôles `status` et `alert` ;
- contraste des couleurs ;
- navigation sur mobile ;
- compatibilité avec les lecteurs d'écran.

Outils recommandés :

- axe-core ;
- `@axe-core/playwright`.

## Tests responsive

Objectif : contrôler l'affichage sur différentes tailles d'écran.

Tailles recommandées :

- mobile : 375 x 667 ;
- mobile large : 430 x 932 ;
- tablette : 768 x 1024 ;
- ordinateur portable : 1366 x 768 ;
- grand écran : 1920 x 1080.

Vérifications :

- menu mobile ;
- formulaires ;
- tableaux ;
- cartes ;
- pied de page ;
- bannière cookies ;
- retour en haut ;
- absence de contenu caché ou déplacé ;
- absence de défilement horizontal.

## Tests visuels

Objectif : détecter les régressions d'apparence.

Pages prioritaires :

- accueil ;
- connexion ;
- inscription ;
- réinitialisation ;
- tableau de bord membre ;
- accueil membre ;
- bibliothèques ;
- archives ;
- conversations ;
- notifications ;
- profil membre ;
- tableau de bord administrateur ;
- gestion des utilisateurs ;
- historique administrateur ;
- pages légales ;
- page 404.

Outils recommandés :

- captures Playwright ;
- Pixelmatch ;
- PNGJS.

## Tests de compatibilité navigateur

Objectif : vérifier le fonctionnement sur plusieurs moteurs.

Navigateurs à couvrir :

- Chrome ou Chromium ;
- Firefox ;
- Safari ou WebKit ;
- Edge.

Fonctionnalités sensibles :

- Web Crypto ;
- `localStorage` ;
- `sessionStorage` ;
- React Router ;
- affichage CSS ;
- formulaires HTML ;
- navigation au clavier.

## Tests de performance

Objectif : identifier les ralentissements ou les coûts de chargement inutiles.

Mesures recommandées :

- First Contentful Paint ;
- Largest Contentful Paint ;
- Time to Interactive ;
- poids JavaScript ;
- poids CSS ;
- poids des polices ;
- taille des images ;
- temps de chargement sur mobile ;
- temps de chargement sur réseau limité.

Outil recommandé :

- Lighthouse.

## Tests de build

Ces tests peuvent être utilisés immédiatement.

Commandes :

```powershell
npm run lint
npm run build
```

Vérifications :

- compilation TypeScript ;
- génération du dossier `dist` ;
- compilation Vite ;
- règles ESLint ;
- absence d'erreurs de typage.

## Tests Docker

Objectif : vérifier que l'application se construit et s'exécute dans son conteneur.

Commandes :

```powershell
docker build -t novelee-frontend .
docker run --rm -p 8080:80 novelee-frontend
```

Vérifications :

- construction en plusieurs étapes ;
- génération du build de production ;
- démarrage de Nginx ;
- affichage de l'application ;
- routage SPA ;
- redirection des URL inconnues vers `index.html` ;
- chargement des ressources statiques.

## Tests de fumée déployés

Objectif : vérifier rapidement qu'une version déployée est utilisable.

Vérifications :

- réponse HTTP de la racine ;
- chargement des fichiers JavaScript ;
- chargement des fichiers CSS ;
- chargement des polices ;
- accès direct aux routes ;
- absence d'erreurs console ;
- fonctionnement du formulaire bêta ;
- fonctionnement de l'authentification ;
- fonctionnement du mode démo si activé.

## Tests de sécurité frontend

Le projet doit éviter de considérer le mode démo comme une authentification réelle.

Vérifications :

- aucune clé privée ou secret dans les variables `VITE_*` ;
- aucune donnée sensible dans le dépôt ;
- aucun mot de passe réel publié ;
- gestion sûre des données locales ;
- liens externes avec `rel="noreferrer"` ;
- validation des réponses API ;
- validation du rôle côté serveur ;
- absence de redirections inattendues ;
- gestion des erreurs sans fuite d'informations techniques.

## Tests manuels

Objectifs :

- confirmer les parcours réels ;
- vérifier les textes ;
- contrôler l'ergonomie ;
- tester les lecteurs d'écran ;
- tester les zones de focus ;
- vérifier les retours utilisateur ;
- comparer l'application avec la charte graphique.

## Ordre de mise en place recommandé

1. Compléter les tests des routes et de tous les formulaires.
2. Ajouter MSW pour standardiser les scénarios d'API simulée.
3. Étendre les parcours E2E à l'administration et à l'inscription bêta.
4. Ajouter des contrôles d'accessibilité axe-core.
5. Ajouter des mesures Lighthouse.
6. Ajouter les tests Docker et les tests de fumée en environnement déployé.
7. Ajouter les commandes de test dans une pipeline CI/CD.

## Première suite ajoutée

- `authService.test.ts` : rôles, sessions, comptes locaux et mots de passe.
- `AuthenticationPage.test.tsx` : connexion, inscription, erreurs et visibilité du mot de passe.
- `BetaSignupSection.test.tsx` : succès, erreurs HTTP et API désactivée.
- `CookieBanner.test.tsx` : consentement, persistance et réouverture des préférences.
- `dashboardAccess.test.tsx` : redirections frontend selon la session et le rôle.
- `profileService.test.ts` : RG-09 à RG-14, bornes du profil, isolation et projection publique sans données privées.
- `ProfileSettingsPage.test.tsx` : options RG-12/RG-13, sauvegarde temporaire, annulation et aperçu public.
- `server/authApp.test.js` : tests HTTP du faux backend d'inscription et de connexion.
- `mainFlows.e2e.spec.ts` : accueil, connexion de démonstration, déconnexion et route 404.

Les tests E2E nécessitent l'installation du navigateur Playwright, par exemple avec
`npx playwright install chromium`. Les vérifications d'accès des tableaux de bord
concernent uniquement le frontend et ne remplacent pas une autorisation côté serveur.
