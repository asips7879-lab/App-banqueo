// Pulseras de hierro: premio de Policitemia vera, con las ilustraciones de Jorge. Hemi siente su poder al abrir la app.
'use strict';

const fs = require('fs');
const path = require('path');
const { test, expect } = require('./ayudantes');
const { tapadosPx } = require('./pixeles');

const ID = 'pulserasHierro';
const con = (...mas) => ({ owned: [ID, ...mas], equip: [ID, ...mas] });
const HEMI = '.cuarto svg.mascot';

test('las imágenes existen y pesan poco', () => {
  for (const n of ['pulsera', 'pulsera-fe', 'molecula-hierro'])
    expect(fs.statSync(path.join(__dirname, '..', `img/accesorios/${n}.webp`)).size, n).toBeLessThan(
      20 * 1024,
    );
});

test('una en cada muñeca en todos los ánimos y poses, y con cualquier objeto en la mano', async ({
  app,
  page,
}) => {
  await app.abrir();
  const mal = await page.evaluate((id) => {
    const mal = [];
    const cuenta = (cual, op) => {
      document.querySelector('#view').innerHTML = hemi(op);
      for (const mano of document.querySelectorAll('#view .hemi-mano'))
        if (mano.querySelectorAll('.pulsera-fe').length !== 1) mal.push(cual);
    };
    for (const animo of Object.keys(ANIMOS)) cuenta(animo, { animo, equip: [id] });
    cuenta('indignado', { animo: 'feliz', indignado: true, equip: [id] });
    for (const otro of Object.keys(DIBUJO_ACC))
      if (otro !== id)
        cuenta(otro, { animo: POSE_TIENDA[otro].animo, pose: POSE_TIENDA[otro], equip: [id, otro] });
    return mal;
  }, ID);
  expect(mal).toEqual([]);
});

test('acompañan a la mano, también al cambiar de guante, y «Fe» queda siempre derecha', async ({
  app,
  page,
}) => {
  await app.abrir();
  const r = await page.evaluate((id) => {
    const pose = POSE_TIENDA[id];
    document.querySelector('#view').innerHTML = hemi({ animo: pose.animo, pose, equip: [id] });
    const svg = document.querySelector('#view svg'),
      h = armarHemi(svg),
      u = svg.getBoundingClientRect().width / 240;
    const peor = { lejos: 0, giro: 0, guantes: 0 };
    for (let t = 0; t < 5; t += 0.05) {
      moverHemi(h, t);
      for (const b of h.brazos) {
        const fe = b.mano.querySelector('.pulsera-fe'),
          m = fe.getCTM(),
          r = fe.getBoundingClientRect(),
          brazo = b.trazos[0].getBoundingClientRect();
        // la «Fe» toca el brazo
        const dx = Math.max(brazo.left - r.right, r.left - brazo.right, 0),
          dy = Math.max(brazo.top - r.bottom, r.top - brazo.bottom, 0);
        peor.lejos = Math.max(peor.lejos, Math.hypot(dx, dy) / u);
        peor.giro = Math.max(peor.giro, Math.abs((Math.atan2(m.b, m.a) * 180) / Math.PI));
        const vistos = [...b.mano.children].filter(
          (e) => !e.classList.contains('hemi-pulsera') && e.style.display !== 'none',
        );
        if (vistos.length !== 1 || b.mano.lastElementChild.querySelector('.pulsera-fe') !== fe)
          peor.guantes++;
      }
    }
    return peor;
  }, ID);
  expect(r.lejos).toBe(0);
  expect(r.giro).toBeLessThan(12); // solo lo que se inclina el cuerpo
  expect(r.guantes).toBe(0);
});

test('no tapan ojos, cejas ni burbujas', async ({ app, page }) => {
  await app.abrir();
  for (const animo of ['sonriente', 'enojado', 'triste', 'pensando', 'celebrando']) {
    const [puesto, sin] = await page.evaluate(
      ([id, animo]) => [[id], []].map((equip) => hemi({ animo, equip, mochila: true })),
      [ID, animo],
    );
    // con el puño en la cintura, una bolita pasa por delante del fondo de la mochila, como en la lámina de Jorge
    const tapa = await tapadosPx(page, puesto, sin);
    expect(
      tapa.filter((x) => x !== 'mochila 203,148'),
      animo,
    ).toEqual([]);
  }
});

test('al abrir la app Hemi siente el poder una sola vez y sigue con su movimiento de siempre', async ({
  app,
  page,
}) => {
  await app.abrir({ estado: con() });
  await expect(page.locator(HEMI)).toHaveClass(/anim-hierro/);
  const veces = await page.locator(HEMI).evaluate((svg) => [
    ...new Set(
      svg
        .getAnimations({ subtree: true })
        .filter((a) => /^hierro-/.test(a.animationName))
        .map((a) => a.effect.getTiming().iterations),
    ),
  ]);
  expect(veces).toEqual([1]);
  await page.locator(HEMI).evaluate((svg) =>
    svg
      .getAnimations({ subtree: true })
      .filter((a) => /^hierro-/.test(a.animationName))
      .forEach((a) => a.finish()),
  );
  await expect(page.locator(HEMI)).not.toHaveClass(/anim-hierro/);
  await expect(page.locator(`${HEMI} .suero-frente .pulsera-fe`)).toHaveCount(2);
  await page.evaluate(() => {
    primerInicio -= 6000;
    route();
  });
  await expect(page.locator(HEMI)).not.toHaveClass(/anim-hierro/);
});

test('el gesto sale solo de buen ánimo y con las manos libres; gana al sombrero de chalán', async ({
  app,
  page,
}) => {
  await app.abrir();
  const pose = (animo, ...mas) =>
    page.evaluate(([animo, equip]) => poseInicio(animo, equip, true)?.anim, [animo, [ID, ...mas]]);
  expect(await pose('feliz')).toBe('anim-hierro');
  expect(await pose('sonriente', 'sombreroChalan')).toBe('anim-hierro');
  expect(await pose('triste')).toBeUndefined();
  for (const otro of ['cafeGuardia', 'escudoFerritina', 'linternaPupilas'])
    expect(await pose('feliz', otro), otro).toBeUndefined();
});

test('con reducir movimiento las lleva puestas, quieto y sin onda', async ({ app, page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await app.abrir({ estado: con() });
  await expect(page.locator(`${HEMI} .suero-frente .pulsera-fe`)).toHaveCount(2);
  const r = await page.locator(HEMI).evaluate((svg) => ({
    mueve: svg.getAnimations({ subtree: true }).length,
    onda: getComputedStyle(svg.querySelector('.hierro-onda')).opacity,
  }));
  expect(r).toEqual({ mueve: 0, onda: '0' });
});

for (const [nombre, mas, ida, vuelta] of [
  ['con el porta-suero', ['portaSueroCompanero'], 1, 2], // a la ida el cuerpo tapa el brazo libre
  ['sola', [], 2, 2],
])
  test(`camina de perfil con ellas, y la «Fe» se lee a la ida y a la vuelta: ${nombre}`, async ({
    app,
    page,
  }) => {
    await app.abrir({ estado: con(...mas) });
    // fuera de la vista, Hemi no se mueve
    await page.locator('.cuarto').evaluate((e) => e.scrollIntoView());
    for (const [hasta, cuantas] of [
      [1, ida],
      [0, vuelta],
    ]) {
      const r = await page.evaluate(async (hasta) => {
        detener(document.querySelector('.anda'));
        const anda = document.querySelector('.anda'),
          svg = anda.querySelector('svg'),
          peor = { giro: 0, cuantas: [] };
        anda.style.setProperty('--lugar', 1 - hasta);
        caminar(anda, hasta);
        while (!svg.classList.contains('camina')) await new Promise(requestAnimationFrame);
        for (let i = 0; i < 40; i++) {
          await new Promise(requestAnimationFrame);
          const vistas = [...svg.querySelectorAll('.pulsera-fe')].filter((e) => {
            for (; e !== svg; e = e.parentElement) if (getComputedStyle(e).opacity === '0') return false;
            return true;
          });
          peor.cuantas.push(vistas.length);
          for (const e of vistas) {
            const m = e.getScreenCTM();
            // al derecho (sin espejo) y derecha
            peor.giro = Math.max(
              peor.giro,
              m.a * m.d - m.b * m.c > 0 ? Math.abs((Math.atan2(m.b, m.a) * 180) / Math.PI) : 180,
            );
          }
        }
        detener(anda);
        return { giro: peor.giro, cuantas: [...new Set(peor.cuantas)] };
      }, hasta);
      expect(r.cuantas, `hacia ${hasta}`).toEqual([cuantas]);
      expect(r.giro, `hacia ${hasta}`).toBeLessThan(12);
    }
  });

test('se ganan con Policitemia vera, ya no están en el taller y van junto con lo de la mano', async ({
  app,
  page,
}) => {
  await app.abrir({
    vista: 'tienda',
    estado: { xp: 0, owned: [ID, 'cafeGuardia'], equip: ['cafeGuardia'], abiertos: [ID, 'cafeGuardia'] },
  });
  const tarjeta = page.locator(`[data-item="${ID}"]`);
  await expect(tarjeta).not.toHaveClass(/bloqueado/);
  await expect(tarjeta.locator('svg.mascot')).toHaveClass(/anim-hierro/);
  await page.locator(`[data-eq="${ID}"]`).click();
  expect((await app.estado()).equip).toEqual(['cafeGuardia', ID]);
  await page.getByRole('button', { name: 'Muñecas', exact: true }).click();
  await expect(page.locator('[data-item]')).toHaveCount(1);
});

test('Pasarela del hospital sigue pidiendo 7 espacios', async ({ app, page }) => {
  await app.abrir({ estado: con() });
  expect(await page.evaluate(() => LOG.find((l) => l.id === 'pasarela').progreso())).toEqual([
    0,
    7,
    'espacios',
  ]);
});
