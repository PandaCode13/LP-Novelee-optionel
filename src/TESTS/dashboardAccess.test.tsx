/*
 * Vérifie les redirections des tableaux de bord en fonction de la session et
 * du rôle. Ces vérifications couvrent la navigation frontend, pas la sécurité
 * d'autorisation qui doit être appliquée par une API côté serveur.
 */
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import UserDashboardPage from '../pages/user/DashboardPage'
import AdminDashboardPage from '../pages/admin/DashboardPage'

// Prépare la session navigateur consommée par readPageSession.
function setSession(role: 'user' | 'admin') {
  sessionStorage.setItem(
    'novelee.demo.session.v1',
    JSON.stringify({
      email: `${role}@example.com`,
      role,
      createdAt: '2026-01-01T00:00:00.000Z',
    }),
  )
}

// Rend les deux destinations et le formulaire de connexion utilisés par les redirections.
function renderDashboard(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/dashboard" element={<UserDashboardPage />} />
        <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
        <Route path="/connexion" element={<p>Page de connexion</p>} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('accès aux tableaux de bord', () => {
  it('redirige une session absente vers la connexion', () => {
    renderDashboard('/dashboard')

    expect(screen.getByText('Page de connexion')).toBeInTheDocument()
  })

  it('redirige un membre qui ouvre le tableau de bord admin vers son espace', () => {
    setSession('user')

    renderDashboard('/admin/dashboard')

    expect(screen.getByRole('heading', { name: 'Bonjour, lecteur·rice.' })).toBeInTheDocument()
  })

  it('redirige un administrateur qui ouvre le tableau de bord membre vers son espace', () => {
    setSession('admin')

    renderDashboard('/dashboard')

    expect(screen.getByRole('heading', { name: 'Tableau de bord admin' })).toBeInTheDocument()
  })

  it('permet à un membre d’ouvrir son tableau de bord', () => {
    setSession('user')

    renderDashboard('/dashboard')

    expect(screen.getByRole('heading', { name: 'Bonjour, lecteur·rice.' })).toBeInTheDocument()
  })
})
