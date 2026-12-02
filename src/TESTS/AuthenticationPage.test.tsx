/*
 * Vérifie les parcours essentiels des formulaires d'authentification et leurs
 * transitions de navigation, sans dépendre d'un serveur d'authentification réel.
 */
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import AuthenticationPage from '../features/auth/AuthenticationPage'

const { authMocks, siteConfigMock } = vi.hoisted(() => ({
  authMocks: {
    loginLocalAccount: vi.fn(),
    registerLocalAccount: vi.fn(),
    startUserSession: vi.fn(),
  },
  siteConfigMock: { authApiUrl: '' },
}))

vi.mock('../features/auth/authService', () => authMocks)
vi.mock('../lib/siteConfig', () => ({ siteConfig: siteConfigMock }))

const demoUser = {
  email: 'lecteur@example.com',
  role: 'user' as const,
  createdAt: '2026-01-01T00:00:00.000Z',
}

// Affiche le formulaire demandé et une destination repérable après navigation.
function renderAuthenticationPage(mode: 'login' | 'register' | 'reset') {
  return render(
    <MemoryRouter initialEntries={[mode === 'reset' ? '/mot-de-passe-oublie' : `/${mode}`]}>
      <Routes>
        <Route path="/login" element={<AuthenticationPage mode="login" />} />
        <Route path="/register" element={<AuthenticationPage mode="register" />} />
        <Route path="/mot-de-passe-oublie" element={<AuthenticationPage mode="reset" />} />
        <Route path="/dashboard" element={<p>Espace membre chargé</p>} />
        <Route path="/admin/dashboard" element={<p>Espace admin chargé</p>} />
      </Routes>
    </MemoryRouter>,
  )
}

beforeEach(() => {
  siteConfigMock.authApiUrl = ''
  authMocks.loginLocalAccount.mockReset()
  authMocks.registerLocalAccount.mockReset()
  authMocks.startUserSession.mockReset()
})

describe('AuthenticationPage', () => {
  it('connecte un membre et le redirige vers son tableau de bord', async () => {
    const user = userEvent.setup()
    authMocks.loginLocalAccount.mockResolvedValue(demoUser)
    renderAuthenticationPage('login')

    await user.type(screen.getByLabelText('Adresse e-mail'), 'lecteur@example.com')
    await user.type(screen.getByLabelText('Mot de passe'), 'mot-de-passe')
    await user.click(screen.getByRole('button', { name: /me connecter/i }))

    expect(await screen.findByText('Espace membre chargé')).toBeInTheDocument()
    expect(authMocks.loginLocalAccount).toHaveBeenCalledWith(
      'lecteur@example.com',
      'mot-de-passe',
    )
  })

  it('affiche l’erreur retournée par la connexion locale', async () => {
    const user = userEvent.setup()
    authMocks.loginLocalAccount.mockRejectedValue(new Error('Identifiants invalides.'))
    renderAuthenticationPage('login')

    await user.type(screen.getByLabelText('Adresse e-mail'), 'lecteur@example.com')
    await user.type(screen.getByLabelText('Mot de passe'), 'mauvais-mot-de-passe')
    await user.click(screen.getByRole('button', { name: /me connecter/i }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Identifiants invalides.')
  })

  it('exige le consentement avant de soumettre une inscription', async () => {
    const user = userEvent.setup()
    authMocks.registerLocalAccount.mockResolvedValue(demoUser)
    renderAuthenticationPage('register')

    await user.type(screen.getByLabelText('Prénom'), 'Léa')
    await user.type(screen.getByLabelText('Nom'), 'Martin')
    await user.type(screen.getByLabelText('Adresse e-mail'), 'lecteur@example.com')
    await user.type(screen.getByLabelText('Mot de passe'), 'mot-de-passe')
    await user.click(screen.getByRole('button', { name: /créer mon compte/i }))

    expect(authMocks.registerLocalAccount).not.toHaveBeenCalled()

    await user.click(screen.getByRole('checkbox'))
    await user.click(screen.getByRole('button', { name: /créer mon compte/i }))

    expect(await screen.findByText('Espace membre chargé')).toBeInTheDocument()
    expect(authMocks.registerLocalAccount).toHaveBeenCalledWith(
      'lecteur@example.com',
      'mot-de-passe',
      'Léa',
      'Martin',
    )
  })

  it('envoie les champs prénom et nom au service API', async () => {
    const user = userEvent.setup()
    siteConfigMock.authApiUrl = '/api/auth'
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 201,
      json: async () => ({ user: demoUser }),
    })
    vi.stubGlobal('fetch', fetchMock)
    renderAuthenticationPage('register')

    await user.type(screen.getByLabelText('Prénom'), 'Léa')
    await user.type(screen.getByLabelText('Nom'), 'Martin')
    await user.type(screen.getByLabelText('Adresse e-mail'), 'lea@example.com')
    await user.type(screen.getByLabelText('Mot de passe'), 'mot-de-passe')
    await user.click(screen.getByRole('checkbox'))
    await user.click(screen.getByRole('button', { name: /créer mon compte/i }))

    expect(await screen.findByRole('status')).toHaveTextContent(
      'Ton compte a bien été créé. Tu peux maintenant te connecter.',
    )
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/auth',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({
          action: 'register',
          email: 'lea@example.com',
          password: 'mot-de-passe',
          firstName: 'Léa',
          lastName: 'Martin',
          consent: true,
        }),
      }),
    )
  })

  it('permet d’afficher et de masquer le mot de passe', async () => {
    const user = userEvent.setup()
    renderAuthenticationPage('login')
    const password = screen.getByLabelText('Mot de passe')

    await user.click(screen.getByRole('button', { name: 'Afficher le mot de passe' }))
    expect(password).toHaveAttribute('type', 'text')

    await user.click(screen.getByRole('button', { name: 'Masquer le mot de passe' }))
    expect(password).toHaveAttribute('type', 'password')
  })

  it('informe lorsque la réinitialisation nécessite une API configurée', async () => {
    const user = userEvent.setup()
    renderAuthenticationPage('reset')

    await user.type(screen.getByLabelText('Adresse e-mail'), 'lecteur@example.com')
    await user.click(screen.getByRole('button', { name: /envoyer les instructions/i }))

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(
        'La réinitialisation par e-mail nécessite un service d’authentification configuré.',
      )
    })
  })
})
