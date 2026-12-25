// Halo de célula madre: ilustración de Jorge puesta en Hemi y las 4 escenas del logro «Célula madre».
'use strict';

const fs = require('fs');
const path = require('path');
const { test, expect, dia, LOGROS } = require('./ayudantes');
const { MOCHILA, OJOS_PUNTOS, tapadosPx } = require('./pixeles');

const RAIZ = path.join(__dirname, '..');
const ESCENAS = [1, 2, 3, 4].map((n) => `img/logros/celula-madre-${n}.webp`);
const CELULAS = ['rojo', 'blanco', 'plaqueta'];
const piezas = (fin = '') =>
  ['aro', ...CELULAS.map((c) => c + fin)].map((n) => `img/accesorios/halo-${n}.webp`);

test('las imágenes del halo existen y pesan poco', () => {
  for (const f of [...piezas(), ...piezas('-triste')])
    expect(fs.statSync(path.join(RAIZ, f)).size, f).toBeLessThan(60 * 1024);
  for (const f of ESCENAS) expect(fs.statSync(path.join(RAIZ, f)).size, f).toBeLessThan(100 * 1024);
});

// ---------- Hemi con el halo ----------
test('las células del halo solo se ponen tristes cuando Hemi está triste', async ({ app, page }) => {
  await app.abrir();
  const r = await page.evaluate(() =>
    Object.keys(ANIMOS).map((animo) => {
      const d = document.createElement('div');
      d.innerHTML = hemi({ animo, equip: ['haloCelulaMadre'] });
      const imgs = d.querySelectorAll('[data-accesorio="haloCelulaMadre"] image');
      return [animo, [...imgs].map((i) => i.getAttribute('href'))];
    }),
  );
  for (const [animo, imgs] of r)
    expect(imgs, animo).toEqual(piezas(['triste', 'muy_triste'].includes(animo) ? '-triste' : ''));
});

test('el halo no tapa ojos, cejas, mochila ni burbujas en ningún ánimo', async ({ app, page }) => {
  await app.abrir();
  const casos = await page.evaluate(() =>
    Object.keys(ANIMOS).map((animo) => [animo, hemi({ animo, equip: ['haloCelulaMadre'] }), hemi({ animo })]),
  );
  for (const [animo, con, sin] of casos) expect(await tapadosPx(page, con, sin), animo).toEqual([]);
});

test('en toda la vuelta las células no tapan nada, no se salen y no se enciman', async ({ app, page }) => {
  await app.abrir({ estado: { owned: ['haloCelulaMadre'], equip: ['haloCelulaMadre'] } });
  const fallas = await page.evaluate(
    (puntos) => {
      const svg = document.querySelector('.cuarto .mascot');
      // Solo gira el halo: el salto y el balanceo mueven a Hemi entero
      svg.getAnimations({ subtree: true }).forEach((a) => {
        if (a.animationName !== 'halo-orbita') a.cancel();
      });
      moverHemi(armarHemi(svg), 0); // de pie: inclinado, las cajas de las células se acercan
      const giro = svg.getAnimations({ subtree: true });
      const aHemi = svg.getScreenCTM().inverse();
      const malas = giro.length === 3 ? [] : [`giran ${giro.length}`];
      for (let t = 0; t < 9000; t += 125) {
        giro.forEach((a) => (a.pause(), (a.currentTime = t)));
        const cs = [...svg.querySelectorAll('.halo-celula')].map((g) => {
          const b = g.getBoundingClientRect();
          const c = new DOMPoint(b.x + b.width / 2, b.y + b.height / 2).matrixTransform(aHemi);
          return { x: c.x, y: c.y, r: (b.width / 2) * aHemi.a };
        });
        cs.forEach((c, i) => {
          if (c.y - c.r < 0) malas.push(`${t}: la ${i} se sale por arriba`);
          for (const [x, y] of puntos)
            if (Math.hypot(c.x - x, c.y - y) < c.r) malas.push(`${t}: la ${i} tapa ${x},${y}`);
          const o = cs[(i + 1) % 3];
          if (Math.hypot(c.x - o.x, c.y - o.y) < (c.r + o.r) * 0.95) malas.push(`${t}: ${i} encima de otra`);
        });
      }
      return malas;
    },
    [...OJOS_PUNTOS, ...MOCHILA],
  );
  expect(fallas).toEqual([]);
});

test('con reducir movimiento las células se quedan quietas y separadas', async ({ app, page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await app.abrir({ estado: { owned: ['haloCelulaMadre'], equip: ['haloCelulaMadre'] } });
  const xs = () =>
    page
      .locator('.cuarto .halo-celula')
      .evaluateAll((l) => l.map((g) => Math.round(g.getBoundingClientRect().x)));
  const antes = await xs();
  expect(new Set(antes).size).toBe(3);
  await page.waitForTimeout(300);
  expect(await xs()).toEqual(antes);
});

test('en la tienda Hemi repite las 4 escenas del halo', async ({ app, page }) => {
  await app.abrir({ vista: 'tienda', estado: { owned: ['haloCelulaMadre'] } });
  const svg = page.locator('[data-item="haloCelulaMadre"] svg');
  await expect(svg).toHaveClass(/anim-halo/);
  for (const i of [0, 1, 2, 3]) await expect(svg.locator(`.hemi-fase-${i}`)).not.toHaveCount(0);
  await svg.scrollIntoViewIfNeeded();
  await expect(svg).toHaveClass(/vivo/); // solo se mueve lo que está a la vista
  // Nunca se ven dos fases a la vez, ni ninguna
  const visibles = await svg.evaluate((s) => {
    const anims = s.getAnimations({ subtree: true });
    anims.forEach((a) => a.pause());
    return [750, 2250, 3750, 5250].map((t) => {
      anims.forEach((a) => (a.currentTime = t));
      return [0, 1, 2, 3].filter((i) =>
        [...s.querySelectorAll(`.hemi-fase-${i}`)].some((g) => getComputedStyle(g).opacity === '1'),
      );
    });
  });
  expect(visibles).toEqual([[0], [1], [2], [3]]);
});

// ---------- El logro ----------
const SIN_CELULA = LOGROS.filter((l) => l !== 'celulaMadre');
const GANADO = { logros: SIN_CELULA, streak: 300, lastDay: dia(-1), owned: [], equip: [] };
const celebra = (page) => page.locator('#celebra');
const continuar = (page) => celebra(page).getByRole('button', { name: 'Continuar' });

test('Célula madre da el halo y se lo pone en lugar del aura, sin perderla', async ({ app }) => {
  await app.abrir({ estado: { ...GANADO, owned: ['aura', 'cafeGuardia'], equip: ['aura', 'cafeGuardia'] } });
  const s = await app.estado();
  expect(s.owned).toEqual(expect.arrayContaining(['aura', 'haloCelulaMadre']));
  expect([...s.equip].sort()).toEqual(['cafeGuardia', 'haloCelulaMadre']);
});

test('quien ya tenía Célula madre conserva lo que lleva y no ve la celebración', async ({ app, page }) => {
  await app.abrir({ estado: { logros: [...LOGROS], owned: ['haloCelulaMadre', 'aura'], equip: ['aura'] } });
  expect((await app.estado()).equip).toEqual(['aura']);
  await expect(celebra(page)).toHaveCount(0);
});

test('al ganarlo pasan las 4 escenas del halo y termina sola en el cierre', async ({ app, page }) => {
  await app.abrir({ estado: GANADO });
  const imgs = celebra(page).locator('.celebra-escenas img');
  expect(await imgs.evaluateAll((l) => l.map((i) => i.getAttribute('src')))).toEqual(ESCENAS);
  await expect(continuar(page)).toBeFocused({ timeout: 9000 });
  await expect(celebra(page).locator('img')).toHaveAttribute('src', ESCENAS[3]);
  await expect(celebra(page).getByRole('heading')).toHaveText('¡Logro: Célula madre!');
  await expect(continuar(page)).toHaveAccessibleDescription('Halo de célula madre Hemi ya lo lleva puesto.');
  await continuar(page).click();
  await expect(celebra(page)).toHaveCount(0);
});

test('los tres logros largos a la vez: tres ventanas, una por una', async ({ app, page }) => {
  const largos = ['bancoSangre', 'ferritina', 'celulaMadre'];
  await app.abrir({
    estado: { ...GANADO, logros: LOGROS.filter((l) => !largos.includes(l)), total: 18000 },
  });
  for (const titulo of ['Banco de sangre', 'Ferritina', 'Célula madre']) {
    await expect(celebra(page)).toHaveCount(1);
    await expect(celebra(page).getByRole('heading', { includeHidden: true })).toContainText(titulo);
    await celebra(page).getByRole('button', { name: 'Saltar' }).click();
    await continuar(page).click();
  }
  await expect(celebra(page)).toHaveCount(0);
  expect((await app.estado()).equip).toEqual(
    expect.arrayContaining(['medallaPlatino', 'caraMewing', 'escudoFerritina', 'haloCelulaMadre']),
  );
});
