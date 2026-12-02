export const readerGenres = [
  'Contemporain',
  'Développement personnel',
  'Thriller / policier',
  'Fantasy / science-fiction',
  'Romance',
  'Classiques',
  'Manga / BD',
] as const

export type ReaderGenre = (typeof readerGenres)[number]

export const MAX_FAVORITE_GENRES = 10

export type ProfileVisibility = 'visible' | 'hidden'

export type ContactPreference = 'compatible-readers' | 'none'

export type ReaderProfile = {
  displayName: string
  avatarUrl: string | null
  bio: string
  favoriteGenres: ReaderGenre[]
  visibility: ProfileVisibility
  contactPreference: ContactPreference
}

export type ReaderBookSummary = {
  id: string
  title: string
  coverUrl: string | null
}

export type PublicReaderProfile = Pick<
  ReaderProfile,
  'displayName' | 'avatarUrl' | 'bio' | 'favoriteGenres'
> & {
  books: ReaderBookSummary[]
}
