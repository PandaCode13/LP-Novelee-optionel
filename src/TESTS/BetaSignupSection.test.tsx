/*
 * Vérifie la liste d'attente bêta : consentement, données POST, succès,
 * erreurs HTTP et comportement lorsque l'API n'est pas configurée.
 */
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import BetaSignupSection from '../features/beta/BetaSignupSection'

const { siteConfigMock } = vi.hoisted(() => ({
  siteConfigMock: { betaApiUrl: 'https://api.example.test/beta' },
}))

vi.mock('../lib/siteConfig', () => ({ siteConfig: siteConfigMock }))

// Rend la section bêta dans le contexte de navigation attendu par ses liens.
function renderBetaSignupSection() {
  return render(
    <MemoryRouter>
      <BetaSignupSection />
    </MemoryRouter>,
  )
}

beforeEach(() => {
  siteConfigMock.betaApiUrl = 'https://api.example.test/beta'
})

describe('BetaSignupSection', () => {
  it('envoie l’adresse et le consentement puis confirme l’inscription', async () => {
    const user = userEvent.setup()
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 200 })
    vi.stubGlobal('fetch', fetchMock)
    renderBetaSignupSection()

    await user.type(screen.getByLabelText('Ton adresse e-mail'), 'lecteur@example.com')
    await user.click(screen.getByRole('checkbox'))
    await user.click(screen.getByRole('button', { name: 'Me tenir au courant' }))

    expect(await screen.findByRole('status')).toHaveTextContent(
      'Ton adresse e-mail a bien été enregistrée pour la bêta.',
    )
    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.example.test/beta',
      expect.objectContaining({
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'lecteur@example.com', consent: true }),
      }),
    )
    expect(screen.getByLabelText('Ton adresse e-mail')).toHaveValue('')
    expect(screen.getByRole('checkbox')).not.toBeChecked()
  })

  it('affiche une erreur lorsque le serveur refuse la demande', async () => {
    const user = userEvent.setup()
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 500 }))
    renderBetaSignupSection()

    await user.type(screen.getByLabelText('Ton adresse e-mail'), 'lecteur@example.com')
    await user.click(screen.getByRole('checkbox'))
    await user.click(screen.getByRole('button', { name: 'Me tenir au courant' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'L’inscription a échoué (HTTP 500).',
    )
  })

  it('explique que le service est désactivé sans appeler fetch', async () => {
    const user = userEvent.setup()
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    siteConfigMock.betaApiUrl = ''
    renderBetaSignupSection()

    await user.type(screen.getByLabelText('Ton adresse e-mail'), 'lecteur@example.com')
    await user.click(screen.getByRole('checkbox'))
    await user.click(screen.getByRole('button', { name: 'Me tenir au courant' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Les inscriptions en ligne ne sont pas encore activées.',
    )
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
