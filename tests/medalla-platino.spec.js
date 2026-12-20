// Medalla de platino, Cara de mewing y video del logro «Banco de sangre» (dibujos recortados de Jorge).
'use strict';

const fs = require('fs');
const path = require('path');
const { test, expect } = require('./ayudantes');

const RAIZ = path.join(__dirname, '..');
const CARAS = ['normal', 'guino', 'cansado', 'agotado'];
const SALUDES = ['normal', 'hierro', 'palido', 'blanco'];
const IMAGENES = [
  'img/logros/medalla-platino.webp',
  'img/logros/banco-sangre.webp',
  ...CARAS.flatMap((c) => SALUDES.map((s) => `img/caras/mewing-${c}-${s}.webp`)),
];
const VIDEO = 'video/banco-sangre.mp4';

test('los archivos de la medalla, las caras y el video existen y pesan poco', () => {
  for (const f of IMAGENES) expect(fs.statSync(path.join(RAIZ, f)).size, f).toBeLessThan(60 * 1024);
  expect(fs.statSync(path.join(RAIZ, VIDEO)).size).toBeLessThanOrEqual(1258291);
});

test('el servidor manda el video como video/mp4', async ({ page }) => {
  test.skip(test.info().project.name !== 'http', 'solo por http');
  const r = await page.request.get(VIDEO);
  expect(r.headers()['content-type']).toBe('video/mp4');
});
