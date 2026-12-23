// Service Worker — Dépensoo PWA
// Stratégie : Cache-first — l'app fonctionne 100% hors ligne après la première visite

const CACHE_NAME = 'depensoo-v20'; // v20 : import, une ligne + peut aller en Revenu ou rembourser une catégorie · v19 : règle commerçant à partir du montant pile (rien en dessous) · v18 : import, les montants positifs s'affichent « ＋ Revenu » · v17 : la nouvelle version s'affiche dès la 1re ouverture · v16 : règles par commerçant avec seuil · v15 : import, classement rapide des non reconnues (par commerçant, tout classer, filtre, ✂ à l'import) · v14 : répartition auto-équilibrée + répartitions apprises à l'import · v13 : import Revolut (en-têtes plus bas, dates en lettres, colonne « Argent entrant/sortant », virements entre poches décochés) · v12 : sauvegarde des gros budgets, verrouillage, dates, import · v11 : correction doublon « Revenu » · v10 : proposition Face ID / Touch ID affichée dès que le navigateur le permet · v9 : Face ID / Touch ID proposé à la création du compte · v8 : suppression sûre, règles d'import, solde, récurrences annuelles, report, vue annuelle, notes, remboursements, comparaison · v7 : libellés non reconnus marqués « Non reconnu » à l'import · v6 : répartition d'une dépense + anti-doublon import durable · v5 : sous-poches · v4 : déverrouillage Face ID / Touch ID · v3 : cycle budgétaire réglable (jour de paie) · v2 : ajout SheetJS inliné — bump pour forcer le rechargement du cache PWA
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon.png'
];

// Installation : mise en cache des fichiers de l'app
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS.map(u => new Request(u, { cache: 'reload' })))) // sans passer par le cache du navigateur, sinon une ancienne version peut rester
  );
  self.skipWaiting();
});

// Activation : suppression des anciens caches
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

// Fetch : cache-first, réseau en fallback
self.addEventListener('fetch', event => {
  // Ignorer les requêtes non-GET et les URLs externes
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== location.origin) return;

  event.respondWith(
    caches.match(event.request).then(cached => {
      if (cached) return cached;
      return fetch(event.request).then(response => {
        // Mettre en cache la nouvelle ressource
        if (!response.ok) return response;
        const clone = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
        return response;
      });
    })
  );
});
