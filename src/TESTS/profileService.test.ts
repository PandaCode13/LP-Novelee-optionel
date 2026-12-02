/*
 * Vérifie les règles du service de démonstration des profils lecteurs :
 * création de valeurs initiales, isolation entre comptes, copies défensives
 * et validation des champs avant enregistrement.
 */
import { describe, expect, it } from 'vitest'
import {
  getReaderProfile,
  saveReaderProfile,
  toPublicReaderProfile,
} from '../features/profile/profileService'
import type { ReaderProfile } from '../features/profile/types'

describe('service de profil lecteur', () => {
  it('crée un profil initial neutre avec des réglages prudents', async () => {
    const profile = await getReaderProfile('lea.martin@example.com')

    expect(profile).toMatchObject({
      displayName: 'Nouveau lecteur',
      bio: '',
      favoriteGenres: [],
      avatarUrl: null,
      visibility: 'hidden',
      contactPreference: 'none',
    })
  })

  it('conserve les modifications en mémoire pour le même compte', async () => {
    const profile = await getReaderProfile('lecteur.feature01@example.com')
    const updatedProfile: ReaderProfile = {
      ...profile,
      displayName: 'Lecteur Novelee',
      bio: 'Je lis surtout de la fantasy.',
      favoriteGenres: ['Fantasy / science-fiction', 'Fantasy / science-fiction'],
    }

    await saveReaderProfile('lecteur.feature01@example.com', updatedProfile)

    await expect(getReaderProfile('lecteur.feature01@example.com')).resolves.toMatchObject({
      displayName: 'Lecteur Novelee',
      bio: 'Je lis surtout de la fantasy.',
      favoriteGenres: ['Fantasy / science-fiction'],
    })
  })

  it('isole les profils de démonstration par adresse e-mail', async () => {
    const firstProfile = await getReaderProfile('premier@example.com')
    await saveReaderProfile('premier@example.com', {
      ...firstProfile,
      displayName: 'Premier lecteur',
    })

    const secondProfile = await getReaderProfile('second@example.com')

    expect(secondProfile.displayName).toBe('Nouveau lecteur')
  })

  it('retourne une copie pour éviter les modifications hors service', async () => {
    const profile = await getReaderProfile('copie@example.com')
    profile.favoriteGenres.push('Romance')

    const reloadedProfile = await getReaderProfile('copie@example.com')

    expect(reloadedProfile.favoriteGenres).toEqual([])
  })

  it('ne transmet au profil public que les champs autorisés par RG-14', async () => {
    const profile = await getReaderProfile('public@example.com')
    const accountProfile = {
      ...profile,
      displayName: 'Public',
      email: 'public@example.com',
      firstName: 'Prénom privé',
      lastName: 'Nom privé',
      location: 'Paris',
    }
    const books = [
      {
        id: 'book-1',
        title: 'Une histoire',
        coverUrl: '/covers/book-1.png',
        privateNotes: 'Note personnelle',
      },
    ]

    const publicProfile = toPublicReaderProfile(accountProfile, books)

    expect(publicProfile).toEqual({
      displayName: 'Public',
      avatarUrl: null,
      bio: '',
      favoriteGenres: [],
      books: [{ id: 'book-1', title: 'Une histoire', coverUrl: '/covers/book-1.png' }],
    })
    expect(publicProfile).not.toHaveProperty('email')
    expect(publicProfile).not.toHaveProperty('firstName')
    expect(publicProfile).not.toHaveProperty('lastName')
    expect(publicProfile).not.toHaveProperty('location')
    expect(publicProfile.books[0]).not.toHaveProperty('privateNotes')
  })

  it('refuse un nom affiché vide et limite la taille du nom et de la présentation', async () => {
    const profile = await getReaderProfile('validation@example.com')

    await expect(
      saveReaderProfile('validation@example.com', {
        ...profile,
        displayName: 'a',
        bio: '',
      }),
    ).resolves.toMatchObject({ displayName: 'a', bio: '' })
    await expect(
      saveReaderProfile('validation@example.com', {
        ...profile,
        displayName: 'a'.repeat(40),
        bio: 'b'.repeat(280),
      }),
    ).resolves.toMatchObject({
      displayName: 'a'.repeat(40),
      bio: 'b'.repeat(280),
    })
    await expect(
      saveReaderProfile('validation@example.com', { ...profile, displayName: '  ' }),
    ).rejects.toThrow('Le nom affiché est obligatoire.')
    await expect(
      saveReaderProfile('validation@example.com', { ...profile, displayName: 'a'.repeat(41) }),
    ).rejects.toThrow('Le nom affiché ne peut pas dépasser 40 caractères.')
    await expect(
      saveReaderProfile('validation@example.com', { ...profile, bio: 'a'.repeat(281) }),
    ).rejects.toThrow('La présentation ne peut pas dépasser 280 caractères.')
  })
})
