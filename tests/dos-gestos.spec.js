// Al abrir la app, Hemi hace los gestos de los dos últimos accesorios que se puso, uno después del otro.
'use strict';

const { test, expect } = require('./ayudantes');

const HEMI = '.cuarto svg.mascot';
const con = (...ids) => ({ owned: ids, equip: ids });
const anims = (page, animo, equip, racha = 0) =>
  page.evaluate(([a, e, r]) => gestosInicio(a, e, r).map((g) => g.pose.anim), [animo, equip, racha]);

test('elige los dos últimos que se puso, en ese orden, sin repetir gesto', async ({ app, page }) => {
  await app.abrir();
  const de = (...equip) => anims(page, 'feliz', equip);
  expect(await de()).toEqual([]);
  expect(await de('gafasAntiKrebs')).toEqual([]); // no tiene gesto
  expect(await de('sombreroChalan')).toEqual(['anim-chalan']);
  expect(await de('sombreroChalan', 'pulserasHierro')).toEqual(['anim-chalan', 'anim-hierro']);
  expect(await de('pulserasHierro', 'sombreroChalan')).toEqual(['anim-hierro', 'anim-chalan']);
  expect(await de('sombreroChalan', 'fotocheck', 'pulserasHierro')).toEqual(['anim-pecho', 'anim-hierro']);
  // la capa y la medalla de oro comparten gesto: el turno pasa al sombrero
  expect(await de('sombreroChalan', 'capa', 'medallaOro')).toEqual(['anim-chalan', 'anim-presume']);
});

test('la cara de mewing y la melena, que siguen después, cuentan como uno de los dos', async ({
  app,
  page,
}) => {
  await app.abrir();
  for (const reposo of ['caraMewing', 'melenaAlViento'])
    for (const equip of [
      [reposo, 'fotocheck', 'pulserasHierro'],
      ['fotocheck', 'pulserasHierro', reposo],
    ])
      expect(await anims(page, 'feliz', equip), equip.join()).toEqual(['anim-hierro']);
});

test('solo de buen ánimo, y el termómetro solo con la racha llena', async ({ app, page }) => {
  await app.abrir();
  for (const animo of ['triste', 'enojado', 'cansado', 'pensando', 'euforico'])
    expect(await anims(page, animo, ['sombreroChalan', 'capa']), animo).toEqual([]);
  expect(await anims(page, 'sonriente', ['termometroRacha'], 6)).toEqual([]);
  expect(await anims(page, 'sonriente', ['termometroRacha'], 7)).toEqual(['anim-termometro']);
});

test('no finge lo que finge la tienda: la hora, la nota ni la racha', async ({ app, page }) => {
  await app.abrir();
  const r = await page.evaluate(() =>
    Object.keys(POSE_TIENDA)
      .flatMap((id) => gestosInicio('feliz', [id], 7).map((g) => g.pose.ctx))
      .filter((c) => 'hora' in c || 'aprobo' in c || 'racha' in c || 'nota' in c),
  );
  expect(r).toEqual([]);
});

test('se salta el gesto que necesita una mano ocupada', async ({ app, page }) => {
  await app.abrir();
  const de = (...equip) => anims(page, 'feliz', equip);
  // el café, en la derecha: sigue el suyo y el de la izquierda, no el de las dos manos
  expect(await de('sombreroChalan', 'pulserasHierro', 'cafeGuardia')).toEqual(['anim-chalan', 'anim-sorbo']);
  expect(await de('cafeGuardia', 'lentesEsp')).toEqual(['anim-sorbo']);
  // la linterna, en la izquierda
  expect(await de('sombreroChalan', 'linternaPupilas')).toEqual([]);
  expect(await de('n95Batalla', 'capa', 'linternaPupilas')).toEqual(['anim-presume']);
});

test('todos los gestos duran entre 2,4 y 8 segundos', async ({ app, page }) => {
  await app.abrir();
  const mal = await page.evaluate(() =>
    Object.keys(POSE_TIENDA)
      .flatMap((id) => gestosInicio('feliz', [id], 7).map((g) => [id, g.ms]))
      .filter(([, ms]) => !(ms >= 2400 && ms <= 8000)),
  );
  expect(mal).toEqual([]);
});

test('hace uno, después el otro y vuelve a su pose de siempre, sin mezclarlos', async ({ app, page }) => {
  await app.abrir({ estado: con('sombreroChalan', 'pulserasHierro'), reloj: true });
  const hero = page.locator(HEMI);
  await expect(hero).toHaveClass(/anim-chalan/);
  await expect(hero).not.toHaveClass(/anim-hierro/);
  await page.clock.runFor(5100);
  await expect(hero).toHaveClass(/anim-hierro/);
  await expect(hero).not.toHaveClass(/anim-chalan/);
  await page.clock.runFor(5000);
  await expect(hero).not.toHaveClass(/anim-/);
  await expect(page.locator(`${HEMI} .suero-frente .pulsera-fe`)).toHaveCount(2);
  // al volver a Inicio no los repite
  await page.evaluate(() => route());
  await expect(hero).not.toHaveClass(/anim-/);
});

test('si el Inicio se vuelve a dibujar a medio gesto, sigue donde iba', async ({ app, page }) => {
  await app.abrir({ estado: con('sombreroChalan', 'pulserasHierro') });
  const r = await page.evaluate(() => {
    primerInicio = performance.now() - 7000;
    route();
    const a = document
      .querySelector('.cuarto .pulsera-brillo')
      .getAnimations()
      .find((a) => a.animationName === 'hierro-brillo');
    return a.currentTime;
  });
  expect(r).toBeGreaterThanOrEqual(2000);
  expect(r).toBeLessThan(3000);
});

test('entre un gesto y otro los brazos no saltan', async ({ app, page }) => {
  await app.abrir({ estado: con('gorraTurnoManana', 'pulserasHierro') });
  const r = await page.evaluate(() => {
    const [uno, dos] = gestosInicio('feliz', S.equip, 0).map((g) => {
      const d = document.createElement('div');
      d.innerHTML = hemiAhora({ pose: g.pose, cls: 'vivo' });
      document.body.append(d);
      return [d.firstChild, g.ms / 1000];
    });
    const palma = (h) => h.brazos.map((b) => b.curva(0));
    const antes = armarHemi(uno[0]);
    const fin = antes.brazos.map((b) => b.curva(uno[1]));
    const h = enlazar(armarHemi(dos[0]), antes, uno[1]);
    return Math.max(...palma(h).flatMap((v, i) => v.map((x, j) => Math.abs(x - fin[i][j]))));
  });
  expect(r).toBeLessThan(0.001);
});

test('con reducir movimiento no hace gestos', async ({ app, page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await app.abrir({ estado: con('sombreroChalan', 'pulserasHierro') });
  await expect(page.locator(HEMI)).toHaveCount(1);
  await expect(page.locator(HEMI)).not.toHaveClass(/anim-/);
});

test('ningún gesto se sale del cuarto', async ({ app, page }) => {
  await app.abrir();
  const mal = [];
  for (const width of [320, 390, 641, 920, 921, 1280]) {
    await page.setViewportSize({ width, height: 760 });
    const r = await page.evaluate(() => {
      const cuarto = document.querySelector('.cuarto'),
        fuera = [];
      for (const id of Object.keys(POSE_TIENDA)) {
        const g = gestosInicio('feliz', [id], 7)[0];
        // con patines entra y sale del cuarto: tests/patines.spec.js
        if (!g || g.pose.ctx.patina) continue;
        cuarto.querySelector('svg.mascot').outerHTML = hemiAhora({
          cls: 'vivo mira fluido',
          paseante: true,
          equip: [id],
          pose: g.pose,
          animo: g.pose.animo,
        });
        const svg = cuarto.querySelector('svg.mascot'),
          h = armarHemi(svg),
          c = cuarto.getBoundingClientRect();
        for (let i = 0; i < 12; i++) {
          moverHemi(h, (h.part.dur * i) / 12);
          const rs = [...svg.querySelectorAll('.hemi-mano > :not(.hemi-pulsera), .hemi-pie')]
            .map((e) => e.getBoundingClientRect())
            .filter((r) => r.width);
          const izq = Math.min(...rs.map((r) => r.left)) - c.left,
            der = c.right - Math.max(...rs.map((r) => r.right)),
            arriba = Math.min(...rs.map((r) => r.top)) - c.top;
          if (Math.min(izq, der, arriba) < 0) {
            fuera.push(`${innerWidth} ${id} ${[izq, der, arriba].map(Math.round)}`);
            break;
          }
        }
      }
      return fuera;
    });
    mal.push(...r);
  }
  expect(mal).toEqual([]);
});

test('camina recién cuando termina los dos gestos', async ({ app, page }) => {
  await app.abrir({ estado: con('sombreroChalan', 'pulserasHierro'), reloj: true });
  const hero = page.locator(HEMI);
  await page.clock.runFor(9500);
  await expect(hero).toHaveClass(/anim-hierro/);
  await expect(hero).not.toHaveClass(/\bgira\b/);
  await page.clock.runFor(1000 + 9000);
  await expect(hero).toHaveClass(/\bgira\b/);
});
