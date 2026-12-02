# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: mainFlows.e2e.spec.ts >> un membre de démonstration peut se connecter puis se déconnecter
- Location: src\TESTS\mainFlows.e2e.spec.ts:14:1

# Error details

```
Error: locator.fill: Error: strict mode violation: getByLabel('Mot de passe') resolved to 2 elements:
    1) <input value="" required="" minlength="8" type="password" name="password" id="auth-password" autocomplete="current-password" class="email-input password-input" placeholder="8 caractères minimum"/> aka getByRole('textbox', { name: 'Mot de passe' })
    2) <button type="button" aria-pressed="false" class="password-visibility-toggle" aria-label="Afficher le mot de passe">…</button> aka getByRole('button', { name: 'Afficher le mot de passe' })

Call log:
  - waiting for getByLabel('Mot de passe')

```

# Page snapshot

```yaml
- generic [ref=e2]:
  - link "Aller au contenu" [ref=e3] [cursor=pointer]:
    - /url: "#main-content"
  - banner [ref=e4]:
    - generic [ref=e5]:
      - link "Novelee, accueil" [ref=e6] [cursor=pointer]:
        - /url: /
      - generic [ref=e7]:
        - navigation "Navigation principale" [ref=e8]:
          - link "Les problèmes" [ref=e9] [cursor=pointer]:
            - /url: /#problemes
          - link "Nos solutions" [ref=e10] [cursor=pointer]:
            - /url: /#solutions
          - link "À propos de nous" [ref=e11] [cursor=pointer]:
            - /url: /#about
          - link "Contact" [ref=e12] [cursor=pointer]:
            - /url: /#contact
        - link "Je m’inscris" [ref=e13] [cursor=pointer]:
          - /url: /inscription
  - main [ref=e14]:
    - generic [ref=e15]:
      - complementary [ref=e16]:
        - generic [aria-hidden] [ref=e17]: ✳
        - paragraph [ref=e18]: Novelee, au fil des pages
        - paragraph [ref=e19]:
          - text: « Les livres sont encore meilleurs
          - emphasis [ref=e20]: à plusieurs.
          - text: »
        - paragraph [ref=e21]: Des lecteurs qui te ressemblent, des discussions sans spoilers, et de belles découvertes à partager.
        - generic [aria-hidden] [ref=e22]:
          - generic [ref=e23]: ✧
          - strong [ref=e24]: Une histoireà vivre ensemble
          - generic [ref=e26]: NOVELEE · DEPUIS LA PREMIÈRE PAGE
      - region "Retrouve ta communauté." [ref=e27]:
        - link "← Retour à l’accueil" [ref=e28] [cursor=pointer]:
          - /url: /
        - paragraph [ref=e29]: Heureux de te revoir
        - heading "Retrouve ta communauté." [level=1] [ref=e30]
        - paragraph [ref=e31]: Connecte-toi pour retrouver tes échanges et tes prochaines lectures.
        - generic [ref=e32]:
          - generic [ref=e33]: Adresse e-mail
          - textbox "Adresse e-mail" [active] [ref=e34]:
            - /placeholder: toi@exemple.fr
            - text: lecteur@novelee.test
          - generic [ref=e35]:
            - generic [ref=e36]: Mot de passe
            - link "Mot de passe oublié ?" [ref=e37] [cursor=pointer]:
              - /url: /mot-de-passe-oublie
          - generic [ref=e38]:
            - textbox "Mot de passe" [ref=e39]:
              - /placeholder: 8 caractères minimum
            - button "Afficher le mot de passe" [ref=e40] [cursor=pointer]
          - button "Me connecter" [ref=e44] [cursor=pointer]:
            - text: Me connecter
            - generic [aria-hidden] [ref=e45]: →
          - alert [ref=e46]
        - paragraph [ref=e47]:
          - generic [ref=e48]: "Compte membre de démonstration :"
          - strong [ref=e49]: lecteur@novelee.test
          - generic [ref=e50]: "Mot de passe :"
          - strong [ref=e51]: DemoUser!2026
          - generic [ref=e53]: "Compte admin de démonstration :"
          - strong [ref=e54]: admin@novelee.test
          - generic [ref=e55]: "Mot de passe :"
          - strong [ref=e56]: DemoAdmin!2026
        - paragraph [ref=e57]:
          - text: Pas encore de compte ?
          - link "Créer un compte" [ref=e58] [cursor=pointer]:
            - /url: /inscription
  - contentinfo [ref=e59]:
    - generic [ref=e60]:
      - generic [ref=e61]:
        - generic [ref=e62]:
          - link "Novelee, accueil" [ref=e63] [cursor=pointer]:
            - /url: /
            - generic [aria-hidden] [ref=e64]: ✳
            - generic [ref=e65]: Novelee
          - paragraph [ref=e66]: Les belles histoires se vivent aussi à plusieurs.
        - navigation "Informations et pages légales" [ref=e67]:
          - link "Mentions légales" [ref=e68] [cursor=pointer]:
            - /url: /mentions-legales
          - link "Confidentialité" [ref=e69] [cursor=pointer]:
            - /url: /confidentialite
          - link "Conditions d’utilisation" [ref=e70] [cursor=pointer]:
            - /url: /conditions-utilisation
          - link "Cookies" [ref=e71] [cursor=pointer]:
            - /url: /cookies
          - link "Gestion des données" [ref=e72] [cursor=pointer]:
            - /url: /gestion-protection-donnees
          - link "Accessibilité" [ref=e73] [cursor=pointer]:
            - /url: /accessibilite
      - generic [ref=e74]:
        - generic [ref=e75]: © 2026 Novelee. Fait pour les amoureux des livres.
        - link "Nous contacter" [ref=e76] [cursor=pointer]:
          - /url: /#contact
        - button "Remonter en haut de la page" [ref=e77] [cursor=pointer]
  - complementary "Choix des cookies" [ref=e80]:
    - generic [ref=e81]:
      - strong [ref=e82]: Tu gardes le contrôle.
      - paragraph [ref=e83]:
        - text: Nous n’utilisons aucun traceur non essentiel sans ton accord.
        - link "En savoir plus" [ref=e84] [cursor=pointer]:
          - /url: /cookies
    - generic [ref=e85]:
      - button "Refuser" [ref=e86] [cursor=pointer]
      - button "Accepter" [ref=e87] [cursor=pointer]
```

# Test source

```ts
  1  | /*
  2  |  * Parcours navigateur de fumée exécutés contre l'application réelle en mode
  3  |  * développement. Les comptes de démonstration ne valident pas une authentification
  4  |  * de production et ne doivent contenir aucune donnée réelle.
  5  |  */
  6  | import { expect, test } from '@playwright/test'
  7  | 
  8  | test('la page d’accueil est accessible', async ({ page }) => {
  9  |   await page.goto('/')
  10 | 
  11 |   await expect(page.locator('body')).toContainText('Novelee')
  12 | })
  13 | 
  14 | test('un membre de démonstration peut se connecter puis se déconnecter', async ({ page }) => {
  15 |   await page.goto('/connexion')
  16 |   await page.getByLabel('Adresse e-mail').fill('lecteur@novelee.test')
> 17 |   await page.getByLabel('Mot de passe').fill('DemoUser!2026')
     |                                         ^ Error: locator.fill: Error: strict mode violation: getByLabel('Mot de passe') resolved to 2 elements:
  18 |   await page.getByRole('button', { name: /me connecter/i }).click()
  19 | 
  20 |   await expect(page).toHaveURL(/\/dashboard$/)
  21 |   await expect(page.getByRole('heading', { name: 'Bonjour, lecteur·rice.' })).toBeVisible()
  22 | 
  23 |   await page.getByRole('button', { name: 'Se déconnecter' }).click()
  24 | 
  25 |   await expect(page).toHaveURL(/\/connexion$/)
  26 | })
  27 | 
  28 | test('les routes inconnues affichent la page introuvable', async ({ page }) => {
  29 |   await page.goto('/route-de-test-inconnue')
  30 | 
  31 |   await expect(page.locator('body')).toContainText(/introuvable|404/i)
  32 | })
  33 | 
```