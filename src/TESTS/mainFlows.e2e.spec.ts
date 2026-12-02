/*
 * Parcours navigateur de fumée exécutés contre l'application réelle en mode
 * développement. Les comptes de démonstration ne valident pas une authentification
 * de production et ne doivent contenir aucune donnée réelle.
 */
import { expect, test } from '@playwright/test'

test('la page d’accueil est accessible', async ({ page }) => {
  await page.goto('/')

  await expect(page.locator('body')).toContainText('Novelee')
})

test('un membre de démonstration peut se connecter puis se déconnecter', async ({ page }) => {
  await page.goto('/connexion')
  await page.getByLabel('Adresse e-mail').fill('lecteur@novelee.test')
  await page.getByRole('textbox', { name: 'Mot de passe' }).fill('DemoUser!2026')
  await page.getByRole('button', { name: /me connecter/i }).click()

  await expect(page).toHaveURL(/\/dashboard$/)
  await expect(page.getByRole('heading', { name: 'Bonjour, lecteur·rice.' })).toBeVisible()

  await page.getByRole('button', { name: 'Se déconnecter' }).click()

  await expect(page).toHaveURL(/\/connexion$/)
})

test('les routes inconnues affichent la page introuvable', async ({ page }) => {
  await page.goto('/route-de-test-inconnue')

  await expect(page.locator('body')).toContainText(/introuvable|404/i)
})
