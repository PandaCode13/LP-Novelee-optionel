/*
 * Vérifie l'affichage, la mémorisation et la réouverture des choix de cookies.
 * Le composant doit respecter le consentement déjà enregistré dans le navigateur.
 */
import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import CookieBanner from '../components/layout/CookieBanner'
import { openCookiePreferences } from '../hooks/useCookieConsent'

const consentKey = 'novelee-cookie-consent'

// Rend la bannière dans le routeur nécessaire au lien d'information sur les cookies.
function renderCookieBanner() {
  return render(
    <MemoryRouter>
      <CookieBanner />
    </MemoryRouter>,
  )
}

describe('CookieBanner', () => {
  it('permet de refuser les cookies et mémorise le choix', async () => {
    const user = userEvent.setup()
    renderCookieBanner()

    await user.click(screen.getByRole('button', { name: 'Refuser' }))

    expect(localStorage.getItem(consentKey)).toBe('refused')
    expect(screen.queryByRole('complementary', { name: 'Choix des cookies' })).toBeNull()
  })

  it('permet d’accepter les cookies et mémorise le choix', async () => {
    const user = userEvent.setup()
    renderCookieBanner()

    await user.click(screen.getByRole('button', { name: 'Accepter' }))

    expect(localStorage.getItem(consentKey)).toBe('accepted')
    expect(screen.queryByText('Tu gardes le contrôle.')).not.toBeInTheDocument()
  })

  it('ne montre pas la bannière si un choix est déjà enregistré', () => {
    localStorage.setItem(consentKey, 'refused')

    renderCookieBanner()

    expect(screen.queryByText('Tu gardes le contrôle.')).not.toBeInTheDocument()
  })

  it('réouvre la bannière lorsque les préférences sont demandées', async () => {
    localStorage.setItem(consentKey, 'accepted')
    renderCookieBanner()

    act(() => {
      openCookiePreferences()
    })

    expect(await screen.findByText('Tu gardes le contrôle.')).toBeInTheDocument()
    expect(localStorage.getItem(consentKey)).toBeNull()
  })
})
