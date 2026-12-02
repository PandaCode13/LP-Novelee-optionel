# Inscription — Faux backend Express

## Objectif

Tester localement l'envoi du formulaire d'inscription et la création d'un compte
avec prénom, nom, adresse e-mail, mot de passe et consentement.

Ce serveur est un outil de démonstration intégré au dépôt frontend ; ce n'est pas le
backend de production de Novelee.

## Architecture

- `src/features/auth/AuthenticationPage.tsx` affiche le formulaire et envoie les champs.
- `src/features/auth/authService.ts` conserve le parcours local de démonstration si
  aucune URL API n'est configurée.
- `server/authApp.js` contient les routes Express et les validations serveur.
- `server/index.js` démarre le serveur local sur le port 3001 par défaut.
- `vite.config.ts` transmet `/api/*` à Express pendant le développement.
- `server/authApp.test.js` valide les réponses HTTP sans base de données.

La requête est envoyée à `POST /api/auth` avec `action: "register"`. La réponse
utilisateur n'inclut ni mot de passe ni hash.

## Démarrage local

Dans `.env.local` :

```dotenv
VITE_AUTH_API_URL=/api/auth
```

Dans un premier terminal :

```powershell
npm run server:dev
```

Dans un second terminal :

```powershell
npm run dev
```

Le serveur Express écoute sur `http://127.0.0.1:3001`; le frontend lui parle par le
proxy Vite à `/api/auth`.

## Règles appliquées

- Le prénom et le nom sont obligatoires et limités chacun à 80 caractères.
- L'adresse e-mail est normalisée en minuscules et doit avoir un format valide.
- Le mot de passe doit contenir de 8 à 128 caractères.
- Le consentement doit être explicitement accepté.
- Une adresse e-mail normalisée ne peut créer qu'un compte.
- Les inscriptions publiques reçoivent toujours le rôle `user`.
- Le mot de passe est haché avec `scrypt`; le secret et le hash ne sont pas retournés.
- La connexion d'un compte inscrit est disponible pour tester le parcours frontend.
- La réinitialisation de mot de passe répond `501` : elle n'est pas simulée.

## Limites et sécurité

Les comptes et leurs hashes sont conservés dans une `Map` en mémoire et disparaissent
au redémarrage. Le serveur ne fournit ni base de données, ni sessions serveur, ni
cookie `HttpOnly`, ni mécanisme de récupération de mot de passe ou de limitation des
tentatives. Le frontend de démonstration garde encore les informations utilisateur
dans `sessionStorage`.

Ne pas déployer ce serveur et ne pas l'utiliser avec des comptes réels. Avant toute
utilisation de production, le remplacer par un backend avec stockage persistant,
gestion sécurisée des sessions, limitation des tentatives, validation côté serveur et
application des autorisations.

## Tests

```powershell
npm run test:server
npm run test:run -- src/TESTS/AuthenticationPage.test.tsx src/TESTS/authService.test.ts
```
