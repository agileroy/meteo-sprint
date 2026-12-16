// Point d'entrée : choisit la base (Firebase, ou mémoire partagée entre onglets avec ?demo) et lance l'interface.
import { firebaseConfig } from './firebase-config.js?v=__VERSION__';
import { createMeteoStore, storedList } from './meteo-store.js?v=__VERSION__';
import { startApp, showFatal } from './ui.js?v=__VERSION__';

const demo = new URLSearchParams(location.search).has('demo');

async function createDb() {
  if (demo) {
    const { createDemoDb } = await import('./memory-db.js?v=__VERSION__');
    return createDemoDb();
  }
  const { createFirebaseDb } = await import('./firebase-db.js?v=__VERSION__');
  return createFirebaseDb(firebaseConfig);
}

createDb()
  .then((db) => startApp(createMeteoStore(db, { hosted: storedList(demo ? 'meteo.demo-hosted' : 'meteo.hosted') }), { demo }))
  .catch((error) => {
    console.error(error);
    showFatal('Service indisponible : réessayez depuis votre téléphone, hors VPN.');
  });
