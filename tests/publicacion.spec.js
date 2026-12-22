// Publicación en Cloudflare (wrangler.jsonc): sube toda la app y nada más. No usa el navegador.
'use strict';

const fs = require('fs');
const { test, expect } = require('@playwright/test');

test('se publica todo lo que la app carga, y solo eso', () => {
  const conf = JSON.parse(fs.readFileSync('wrangler.jsonc', 'utf8'));
  expect(conf.assets.directory).toBe('./dist');
  const publicado = conf.build.command.match(/cp -r (.+) dist$/)[1].split(' ');

  const html = fs.readFileSync('index.html', 'utf8');
  const codigo = ['js', 'css']
    .flatMap((d) => fs.readdirSync(d, { recursive: true }).map((f) => `${d}/${f}`))
    .filter((f) => /\.(js|css)$/.test(f))
    .map((f) => fs.readFileSync(f, 'utf8').replace(/\/\/.*|\/\*[\s\S]*?\*\//g, ''))
    .join('\n');
  const carga = [
    'index.html',
    ...[...html.matchAll(/(?:src|href)="(?!https?:|#|data:)([^"]+)"/g)].map((m) => m[1].split('/')[0]),
    ...[...codigo.matchAll(/["'`(/](\w+)\/[^"'`)\s]*\.(?:webp|png|jpg|svg|mp4|mp3|woff2)/g)].map((m) => m[1]),
  ].filter((r) => fs.existsSync(r));
  expect([...publicado].sort()).toEqual([...new Set(carga)].sort());
});
