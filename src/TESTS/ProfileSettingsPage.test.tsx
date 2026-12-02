/*
 * Vérifie le formulaire des préférences lecteur et son affichage sur le profil.
 * Les tests couvrent le parcours frontend avec le service de démonstration en mémoire.
 */
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { getReaderProfile } from '../features/profile/profileService'
import ProfilePage from '../pages/user/ProfilePage'
import ProfileSettingsPage from '../pages/user/ProfileSettingsPage'

// Prépare une session membre dédiée au scénario de profil.
function renderProfileSettings(email: string) {
  sessionStorage.setItem(
    'novelee.demo.session.v1',
    JSON.stringify({
      email,
      role: 'user',
      createdAt: '2026-01-01T00:00:00.000Z',
    }),
  )

  return render(
    <MemoryRouter initialEntries={['/profil/parametres']}>
      <Routes>
        <Route path="/profil/parametres" element={<ProfileSettingsPage />} />
        <Route path="/profil" element={<ProfilePage />} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('ProfileSettingsPage', () => {
  it('affiche les préférences et permet de les consulter sur la page profil après sauvegarde', async () => {
    const user = userEvent.setup()
    renderProfileSettings('feature01-save@example.com')

    const displayName = await screen.findByLabelText('Nom affiché')
    await user.clear(displayName)
    await user.type(displayName, 'Lectrice Curieuse')
    await user.type(screen.getByLabelText('Présentation'), 'Je découvre la fantasy.')
    await user.click(screen.getByRole('checkbox', { name: 'Fantasy / science-fiction' }))
    await user.click(screen.getByRole('radio', { name: 'Visible' }))
    await user.click(screen.getByRole('radio', { name: 'Aucun' }))
    await user.click(screen.getByRole('button', { name: 'Enregistrer mes préférences' }))

    expect(await screen.findByRole('status')).toHaveTextContent(
      'Tes préférences de démonstration ont été enregistrées.',
    )
    await user.click(screen.getByRole('link', { name: 'Voir mon profil' }))

    expect(await screen.findByText('Lectrice Curieuse')).toBeInTheDocument()
    expect(screen.getByText('Je découvre la fantasy.')).toBeInTheDocument()
    expect(screen.getByText('Fantasy / science-fiction')).toBeInTheDocument()
    await expect(getReaderProfile('feature01-save@example.com')).resolves.toMatchObject({
      visibility: 'visible',
      contactPreference: 'none',
    })
  })

  it('propose uniquement les choix de confidentialité définis par RG-12 et RG-13', async () => {
    renderProfileSettings('feature01-options@example.com')

    await screen.findByLabelText('Nom affiché')

    expect(screen.getAllByRole('radio', { name: /^(Visible|Masqué)$/ })).toHaveLength(2)
    expect(
      screen.getAllByRole('radio', { name: /^(Lecteurs compatibles|Aucun)$/ }),
    ).toHaveLength(2)
  })

  it('affiche un aperçu public sans adresse e-mail ni nom légal', async () => {
    const user = userEvent.setup()
    renderProfileSettings('private-data@example.com')
    await screen.findByLabelText('Nom affiché')

    await user.click(screen.getByRole('link', { name: 'Voir mon profil' }))

    const publicProfile = await screen.findByRole('region', { name: 'Aperçu public' })
    expect(publicProfile).toHaveTextContent('Nouveau lecteur')
    expect(publicProfile).not.toHaveTextContent('private-data@example.com')
    expect(publicProfile).not.toHaveTextContent('Informations du compte')
  })

  it('permet d’annuler les modifications non enregistrées', async () => {
    const user = userEvent.setup()
    renderProfileSettings('feature01-cancel@example.com')

    const displayName = await screen.findByLabelText('Nom affiché')
    const initialName = (displayName as HTMLInputElement).value

    await user.clear(displayName)
    await user.type(displayName, 'Nom temporaire')
    await user.click(screen.getByRole('button', { name: 'Annuler les modifications' }))

    expect(displayName).toHaveValue(initialName)
  })

  it('exige un nom affiché avant de soumettre le formulaire', async () => {
    const user = userEvent.setup()
    renderProfileSettings('feature01-required@example.com')

    const displayName = await screen.findByLabelText('Nom affiché')
    await user.clear(displayName)
    await user.click(screen.getByRole('button', { name: 'Enregistrer mes préférences' }))

    expect(displayName).toBeRequired()
    expect(
      screen.queryByText('Tes préférences de démonstration ont été enregistrées.'),
    ).not.toBeInTheDocument()
  })
})
