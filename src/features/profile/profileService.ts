import {
  MAX_FAVORITE_GENRES,
  readerGenres,
  type PublicReaderProfile,
  type ReaderBookSummary,
  type ReaderProfile,
} from './types'

const mockProfiles = new Map<string, ReaderProfile>()

function cloneProfile(profile: ReaderProfile): ReaderProfile {
  return { ...profile, favoriteGenres: [...profile.favoriteGenres] }
}

function defaultProfile(): ReaderProfile {
  return {
    displayName: 'Nouveau lecteur',
    avatarUrl: null,
    bio: '',
    favoriteGenres: [],
    visibility: 'hidden',
    contactPreference: 'none',
  }
}

function validateProfile(profile: ReaderProfile): ReaderProfile {
  const displayName = profile.displayName.trim()
  const bio = profile.bio.trim()

  if (!displayName) {
    throw new Error('Le nom affiché est obligatoire.')
  }
  if (displayName.length > 40) {
    throw new Error('Le nom affiché ne peut pas dépasser 40 caractères.')
  }
  if (bio.length > 280) {
    throw new Error('La présentation ne peut pas dépasser 280 caractères.')
  }
  const favoriteGenres = [...new Set(profile.favoriteGenres)]
  if (!favoriteGenres.every((genre) => readerGenres.includes(genre))) {
    throw new Error('Un des genres sélectionnés n’est pas reconnu.')
  }
  if (favoriteGenres.length > MAX_FAVORITE_GENRES) {
    throw new Error(`Tu peux sélectionner ${MAX_FAVORITE_GENRES} genres au maximum.`)
  }
  if (profile.visibility !== 'visible' && profile.visibility !== 'hidden') {
    throw new Error('Le choix de visibilité du profil n’est pas reconnu.')
  }
  if (
    profile.contactPreference !== 'compatible-readers' &&
    profile.contactPreference !== 'none'
  ) {
    throw new Error('Le choix de contact n’est pas reconnu.')
  }

  return {
    ...profile,
    displayName,
    bio,
    favoriteGenres,
  }
}

// Lit le profil de démonstration associé à l'adresse du membre.
export async function getReaderProfile(email: string): Promise<ReaderProfile> {
  const profile = mockProfiles.get(email) ?? defaultProfile()
  mockProfiles.set(email, profile)
  return cloneProfile(profile)
}

// Valide et mémorise le profil dans le service de démonstration en mémoire.
export async function saveReaderProfile(
  email: string,
  profile: ReaderProfile,
): Promise<ReaderProfile> {
  const validatedProfile = validateProfile(profile)
  mockProfiles.set(email, validatedProfile)
  return cloneProfile(validatedProfile)
}

// Construit une projection publique à partir des seuls champs autorisés par RG-14.
export function toPublicReaderProfile(
  profile: ReaderProfile,
  books: ReaderBookSummary[],
): PublicReaderProfile {
  return {
    displayName: profile.displayName,
    avatarUrl: profile.avatarUrl,
    bio: profile.bio,
    favoriteGenres: [...profile.favoriteGenres],
    books: books.map(({ id, title, coverUrl }) => ({ id, title, coverUrl })),
  }
}
