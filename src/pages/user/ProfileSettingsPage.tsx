import { useEffect, useState, type FormEvent } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { getReaderProfile, saveReaderProfile } from '../../features/profile/profileService'
import {
  readerGenres,
  type ReaderGenre,
  type ReaderProfile,
} from '../../features/profile/types'
import { readPageSession } from '../../lib/pageSession'
import '../styles/AccountPages.css'

function ProfileSettingsPage() {
  const [session] = useState(readPageSession)
  const [profile, setProfile] = useState<ReaderProfile | null>(null)
  const [savedProfile, setSavedProfile] = useState<ReaderProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [feedback, setFeedback] = useState('')

  useEffect(() => {
    const email = session.user?.role === 'user' ? session.user.email : null
    if (!email) return

    let active = true
    getReaderProfile(email)
      .then((loadedProfile) => {
        if (!active) return
        setProfile(loadedProfile)
        setSavedProfile(loadedProfile)
      })
      .catch((loadError: unknown) => {
        if (!active) return
        setError(
          loadError instanceof Error
            ? loadError.message
            : 'Impossible de charger les préférences du profil.',
        )
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [session.user])

  function toggleGenre(genre: ReaderGenre) {
    setProfile((currentProfile) => {
      if (!currentProfile) return currentProfile
      const isSelected = currentProfile.favoriteGenres.includes(genre)
      return {
        ...currentProfile,
        favoriteGenres: isSelected
          ? currentProfile.favoriteGenres.filter((item) => item !== genre)
          : [...currentProfile.favoriteGenres, genre],
      }
    })
    setFeedback('')
  }

  function updateProfile<K extends keyof ReaderProfile>(
    key: K,
    value: ReaderProfile[K],
  ) {
    setProfile((currentProfile) =>
      currentProfile ? { ...currentProfile, [key]: value } : currentProfile,
    )
    setFeedback('')
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!session.user || !profile) return

    setError('')
    setFeedback('')
    setSaving(true)
    try {
      const updatedProfile = await saveReaderProfile(session.user.email, profile)
      setProfile(updatedProfile)
      setSavedProfile(updatedProfile)
      setFeedback('Tes préférences de démonstration ont été enregistrées.')
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : 'Impossible d’enregistrer les préférences du profil.',
      )
    } finally {
      setSaving(false)
    }
  }

  function cancelChanges() {
    if (!savedProfile) return
    setProfile({
      ...savedProfile,
      favoriteGenres: [...savedProfile.favoriteGenres],
    })
    setError('')
    setFeedback('')
  }

  if (session.error) {
    return <main className="role-area" id="main-content"><div className="role-area-panel" role="alert"><h1>Session indisponible</h1><p>{session.error}</p><Link className="button button-primary" to="/connexion">Se reconnecter</Link></div></main>
  }
  if (!session.user) return <Navigate to="/connexion" replace />
  if (session.user.role !== 'user') return <Navigate to="/admin/dashboard" replace />

  return (
    <main className="role-area" id="main-content">
      <div className="role-area-shell">
        <p className="eyebrow">Espace membre</p>
        <h1>Paramètres du profil</h1>
        <p className="role-area-intro">Gère les préférences de ton espace membre.</p>
        <section className="role-area-panel" aria-labelledby="settings-title">
          <div className="role-area-panel-heading">
            <h2 id="settings-title">Préférences</h2>
            <span className="role-area-account">{session.user.email}</span>
          </div>
          {loading && <p role="status">Chargement de tes préférences…</p>}
          {error && <p className="role-area-error" role="alert">{error}</p>}
          {!loading && profile && (
            <form className="profile-settings-form" onSubmit={handleSubmit}>
              <fieldset className="profile-settings-group">
                <legend>Informations du profil</legend>
                <label className="field-label" htmlFor="reader-display-name">Nom affiché</label>
                <input
                  className="email-input"
                  id="reader-display-name"
                  name="displayName"
                  type="text"
                  autoComplete="nickname"
                  maxLength={40}
                  required
                  value={profile.displayName}
                  onChange={(event) => updateProfile('displayName', event.target.value)}
                  aria-describedby="reader-display-name-help"
                />
                <p className="profile-settings-help" id="reader-display-name-help">
                  Ce nom sera présenté aux autres membres selon ta visibilité.
                </p>

                <label className="field-label" htmlFor="reader-bio">Présentation</label>
                <textarea
                  className="email-input profile-settings-textarea"
                  id="reader-bio"
                  name="bio"
                  rows={4}
                  maxLength={280}
                  value={profile.bio}
                  onChange={(event) => updateProfile('bio', event.target.value)}
                  aria-describedby="reader-bio-count"
                />
                <p className="profile-settings-help" id="reader-bio-count">
                  {profile.bio.length}/280 caractères.
                </p>
              </fieldset>

              <fieldset className="profile-settings-group">
                <legend>Mes genres préférés</legend>
                <p className="profile-settings-help">
                  Choisis jusqu’à 10 genres pour personnaliser les suggestions de lecteurs.
                </p>
                <div className="profile-settings-options">
                  {readerGenres.map((genre) => (
                    <label className="profile-settings-option" key={genre}>
                      <input
                        type="checkbox"
                        name="favoriteGenres"
                        value={genre}
                        checked={profile.favoriteGenres.includes(genre)}
                        onChange={() => toggleGenre(genre)}
                      />
                      <span>{genre}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <fieldset className="profile-settings-group">
                <legend>Visibilité du profil</legend>
                <div className="profile-settings-options">
                  <label className="profile-settings-option">
                    <input
                      type="radio"
                      name="visibility"
                      value="visible"
                      checked={profile.visibility === 'visible'}
                      onChange={() => updateProfile('visibility', 'visible')}
                    />
                    <span>Visible</span>
                  </label>
                  <label className="profile-settings-option">
                    <input
                      type="radio"
                      name="visibility"
                      value="hidden"
                      checked={profile.visibility === 'hidden'}
                      onChange={() => updateProfile('visibility', 'hidden')}
                    />
                    <span>Masqué</span>
                  </label>
                </div>
                <p className="profile-settings-help">
                  Un profil masqué ne sera pas proposé aux autres membres.
                </p>
              </fieldset>

              <fieldset className="profile-settings-group">
                <legend>Demandes de contact</legend>
                <div className="profile-settings-options">
                  <label className="profile-settings-option">
                    <input
                      type="radio"
                      name="contactPreference"
                      value="compatible-readers"
                      checked={profile.contactPreference === 'compatible-readers'}
                      onChange={() => updateProfile('contactPreference', 'compatible-readers')}
                    />
                    <span>Lecteurs compatibles</span>
                  </label>
                  <label className="profile-settings-option">
                    <input
                      type="radio"
                      name="contactPreference"
                      value="none"
                      checked={profile.contactPreference === 'none'}
                      onChange={() => updateProfile('contactPreference', 'none')}
                    />
                    <span>Aucun</span>
                  </label>
                </div>
                <p className="profile-settings-help">
                  Avec « Aucun », tu ne recevras aucune suggestion de lecteurs compatibles.
                </p>
              </fieldset>

              {feedback && <p className="profile-settings-success" role="status">{feedback}</p>}
              <div className="profile-settings-actions">
                <button className="button button-primary" type="submit" disabled={saving}>
                  {saving ? 'Enregistrement…' : 'Enregistrer mes préférences'}
                </button>
                <button className="button profile-settings-cancel" type="button" onClick={cancelChanges} disabled={saving}>
                  Annuler les modifications
                </button>
                <Link to="/profil">Voir mon profil</Link>
              </div>
            </form>
          )}
        </section>
        <p className="role-area-note">
          Version frontend de démonstration : les modifications sont conservées en mémoire
          jusqu’au rechargement de la page. Elles ne sont pas envoyées à un serveur.
        </p>
      </div>
    </main>
  )
}

export default ProfileSettingsPage
