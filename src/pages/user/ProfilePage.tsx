import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import {
  getReaderProfile,
  toPublicReaderProfile,
} from '../../features/profile/profileService'
import type { PublicReaderProfile, ReaderProfile } from '../../features/profile/types'
import { readPageSession } from '../../lib/pageSession'
import '../styles/AccountPages.css'

function ProfilePage() {
  const [session] = useState(readPageSession)
  const [profile, setProfile] = useState<ReaderProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const publicProfile: PublicReaderProfile | null = profile
    ? toPublicReaderProfile(profile, [])
    : null

  useEffect(() => {
    const email = session.user?.role === 'user' ? session.user.email : null
    if (!email) return

    let active = true
    getReaderProfile(email)
      .then((loadedProfile) => {
        if (active) setProfile(loadedProfile)
      })
      .catch((loadError: unknown) => {
        if (!active) return
        setError(
          loadError instanceof Error
            ? loadError.message
            : 'Impossible de charger le profil.',
        )
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [session.user])

  if (session.error) {
    return <main className="role-area" id="main-content"><div className="role-area-panel" role="alert"><h1>Session indisponible</h1><p>{session.error}</p><Link className="button button-primary" to="/connexion">Se reconnecter</Link></div></main>
  }
  if (!session.user) return <Navigate to="/connexion" replace />
  if (session.user.role !== 'user') return <Navigate to="/admin/dashboard" replace />

  return (
    <main className="role-area" id="main-content">
      <div className="role-area-shell">
        <p className="eyebrow">Espace membre</p>
        <h1>Mon profil</h1>
        <p className="role-area-intro">
          Consulte ton profil et les informations associées à ton compte Novelee.
        </p>
        <div className="profile-settings-actions profile-page-actions">
          <Link className="button button-primary" to="/profil/parametres">Modifier mon profil</Link>
        </div>
        {loading && <p role="status">Chargement du profil…</p>}
        {error && <p className="role-area-error" role="alert">{error}</p>}
        {publicProfile && (
          <section className="role-area-panel" aria-labelledby="public-profile-title">
            <div className="role-area-panel-heading">
              <h2 id="public-profile-title">Aperçu public</h2>
            </div>
            <div
              className="profile-public-avatar"
              role="img"
              aria-label={`Avatar de ${publicProfile.displayName}`}
            >
              {publicProfile.avatarUrl ? (
                <img src={publicProfile.avatarUrl} alt="" />
              ) : (
                publicProfile.displayName
                  .split(/\s+/)
                  .filter(Boolean)
                  .slice(0, 2)
                  .map((part) => part.charAt(0).toUpperCase())
                  .join('')
              )}
            </div>
            <dl className="role-area-profile">
              <div>
                <dt>Nom affiché</dt>
                <dd>{publicProfile.displayName}</dd>
              </div>
              <div>
                <dt>Présentation</dt>
                <dd>{publicProfile.bio || 'Aucune présentation renseignée.'}</dd>
              </div>
              <div>
                <dt>Genres préférés</dt>
                <dd>
                  {publicProfile.favoriteGenres.length
                    ? publicProfile.favoriteGenres.join(', ')
                    : 'Aucun genre sélectionné.'}
                </dd>
              </div>
              <div>
                <dt>Livres</dt>
                <dd>
                  {publicProfile.books.length
                    ? publicProfile.books.map((book) => book.title).join(', ')
                    : 'Aucun livre public pour le moment.'}
                </dd>
              </div>
            </dl>
          </section>
        )}
        <section className="role-area-panel" aria-labelledby="profile-title">
          <div className="role-area-panel-heading">
            <h2 id="profile-title">Informations du compte (privées)</h2>
            <span className="role-area-account">{session.user.email}</span>
          </div>
          <dl className="role-area-profile">
            <div><dt>Adresse e-mail</dt><dd>{session.user.email}</dd></div>
            <div><dt>Rôle</dt><dd>Membre</dd></div>
            <div><dt>Membre depuis</dt><dd>{new Date(session.user.createdAt).toLocaleDateString('fr-FR')}</dd></div>
          </dl>
        </section>
        <p className="role-area-note">
          Profil de démonstration : ces préférences sont en mémoire et ne sont pas encore
          synchronisées avec un serveur.
        </p>
      </div>
    </main>
  )
}

export default ProfilePage
