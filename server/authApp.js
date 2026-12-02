/*
 * Faux service Express pour tester l'inscription et la connexion de Novelee.
 * Les comptes restent en mémoire, les mots de passe sont hachés et aucune
 * session de production ni base de données n'est créée par ce serveur.
 */
import express from 'express'
import {
  randomBytes,
  scrypt as scryptCallback,
  timingSafeEqual,
} from 'node:crypto'
import { promisify } from 'node:util'

const deriveKey = promisify(scryptCallback)
const passwordKeyLength = 64

function isRecord(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function publicUser(account) {
  return {
    email: account.email,
    firstName: account.firstName,
    lastName: account.lastName,
    role: account.role,
    createdAt: account.createdAt,
  }
}

async function hashPassword(password, salt) {
  return deriveKey(password, salt, passwordKeyLength)
}

// Construit une application Express isolée pour faciliter les tests d'API.
export function createAuthApp() {
  const accounts = new Map()
  const app = express()

  app.use(express.json({ limit: '10kb' }))

  app.post('/api/auth', async (request, response) => {
    const body = request.body
    if (!isRecord(body)) {
      return response.status(400).json({ error: 'Le corps JSON est invalide.' })
    }

    if (body.action === 'register') {
      const firstName = typeof body.firstName === 'string' ? body.firstName.trim() : ''
      const lastName = typeof body.lastName === 'string' ? body.lastName.trim() : ''
      const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
      const password = typeof body.password === 'string' ? body.password : ''

      if (!firstName || !lastName) {
        return response.status(400).json({ error: 'Le prénom et le nom sont obligatoires.' })
      }
      if (firstName.length > 80 || lastName.length > 80) {
        return response.status(400).json({ error: 'Le prénom et le nom sont limités à 80 caractères.' })
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return response.status(400).json({ error: 'Une adresse e-mail valide est requise.' })
      }
      if (password.length < 8 || password.length > 128) {
        return response.status(400).json({ error: 'Le mot de passe doit contenir entre 8 et 128 caractères.' })
      }
      if (body.consent !== true) {
        return response.status(400).json({ error: 'Le consentement est obligatoire pour créer un compte.' })
      }
      if (accounts.has(email)) {
        return response.status(409).json({ error: 'Un compte existe déjà avec cette adresse e-mail.' })
      }

      const salt = randomBytes(16)
      const passwordHash = await hashPassword(password, salt)
      const account = {
        email,
        firstName,
        lastName,
        role: 'user',
        createdAt: new Date().toISOString(),
        consentAt: new Date().toISOString(),
        salt,
        passwordHash,
      }
      accounts.set(email, account)

      return response.status(201).json({ user: publicUser(account) })
    }

    if (body.action === 'login') {
      const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
      const password = typeof body.password === 'string' ? body.password : ''
      const account = accounts.get(email)
      if (!account || !password) {
        return response.status(401).json({ error: 'E-mail ou mot de passe invalide.' })
      }

      const candidateHash = await hashPassword(password, account.salt)
      if (!timingSafeEqual(candidateHash, account.passwordHash)) {
        return response.status(401).json({ error: 'E-mail ou mot de passe invalide.' })
      }

      return response.status(200).json({ user: publicUser(account) })
    }

    if (body.action === 'reset') {
      return response.status(501).json({ error: 'La réinitialisation par e-mail n’est pas disponible dans ce faux backend.' })
    }

    return response.status(400).json({ error: 'Action d’authentification inconnue.' })
  })

  app.use((error, _request, response, _next) => {
    console.error('Erreur du faux service d’authentification :', error)
    if (response.headersSent) return
    response.status(500).json({ error: 'Erreur interne du faux service d’authentification.' })
  })

  return app
}
