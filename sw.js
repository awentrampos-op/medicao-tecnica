"use strict";
/* Guarda o aplicativo inteiro no aparelho para ele abrir sem sinal.
   VERSAO e ARQUIVOS são escritos por ferramentas/versao.py: rode depois de qualquer mudança. */
const VERSAO = "8c1427673a";
const ARQUIVOS = [
  "./",
  "index.html",
  "estilo.css",
  "manifest.webmanifest",
  "fontes/InstrumentSans.woff2",
  "icones/icone-180.png",
  "icones/icone-192.png",
  "icones/icone-512.png",
  "icones/icone-mascara-512.png",
  "js/arranque.js",
  "js/cartao.js",
  "js/contorno.js",
  "js/cotas.js",
  "js/curva.js",
  "js/desenho.js",
  "js/desvios.js",
  "js/elevacao.js",
  "js/escrita.js",
  "js/exemplo.js",
  "js/ficha.js",
  "js/fontepdf.js",
  "js/fotos.js",
  "js/guarda.js",
  "js/instala.js",
  "js/itens.js",
  "js/lista.js",
  "js/modelo.js",
  "js/obra.js",
  "js/pdf.js",
  "js/pedra.js",
  "js/poligonos.js",
  "js/rede.js",
  "js/relatorio.js",
  "js/sistema.js",
  "js/topo.js",
  "js/toque.js",
  "js/vista3d.js"
];
const CAIXA = "medicao-" + VERSAO;

self.addEventListener("install", e => {
  /* tudo ou nada: versão pela metade não substitui a que funciona */
  e.waitUntil(caches.open(CAIXA).then(c => c.addAll(ARQUIVOS.map(a => new Request(a, { cache: "reload" })))));
});
self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith("medicao-") && k !== CAIXA) await caches.delete(k);
    await self.clients.claim();
  })());
});
/* a versão nova só entra quando a pessoa aceita: nunca no meio de uma medição */
self.addEventListener("message", e => { if (e.data === "trocar") self.skipWaiting(); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CAIXA);
    const r = await c.match(e.request, { ignoreSearch: true }) || (e.request.mode === "navigate" ? await c.match("./") : null);
    return r || fetch(e.request);
  })());
});
