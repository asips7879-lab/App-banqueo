// Estela de oxígeno: ilustración de Jorge; Hemi suelta burbujas con carita que se quedan donde pasó, se asustan y revientan.
'use strict';

const fs = require('fs');
const path = require('path');
const { test, expect } = require('./ayudantes');

const ID = 'estelaOxigeno';
const con = (...ids) => ({ owned: ids, equip: ids });
// Sopla de `desde` a `hasta` segundos, a 30 cuadros por segundo, y dice qué burbujas se ven en cada uno
const VER = `window.verBurbujas = (svg) =>
  [...svg.querySelectorAll('.oxigeno-burbuja')].map((g) => {
    const [x, y, d] = g.firstElementChild.getAttribute('transform').match(/-?[\\d.]+/g).map(Number);
    const cara = [...g.firstElementChild.children].find((e) => +e.getAttribute('opacity') > 0);
    return { n: g.dataset.n, x, y, d, cara: cara?.getAttribute('href').match(/oxigeno-(\\w+)/)[1] };
  });
window.soplar = (h, desde, hasta, viaje = () => 0) => {
  const r = [];
  for (let s = desde; s < hasta; s += 1 / 30) {
    soplarOxigeno(h, s, viaje(s));
    r.push(verBurbujas(h.svg));
  }
  return r;
};`;
const suelto = (page, equip = [ID]) =>
  page.evaluate(
    ([ver, equip]) => {
      (0, eval)(ver);
      document.body.innerHTML = `<div style="width:240px">${hemi({ animo: 'sonriente', equip })}</div>`;
      window.h = armarHemi(document.querySelector('svg.mascot'));
    },
    [VER, equip],
  );

test('las imágenes de las burbujas existen y pesan poco', () => {
  for (const n of ['feliz', 'traviesa', 'asustada', 'pop'])
    expect(fs.statSync(path.join(__dirname, '..', `img/accesorios/oxigeno-${n}.webp`)).size, n).toBeLessThan(
      20 * 1024,
    );
});

test('quietas rodean a Hemi por detrás, y las celestes de su salud siguen ahí', async ({ app, page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await app.abrir({ estado: con(ID) });
  await page.waitForTimeout(400);
  const r = await page.evaluate(() => {
    const svg = document.querySelector('.cuarto svg.mascot'),
      g = svg.querySelector('[data-accesorio="estelaOxigeno"]');
    return {
      caras: [...g.querySelectorAll('image')].map((e) => e.getAttribute('href').match(/oxigeno-(\w+)/)[1]),
      detras: !!(
        g.compareDocumentPosition(svg.querySelector('.hemi-inclina')) & Node.DOCUMENT_POSITION_FOLLOWING
      ),
      celestes: svg.querySelectorAll('.hemi-mochila .hemi-sube').length,
    };
  });
  expect(r.caras.sort()).toEqual(['asustada', 'feliz', 'feliz', 'feliz', 'traviesa', 'traviesa']);
  expect(r.detras).toBe(true);
  expect(r.celestes).toBeGreaterThan(0);
});

test('parado: salen a los dos lados, se asustan, revientan y se van, sin encimarse ni salirse', async ({
  app,
  page,
}) => {
  await app.abrir();
  await suelto(page);
  const cuadros = await page.evaluate(() => soplar(h, 100, 130));
  const vidas = {};
  for (const c of cuadros) {
    expect(c.length).toBeGreaterThan(0); // nunca se queda sin burbujas
    expect(c.length).toBeLessThan(7);
    for (const b of c) {
      const caras = (vidas[b.n] ||= []);
      if (caras.at(-1) !== b.cara) caras.push(b.cara);
      if (b.cara !== 'pop') {
        expect(b.x - b.d / 2, `burbuja ${b.n}`).toBeGreaterThan(-2);
        expect(b.x + b.d / 2, `burbuja ${b.n}`).toBeLessThan(242);
      }
      for (const o of c)
        if (o.n !== b.n && o.cara !== 'pop' && b.cara !== 'pop')
          expect(Math.hypot(o.x - b.x, o.y - b.y), `${b.n} y ${o.n}`).toBeGreaterThan((o.d + b.d) / 2);
    }
  }
  const enteras = Object.values(vidas).slice(4, 12);
  for (const v of enteras) expect(v.slice(1)).toEqual(['asustada', 'pop']);
  expect(new Set(enteras.map((v) => v[0]))).toEqual(new Set(['feliz', 'traviesa']));
  const primeras = cuadros.flat().filter((b) => b.cara !== 'pop');
  for (const lado of [(b) => b.x < 60, (b) => b.x > 180])
    expect(new Set(primeras.filter(lado).map((b) => b.cara)).size).toBe(3); // las tres caras a cada lado
});

test('al pasear, cada burbuja se queda en el lugar del cuarto donde salió', async ({ app, page }) => {
  await app.abrir({ estado: con(ID) });
  const r = await page.evaluate((ver) => {
    (0, eval)(ver);
    primerInicio = -1e6;
    route();
    const anda = document.querySelector('.cuarto .anda');
    clearTimeout(relojPaseo);
    const deLado = (hasta, s) => {
      caminar(anda, hasta);
      const { anim, largo } = anda.tramo,
        { delay, duration } = anim.effect.getTiming(),
        cuadros = [];
      anim.pause();
      const h = armarHemi(anda.querySelector('svg.mascot'));
      for (let ms = 0; ms < duration; ms += 1000 / 30) {
        anim.currentTime = delay + ms;
        soplarOxigeno(h, s + ms / 1000, 0);
        const va = anim.effect.getComputedTiming().progress * largo * (hasta ? 1 : -1);
        cuadros.push({ va, burbujas: verBurbujas(h.svg) });
      }
      anda.style.setProperty('--lugar', hasta);
      return cuadros;
    };
    return [deLado(1, 50), deLado(0, 90)];
  }, VER);
  r.forEach((cuadros, vuelta) => {
    const nace = {};
    let mas = 0;
    for (const { va, burbujas } of cuadros) {
      const nuevas = burbujas.filter((b) => (nace[b.n] ||= { x: b.x + va, va }).va > (vuelta ? -1e9 : 20));
      mas = Math.max(mas, burbujas.length);
      // se mecen 3 unidades a cada lado y tiemblan al asustarse; Hemi avanza más de 200
      for (const b of nuevas) expect(Math.abs(b.x + va - nace[b.n].x)).toBeLessThan(8);
    }
    expect(Math.abs(cuadros.at(-1).va)).toBeGreaterThan(200);
    expect(mas).toBeGreaterThan(2);
    // salen por detrás: a la izquierda si va a la derecha, y al revés
    const medio = cuadros[Math.floor(cuadros.length / 2)].burbujas.filter((b) => b.cara !== 'pop');
    for (const b of medio) expect(vuelta ? b.x > 118 : b.x < 118, `x ${b.x}`).toBe(true);
  });
});

test('cruzando con los patines, las burbujas salen donde va Hemi', async ({ app, page }) => {
  await app.abrir();
  await suelto(page, ['patinesEmergencia', ID]);
  const lejos = await page.evaluate(() => {
    soplar(h, 10, 11, () => 300);
    const antes = new Set(verBurbujas(h.svg).map((b) => b.n));
    return soplar(h, 11, 12, (s) => 300 - 250 * (s - 11))
      .flat()
      .filter((b) => !antes.has(b.n))
      .map((b) => b.x);
  });
  expect(lejos.length).toBeGreaterThan(0);
  expect(Math.min(...lejos)).toBeGreaterThan(118);
});

test('si se detiene el reloj, al volver siguen las mismas burbujas', async ({ app, page }) => {
  await app.abrir();
  await suelto(page);
  const [antes, despues] = await page.evaluate(() => {
    const antes = soplar(h, 10, 14).at(-1);
    return [antes, soplar(h, 60, 60.02).at(-1)]; // estuvo oculto 46 s
  });
  expect(despues.map((b) => b.n)).toEqual(antes.map((b) => b.n));
});

test('el Hemi del gesto siguiente hereda las burbujas', async ({ app, page }) => {
  await app.abrir();
  await suelto(page);
  const [antes, despues] = await page.evaluate(() => {
    const antes = soplar(h, 10, 14).at(-1),
      viejo = h.svg;
    viejo.insertAdjacentHTML('afterend', hemi({ animo: 'feliz', equip: ['estelaOxigeno'] }));
    const nuevo = viejo.nextElementSibling;
    nuevo.sigue = viejo;
    viejo.remove();
    return [antes, soplar(armarHemi(nuevo), 14, 14.02).at(-1)];
  });
  expect(despues.map((b) => b.n)).toEqual(antes.map((b) => b.n));
});

test('en la tienda, el reloj las mueve y revientan', async ({ app, page }) => {
  await app.abrir({ estado: { xp: 900000 }, vista: 'tienda' });
  const tarjeta = page.locator(`[data-item="${ID}"]`);
  await tarjeta.scrollIntoViewIfNeeded();
  await expect(tarjeta.locator('.oxigeno-burbuja').first()).toBeAttached();
  await page.waitForFunction(
    (id) =>
      [...document.querySelectorAll(`[data-item="${id}"] [href*="oxigeno-pop"]`)].some(
        (e) => +e.getAttribute('opacity') > 0,
      ),
    ID,
  );
  expect(await tarjeta.textContent()).toContain('¡pop!');
});

test('camina de perfil: la estela no lo obliga a ir de frente', async ({ app, page }) => {
  await app.abrir({ estado: con(ID) });
  expect(await page.locator('.cuarto .suero-perfil').count()).toBe(1);
});
