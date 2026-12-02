/*
 * Prépare l'environnement DOM partagé par les tests de composants.
 * Le nettoyage après chaque test évite que le DOM, les mocks ou les données
 * du navigateur influencent les tests suivants.
 */
import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  localStorage.clear()
  sessionStorage.clear()
})
