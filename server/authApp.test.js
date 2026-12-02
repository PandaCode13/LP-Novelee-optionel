/*
 * Tests d'intégration HTTP du faux backend d'authentification.
 * Chaque scénario démarre une application isolée afin que ses comptes en mémoire
 * ne soient pas partagés entre les tests.
 */
import assert from 'node:assert/strict'
import { once } from 'node:events'
import test from 'node:test'
import { createAuthApp } from './authApp.js'

// Lance un serveur éphémère, exécute le scénario puis ferme proprement le serveur.
async function withAuthServer(run) {
  const server = createAuthApp().listen(0, '127.0.0.1')
  await once(server, 'listening')
  const address = server.address()
  if (!address || typeof address === 'string') {
    throw new Error('Impossible de déterminer le port du serveur de test.')
  }

  try {
    await run(`http://127.0.0.1:${address.port}`)
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()))
    })
  }
}

function registrationPayload(overrides = {}) {
  return {
    action: 'register',
    firstName: 'Léa',
    lastName: 'Martin',
    email: 'lea@example.com',
    password: 'mot-de-passe-valide',
    consent: true,
    ...overrides,
  }
}

test('enregistre un compte avec prénom et nom sans retourner le hash du mot de passe', async () => {
  await withAuthServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/auth`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(registrationPayload()),
    })
    const payload = await response.json()

    assert.equal(response.status, 201)
    assert.deepEqual(payload.user, {
      email: 'lea@example.com',
      firstName: 'Léa',
      lastName: 'Martin',
      role: 'user',
      createdAt: payload.user.createdAt,
    })
    assert.equal('passwordHash' in payload.user, false)
    assert.equal('salt' in payload.user, false)
  })
})

test('refuse une inscription sans nom ou sans consentement', async () => {
  await withAuthServer(async (baseUrl) => {
    const missingName = await fetch(`${baseUrl}/api/auth`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(registrationPayload({ firstName: '' })),
    })
    const missingConsent = await fetch(`${baseUrl}/api/auth`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(registrationPayload({ consent: false })),
    })

    assert.equal(missingName.status, 400)
    assert.equal(missingConsent.status, 400)
  })
})

test('refuse une adresse déjà inscrite après normalisation', async () => {
  await withAuthServer(async (baseUrl) => {
    const firstRegistration = await fetch(`${baseUrl}/api/auth`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(registrationPayload()),
    })
    const duplicateRegistration = await fetch(`${baseUrl}/api/auth`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(registrationPayload({ email: ' LEA@EXAMPLE.COM ' })),
    })

    assert.equal(firstRegistration.status, 201)
    assert.equal(duplicateRegistration.status, 409)
  })
})

test('permet la connexion après inscription et refuse un mauvais mot de passe', async () => {
  await withAuthServer(async (baseUrl) => {
    await fetch(`${baseUrl}/api/auth`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(registrationPayload()),
    })
    const validLogin = await fetch(`${baseUrl}/api/auth`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'login',
        email: 'LEA@example.com',
        password: 'mot-de-passe-valide',
      }),
    })
    const invalidLogin = await fetch(`${baseUrl}/api/auth`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'login',
        email: 'lea@example.com',
        password: 'mauvais-mot-de-passe',
      }),
    })

    assert.equal(validLogin.status, 200)
    assert.equal(invalidLogin.status, 401)
  })
})
