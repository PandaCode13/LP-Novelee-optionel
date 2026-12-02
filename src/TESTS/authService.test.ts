/*
 * Vérifie le service d'authentification locale utilisé par le mode de
 * démonstration : validation des rôles, gestion de session, normalisation des
 * adresses, stockage des comptes et contrôle des mots de passe.
 */
import { describe, expect, it } from 'vitest'
import {
  clearCurrentUser,
  getCurrentUser,
  isValidUserRole,
  loginLocalAccount,
  registerLocalAccount,
  startUserSession,
} from '../features/auth/authService'

const accountsKey = 'novelee.demo.accounts.v1'
const sessionKey = 'novelee.demo.session.v1'

describe('isValidUserRole', () => {
  it('accepte uniquement les rôles utilisateur et administrateur', () => {
    expect(isValidUserRole('user')).toBe(true)
    expect(isValidUserRole('admin')).toBe(true)
    expect(isValidUserRole('guest')).toBe(false)
    expect(isValidUserRole(null)).toBe(false)
  })
})

describe('gestion de session', () => {
  it('renvoie null sans session puis lit une session valide', () => {
    expect(getCurrentUser()).toBeNull()

    const user = {
      email: 'lecteur@example.com',
      role: 'user' as const,
      createdAt: '2026-01-01T00:00:00.000Z',
    }

    startUserSession(user)

    expect(getCurrentUser()).toEqual(user)
  })

  it('signale une session illisible ou invalide', () => {
    sessionStorage.setItem(sessionKey, '{')
    expect(() => getCurrentUser()).toThrow('La session locale est illisible.')

    sessionStorage.setItem(sessionKey, JSON.stringify({ email: 'lecteur@example.com' }))
    expect(() => getCurrentUser()).toThrow('La session locale est invalide.')
  })

  it('supprime la session courante', () => {
    sessionStorage.setItem(sessionKey, JSON.stringify({ email: 'lecteur@example.com' }))

    clearCurrentUser()

    expect(sessionStorage.getItem(sessionKey)).toBeNull()
  })
})

describe('comptes locaux', () => {
  it('normalise l’adresse à l’inscription et ne stocke pas le mot de passe en clair', async () => {
    const user = await registerLocalAccount(
      '  Lecteur@Example.com ',
      'mot-de-passe-valide',
      ' Léa ',
      ' Martin ',
    )
    const storedAccounts = JSON.parse(localStorage.getItem(accountsKey) ?? '[]')

    expect(user.email).toBe('lecteur@example.com')
    expect(user.firstName).toBe('Léa')
    expect(user.lastName).toBe('Martin')
    expect(user.role).toBe('user')
    expect(storedAccounts).toHaveLength(1)
    expect(storedAccounts[0].passwordHash).not.toBe('mot-de-passe-valide')
    expect(getCurrentUser()).toEqual(user)
  })

  it('refuse une adresse déjà inscrite après normalisation', async () => {
    await registerLocalAccount('lecteur@example.com', 'mot-de-passe-valide', 'Léa', 'Martin')

    await expect(
      registerLocalAccount(' Lecteur@Example.com ', 'autre-mot-de-passe', 'Léa', 'Martin'),
    ).rejects.toThrow('Un compte existe déjà avec cette adresse e-mail.')
  })

  it('refuse une inscription sans prénom ou nom', async () => {
    await expect(
      registerLocalAccount('lecteur@example.com', 'mot-de-passe-valide', '', 'Martin'),
    ).rejects.toThrow('Le prénom et le nom sont obligatoires.')
  })

  it('connecte un compte de démonstration avec les bons identifiants', async () => {
    const user = await loginLocalAccount('LECTEUR@novelee.test', 'DemoUser!2026')

    expect(user).toMatchObject({
      email: 'lecteur@novelee.test',
      role: 'user',
    })
    expect(getCurrentUser()).toEqual(user)
  })

  it('refuse des identifiants de démonstration incorrects', async () => {
    await expect(
      loginLocalAccount('lecteur@novelee.test', 'mauvais-mot-de-passe'),
    ).rejects.toThrow('E-mail ou mot de passe invalide.')
  })

  it('refuse les adresses réservées aux comptes de démonstration', async () => {
    await expect(
      registerLocalAccount('admin@novelee.test', 'mot-de-passe-valide', 'Admin', 'Novelee'),
    ).rejects.toThrow('Cette adresse est réservée à un compte de démonstration.')
  })

  it('signale les données locales de comptes au format invalide', async () => {
    localStorage.setItem(accountsKey, JSON.stringify([{ email: 'invalide@example.com' }]))

    await expect(loginLocalAccount('invalide@example.com', 'mot-de-passe')).rejects.toThrow(
      'Les comptes enregistrés dans ce navigateur ont un format invalide.',
    )
  })
})
