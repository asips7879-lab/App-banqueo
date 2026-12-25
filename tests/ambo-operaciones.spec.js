// Ambo de sala de operaciones: ilustración de Jorge; al empezar un examen Hemi se pone los guantes de látex.
'use strict';

const fs = require('fs');
const path = require('path');
const { test, expect } = require('./ayudantes');

const ID = 'amboSalaOperaciones';
const PUESTO = { owned: [ID], equip: [ID] };
// Qué guante se ve en cada mano del Hemi de `donde`: blanco, látex (dibujado de celeste), abierta, estira o plac
const manos = (page, donde) =>
  page.locator(`${donde} .hemi-mano`).evaluateAll((ms) =>
    ms.map((m) => {
      const g = [...m.children].filter((e) => getComputedStyle(e).display !== 'none' && !e.dataset.accesorio);
      const html = g.map((e) => e.outerHTML).join('');
      if (/plac\.webp/.test(html)) return 'plac';
      if (/guante-estira\.webp/.test(html)) return 'estira';
      if (/guante\.webp/.test(html)) return 'abierta';
      return /#6CCBFB/i.test(html) ? 'latex' : 'blanco';
    }),
  );
// Los guantes de cada momento de la escena (segundos), sin esperar al reloj
const escena = (page, op, ts) =>
  page.evaluate(
    ([op, ts]) => {
      document.body.innerHTML = `<div class="x">${hemi(op)}</div>`; // sin «vivo»: aquí la mueve la prueba
      const svg = document.querySelector('.x svg'),
        h = armarHemi(svg);
      return ts.map((t) => {
        moverHemi(h, t);
        return [...svg.querySelectorAll('.hemi-mano')].map((m) => {
          const g = [...m.children].find((e) => getComputedStyle(e).display !== 'none');
          const y = Math.round(m.getBoundingClientRect().top);
          return { es: g.innerHTML.match(/(plac|guante-estira|guante)\.webp/)?.[1] || 'dibujado', y };
        });
      });
    },
    [op, ts],
  );
const empezar = (page, mode = 'practica') =>
  page.evaluate((mode) => startQuiz(PREGUNTAS.slice(0, 2), mode), mode);

test('las imágenes del ambo existen y pesan poco', () => {
  for (const n of ['ambo', 'ambo-manga', 'guante', 'guante-estira', 'plac'])
    expect(fs.statSync(path.join(__dirname, '..', `img/accesorios/${n}.webp`)).size, n).toBeLessThan(
      40 * 1024,
    );
});

test('fuera del examen, guantes blancos; durante el examen y su explicación, de látex', async ({
  app,
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' }); // el dibujo quieto
  await app.abrir({ estado: PUESTO });
  expect(await manos(page, '.cuarto')).toEqual(['blanco', 'blanco']);
  await empezar(page);
  expect(await manos(page, '.mini-hemi')).toEqual(['latex', 'latex']);
  await page.locator('.opt').first().click();
  await page.locator('#ok').click();
  await expect(page.locator('.fb-hemi svg')).toBeVisible();
  expect(new Set(await manos(page, '.fb-hemi'))).not.toContain('blanco');
  await page.evaluate(() => {
    cerrarExamen();
    renderResults();
  });
  expect(await manos(page, '.res-hemi')).toEqual(['blanco', 'blanco']);
});

test('sin el ambo, los guantes del examen siguen blancos', async ({ app, page }) => {
  await app.abrir();
  await empezar(page);
  expect(await manos(page, '.mini-hemi')).toEqual(['blanco', 'blanco']);
  await expect(page.locator('.mini-hemi svg')).toHaveAttribute('data-mueve', 'pensando');
});

test('en la primera pregunta se los pone una vez y luego piensa; en las demás ya los lleva', async ({
  app,
  page,
}) => {
  await app.abrir({ estado: PUESTO });
  for (const modo of ['practica', 'simulacro', 'repaso']) {
    await empezar(page, modo);
    const svg = page.locator('.mini-hemi svg');
    await expect(svg, modo).toHaveAttribute('data-mueve', 'guantes');
    if (modo === 'practica') {
      await expect.poll(() => manos(page, '.mini-hemi'), { intervals: [30] }).toContain('plac');
      await expect(svg).toHaveAttribute('data-mueve', 'pensando', { timeout: 8000 });
      expect(await manos(page, '.mini-hemi')).toEqual(['latex', 'latex']);
      // al volver a esta pregunta no se los pone de nuevo
      await page.evaluate(() => renderQuiz());
      await expect(svg).toHaveAttribute('data-mueve', 'pensando');
    }
    await page.evaluate(() => {
      Q.i = 1;
      Q.desde = Date.now();
      renderQuiz();
    });
    await expect(svg, `${modo}, la segunda`).toHaveAttribute('data-mueve', 'pensando');
    await page.evaluate(() => {
      clearInterval(Q.tick);
      Q = null;
    });
  }
});

test('primero un guante y después el otro, cada uno con su «plac», y acaba con las manos arriba', async ({
  app,
  page,
}) => {
  await app.abrir();
  const pose = await page.evaluate((id) => POSE_TIENDA[id], ID);
  const [antes, uno, plac1, dos, plac2, listo] = await escena(
    page,
    { equip: [ID], animo: pose.animo, pose },
    [0.1, 0.9, 1.35, 1.9, 2.35, 3],
  );
  const es = (m) => m.map((x) => x.es);
  expect(es(antes)).toEqual(['dibujado', 'dibujado']);
  expect(es(uno)).toEqual(['guante-estira', 'dibujado']);
  expect(es(plac1)).toEqual(['plac', 'dibujado']);
  expect(es(dos)).toEqual(['guante', 'guante-estira']);
  expect(es(plac2)).toEqual(['guante', 'plac']);
  expect(es(listo)).toEqual(['guante', 'guante']);
  expect(listo[0].y).toBeLessThan(antes[0].y - 20); // las manos subieron
});

test('con algo en la mano no lo suelta para ponerse el guante', async ({ app, page }) => {
  await app.abrir();
  const [t] = await escena(
    page,
    {
      equip: [ID, 'termometroRacha'],
      animo: 'pensando',
      pose: { ctx: { examen: true, recoge: true, pregunta: 0 } },
    },
    [1.9],
  );
  // el termómetro va en la izquierda: solo se pone el otro guante
  expect(t.map((m) => m.es)).toEqual(['dibujado', 'guante-estira']);
  // y los dedos que agarran el termómetro o el porta-suero tampoco quedan blancos
  for (const id of ['termometroRacha', 'portaSueroCompanero'])
    expect(
      await page.evaluate(
        (equip) => hemi({ equip, animo: 'pensando', pose: { ctx: { examen: true } } }),
        [ID, id],
      ),
      id,
    ).not.toContain('stroke="#FFFFFF"');
});

test('en la tienda se repite sin parar; con movimiento reducido queda con los guantes puestos', async ({
  app,
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await app.abrir({ vista: 'tienda', estado: { xp: 120000 } });
  const t = `[data-item="${ID}"]`;
  await expect(page.locator(`${t} svg.anim-guantes`)).toBeVisible();
  expect(await manos(page, t)).toEqual(['abierta', 'abierta']);
  expect(await page.evaluate(() => POSES_FLUIDAS.guantes.dur)).toBeGreaterThan(3);
});

test('el «plac» se ve cuando suelta cada guante, no antes', async ({ app, page }) => {
  await app.abrir({ estado: PUESTO });
  await empezar(page);
  const vistos = await page.evaluate(async () => {
    const vistos = [0, 0];
    for (const t0 = performance.now(); performance.now() - t0 < 3000; ) {
      await new Promise(requestAnimationFrame);
      document.querySelectorAll('.mini-hemi .hemi-mano').forEach((m, i) => {
        const g = m.querySelector('.latex-plac');
        if (g?.parentElement.style.display === '')
          vistos[i] = Math.max(vistos[i], +getComputedStyle(g).opacity);
      });
    }
    return vistos;
  });
  expect(vistos[0]).toBeGreaterThan(0.8);
  expect(vistos[1]).toBeGreaterThan(0.8);
});
