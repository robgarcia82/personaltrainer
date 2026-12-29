// Offline: o app abre e registra treino sem internet.
const V = '196';
const CACHE_NAME = 'guia-treino-v' + V;
const CACHE_IMAGENS = 'guia-treino-imagens';// sobrevive a versões: fotos e fonte não mudam
const JS = ['data', 'config', 'log', 'conta', 'sync', 'regras', 'perfil', 'maquinas', 'conquistas', 'boneco', 'corpo', 'movimentos', 'video', 'carga', 'ui', 'home', 'cardio', 'treino', 'bichinho', 'voz', 'execucao', 'camera', 'conversa', 'montador', 'aparelhos', 'evolucao', 'calendario', 'plano', 'movimento', 'coach', 'dia', 'medalhas', 'dieta', 'ajustes', 'entrada', 'onboarding', 'app'];
const CORPO = './modelos/corpo-1.bin';// o corpo do boneco: mudou, troca o número no nome
const LOCAIS = ['./index.html', './manifest.json', './icons/kettlebell-192.png', './css/app.css?v=' + V].concat(JS.map(n => './js/' + n + '.js?v=' + V));
const REACT = 'https://cdnjs.cloudflare.com/ajax/libs/';
const EXTERNOS = [REACT + 'react/18.2.0/umd/react.production.min.js', REACT + 'react-dom/18.2.0/umd/react-dom.production.min.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE_NAME)
    .then(c => c.addAll(LOCAIS.map(u => new Request(u, { cache: 'reload' })).concat(EXTERNOS.map(u => new Request(u, { mode: 'cors' })))))
    .then(() => caches.open(CACHE_IMAGENS)).then(async c => (await c.match(CORPO)) || c.add(CORPO))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('guia-treino') && k !== CACHE_NAME && k !== CACHE_IMAGENS).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Página: rede primeiro, mas sem prender o app no wifi ruim da academia
async function pagina(req) {
  const rede = fetch(req).then(async r => {
    if (r.ok) (await caches.open(CACHE_NAME)).put('./index.html', r.clone());
    return r;
  });
  rede.catch(() => {});
  const guardada = await caches.match('./index.html');
  if (!guardada) return rede;
  return Promise.race([rede.catch(() => guardada), new Promise(ok => setTimeout(() => ok(guardada), 3000))]);
}
async function cachePrimeiro(req, nome) {
  const r = await caches.match(req);
  if (r) return r;
  const nova = await fetch(req);
  // 206 (pedaço de vídeo) não pode ir para o cache; opaca (foto) pode
  if (nova.status === 200 || nova.type === 'opaque') (await caches.open(nome)).put(req, nova.clone()).catch(() => {});
  return nova;
}
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || e.request.headers.has('range')) return;
  const url = new URL(e.request.url);
  if (e.request.mode === 'navigate') return e.respondWith(pagina(e.request));
  if (['/modelos/', '/videos/', '/visao/'].some(p => url.pathname.includes(p))) return e.respondWith(cachePrimeiro(e.request, CACHE_IMAGENS));
  if (url.origin === self.location.origin || url.hostname === 'cdnjs.cloudflare.com') return e.respondWith(cachePrimeiro(e.request, CACHE_NAME));
  if (url.hostname === 'raw.githubusercontent.com') return e.respondWith(cachePrimeiro(e.request, CACHE_IMAGENS));
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') return e.respondWith(cachePrimeiro(e.request, CACHE_IMAGENS));
  // O resto (nuvem) segue direto para a rede
});
