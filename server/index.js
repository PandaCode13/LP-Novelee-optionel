/*
 * Point de démarrage du faux serveur d'authentification Express.
 * La persistance est uniquement en mémoire et sert au développement local.
 */
import { createAuthApp } from './authApp.js'

const port = Number(process.env.PORT ?? 3001)
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT doit être un numéro de port valide.')
}

createAuthApp().listen(port, '127.0.0.1', () => {
  console.log(`Faux service d’authentification disponible sur http://127.0.0.1:${port}`)
})
