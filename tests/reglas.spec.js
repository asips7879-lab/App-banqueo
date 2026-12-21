// Reglas del juego (fase 4): exámenes con nota, XP y monedas, niveles y etapas, misiones, rachas,
// salud por color, ánimos, consumibles y logros.
'use strict';

const { test, expect, HOY, AHORA, LOGROS, XP_DIF, dia, neutro, bancoGrande } = require('./ayudantes');

// Responde n preguntas del examen en curso; `acertar` puede ser una función del índice.
async function responderN(app, n, acertar = true) {
  for (let i = 0; i < n; i++) {
    await app.responder({ acertar: typeof acertar === 'function' ? acertar(i) : acertar });
    await app.siguiente();
  }
}
const xpDelNivel = (n) => {
  let t = 0;
  for (let l = 1; l < n; l++) t += Math.floor((175 * l ** 1.5) / 50 + 0.5) * 50;
  return t;
};

test.describe('XP y monedas de un examen', () => {
  for (const dif of ['Fácil', 'Media', 'Difícil']) {
    test(`acierto ${dif}: +${XP_DIF[dif]} XP; sin monedas en exámenes de menos de 20`, async ({
      app,
      page,
    }) => {
      await app.abrir({ estado: neutro() });
      await app.empezar({ curso: 'Pediatría', dificultad: dif });
      await app.responder();
      await page.locator('#quit').click();
      const s = await app.estado();
      expect(s.xp).toBe(XP_DIF[dif]);
      expect(s.coins).toBe(0);
      await expect(page.locator('#desglose')).toContainText('se dan en exámenes de 20 preguntas o más');
    });
  }

  test('acierto Muy difícil: +35 XP y su etiqueta propia', async ({ app, page }) => {
    await app.abrir({ estado: neutro(), banco: bancoGrande(3, 'Muy difícil') });
    await app.empezar({ dificultad: 'Muy difícil' });
    await expect(page.locator('.tag.MD')).toHaveText('Muy difícil');
    await app.responder();
    await page.locator('#quit').click();
    expect((await app.estado()).xp).toBe(XP_DIF['Muy difícil']);
  });

  test('cada error resta 5, pero un examen nunca resta XP', async ({ app, page }) => {
    await app.abrir({ estado: neutro({ xp: 100 }) });
    await app.empezar({ curso: 'Pediatría' }); // 4 preguntas
    await app.responder(); // f0x: + XP según dificultad
    await app.siguiente();
    await app.responder({ acertar: false });
    await app.siguiente();
    await page.locator('#quit').click();
    const ganado = (await app.estado()).xp - 100;
    expect([15 - 5, 20 - 5, 30 - 5]).toContain(ganado);
    await app.ir('banquear');
    await app.empezar({ curso: 'Cardiología' });
    await app.responder({ acertar: false });
    await page.locator('#quit').click();
    expect((await app.estado()).xp - 100).toBe(ganado); // el segundo examen da 0, no resta
  });

  test('examen de 20+ preguntas: bonus por nota (14–17: +140 XP y 12 monedas)', async ({ app, page }) => {
    await app.abrir({ banco: bancoGrande(24), estado: neutro() });
    await app.empezar({ cantidad: 'todas' });
    await responderN(app, 24, (i) => i < 20); // 20 bien y 4 mal → nota 16,7
    await expect(page.locator('.nota b')).toHaveText('16.7');
    const s = await app.estado();
    expect(s.xp).toBe(20 * 20 - 5 * 4 + 140);
    expect(s.coins).toBe(12);
    await expect(page.locator('#ganado')).toContainText('+520 XP · +12 monedas');
  });

  test('las preguntas sin responder bajan la nota (no restan XP)', async ({ app, page }) => {
    await app.abrir({ banco: bancoGrande(24), estado: neutro() });
    await app.empezar({ cantidad: 'todas' });
    await responderN(app, 12);
    await page.locator('#quit').click(); // 12 de 24 → nota 10 → +80 XP y 8 monedas
    await expect(page.locator('.nota')).toContainText('10 / 20');
    await expect(page.locator('.nota')).toContainText('12 sin responder');
    expect(await app.estado()).toMatchObject({ xp: 12 * 20 + 80, coins: 8 });
  });

  test('las preguntas difíciles dan más XP y más monedas de bonus', async ({ app, page }) => {
    await app.abrir({ banco: bancoGrande(20, 'Difícil'), estado: neutro() });
    await app.empezar({ cantidad: 'todas' });
    await responderN(app, 20);
    expect(await app.estado()).toMatchObject({ xp: 20 * 30 + 200 * 1.5, coins: Math.round(15 * 1.5) });
  });

  test('Muy difícil: +35 XP por acierto y el bonus por nota es el doble', async ({ app, page }) => {
    await app.abrir({ banco: bancoGrande(20, 'Muy difícil'), estado: neutro() });
    await app.empezar({ cantidad: 'todas' });
    await responderN(app, 20); // nota 20: bonus 200 XP y 15 monedas, ×2
    expect(await app.estado()).toMatchObject({ xp: 20 * 35 + 200 * 2, coins: 15 * 2 });
    await expect(page.locator('#ganado')).toContainText('+1100 XP · +30 monedas');
  });

  test('repetir las mismas preguntas en menos de 5 días no da bonus ni monedas', async ({ app, page }) => {
    const banco = bancoGrande(24);
    const ans = Object.fromEntries(
      banco.slice(0, 13).map((q) => [q.id, { n: 1, ok: 1, last: true, ts: AHORA - 3600e3 }]),
    );
    await app.abrir({ banco, estado: neutro({ ans }) });
    await app.empezar({ cantidad: 'todas' });
    await responderN(app, 24);
    expect(await app.estado()).toMatchObject({ xp: 24 * 20, coins: 0 });
    await expect(page.locator('#desglose')).toContainText('últimos 5 días');
  });

  test('si más de la mitad son nuevas en los últimos 5 días, sí hay bonus', async ({ app }) => {
    const banco = bancoGrande(24);
    const ans = Object.fromEntries(
      banco.slice(0, 12).map((q) => [q.id, { n: 1, ok: 1, last: true, ts: AHORA - 3600e3 }]),
    );
    await app.abrir({ banco, estado: neutro({ ans }) });
    await app.empezar({ cantidad: 'todas' });
    await responderN(app, 24);
    expect(await app.estado()).toMatchObject({ xp: 24 * 20 + 200, coins: 15 });
  });

  test('"Seguro" ya no multiplica monedas: solo marca el error peligroso', async ({ app, page }) => {
    await app.abrir({ estado: neutro() });
    await app.empezar({ curso: 'Pediatría', dificultad: 'Difícil' });
    await app.responder({ seguro: true });
    await expect(page.locator('#fb h3')).toHaveText('¡Correcto!');
    await app.siguiente();
    expect(await app.estado()).toMatchObject({ xp: 30, coins: 0 });
  });
});

test.describe('niveles, etapas y celebración', () => {
  test('al evolucionar, Resultados y el aviso dicen cuántos accesorios se abrieron en la tienda', async ({
    app,
    page,
  }) => {
    await app.abrir({ estado: neutro({ xp: xpDelNivel(20) - 10 }) });
    await app.empezar({ curso: 'Pediatría', dificultad: 'Difícil' });
    await app.responder();
    await app.siguiente();
    await expect(app.toasts()).toContainText(
      '¡Hemi evolucionó a Interno! Se abrieron 6 accesorios en la tienda.',
    );
    await expect(page.locator('#view .evo')).toContainText('Se abrieron 6 accesorios en la tienda.');
  });

  test('si se saltan dos etapas, se cuentan las dos; el aviso dice singular y nada con 0', async ({
    app,
    page,
  }) => {
    await app.abrir();
    const r = await page.evaluate(() => {
      S.xp = xpDelNivel(8) - 10;
      return [gain(0, xpDelNivel(20) - S.xp).abrieron, avisoTienda(0), avisoTienda(1)];
    });
    expect(r).toEqual([11, '', 'Se abrió 1 accesorio en la tienda.']);
  });

  test('subir de nivel: aviso y Hemi celebra en los resultados', async ({ app, page }) => {
    await app.abrir({ estado: neutro({ xp: 190 }) });
    await app.empezar({ curso: 'Pediatría', dificultad: 'Difícil' }); // +30 → 220 XP: nivel 2
    await app.responder();
    await app.siguiente();
    await expect(app.toasts()).toContainText('¡Subiste a nivel 2!');
    await expect(page.locator('#view .evo')).toContainText('¡Subiste a nivel 2!');
    await expect(page.locator('#view svg.mascot').first()).toHaveAttribute('data-animo', 'celebrando');
    await expect(page.locator('#h-lvl')).toHaveText('Nv 2');
  });

  test('evolucionar a Externo en el nivel 8', async ({ app, page }) => {
    await app.abrir({ estado: neutro({ xp: xpDelNivel(8) - 10 }) });
    await app.empezar({ curso: 'Pediatría', dificultad: 'Difícil' });
    await app.responder();
    await app.siguiente();
    await expect(app.toasts()).toContainText('¡Hemi evolucionó a Externo!');
    await expect(page.locator('#view .evo')).toContainText('evolucionó a Externo');
    await expect(page.locator('.evoluciona svg')).toHaveAttribute('data-etapa', '1');
  });

  test('al evolucionar a Especialista: animación con birrete, y el birrete queda para siempre', async ({
    app,
    page,
  }) => {
    await app.abrir({ estado: neutro({ xp: xpDelNivel(36) - 10 }) });
    await app.empezar({ curso: 'Pediatría', dificultad: 'Difícil' });
    await app.responder();
    await app.siguiente();
    const svg = page.locator('.evoluciona svg');
    await expect(svg).toHaveAttribute('data-etapa', '4');
    await expect(svg).toHaveAttribute('data-equip', /birrete/);
    await app.ir('inicio');
    await expect(page.locator('.hero svg')).toHaveAttribute('data-equip', /bataLarga.*birrete/);
    expect((await app.estado()).owned).toEqual(expect.arrayContaining(['bataLarga', 'birrete']));
  });

  for (const [caso, filtro, acertar, animo] of [
    ['nota 0', { curso: 'Pediatría', dificultad: 'Difícil' }, [false], 'obnubilado'],
    ['nota 10', { curso: 'Pediatría', dificultad: 'Fácil' }, [true, false], 'feliz'],
    ['nota 20', { curso: 'Pediatría', dificultad: 'Difícil' }, [true], 'celebrando'],
  ]) {
    test(`Hemi reacciona a la ${caso}: ${animo}`, async ({ app, page }) => {
      await app.abrir({ estado: neutro({ xp: 5000 }) });
      await app.empezar(filtro);
      for (const a of acertar) {
        await app.responder({ acertar: a });
        await app.siguiente();
      }
      await expect(page.locator('#view svg.mascot').first()).toHaveAttribute('data-animo', animo);
    });
  }
});

test.describe('misiones y racha de días', () => {
  test('la misión de la meta usa el mínimo de tu etapa', async ({ app, page }) => {
    await app.abrir({ estado: neutro({ xp: xpDelNivel(8) }) }); // Externo: mínimo 40
    await expect(page.locator('.mission', { hasText: 'Cumple tu meta: 40 preguntas' })).toContainText(
      '0/40 · +45 XP',
    );
  });

  test('al cambiar de día se reinician las misiones', async ({ app, page }) => {
    await app.abrir({
      estado: neutro({
        daily: { date: dia(-1), n: 20, ok: 7, run: 5, courses: [], rev: 0, claimed: ['m1'] },
      }),
    });
    const m1 = page.locator('.mission', { hasText: 'Cumple tu meta' });
    await expect(m1).toContainText('0/20');
    await expect(m1.locator('button')).toHaveText('Reclamar');
  });

  test('racha de días: suma 1 al cumplir el mínimo del día si ayer también se cumplió', async ({ app }) => {
    await app.abrir({ banco: bancoGrande(24), estado: neutro({ streak: 3, lastDay: dia(-1) }) });
    await app.empezar({ cantidad: 20 });
    await responderN(app, 19);
    expect((await app.estado()).streak).toBe(3);
    await app.responder();
    await expect(app.toasts()).toContainText('Meta cumplida · racha: 4 días');
    expect(await app.estado()).toMatchObject({ streak: 4, lastDay: HOY });
  });

  test('racha de días: vuelve a 1 si se saltó un día', async ({ app }) => {
    await app.abrir({ banco: bancoGrande(24), estado: neutro({ streak: 5, lastDay: dia(-2) }) });
    await app.empezar({ cantidad: 20 });
    await responderN(app, 20);
    expect(await app.estado()).toMatchObject({ streak: 1, lastDay: HOY });
  });

  test('la racha de aciertos de ayer no cuenta para la misión de hoy', async ({ app }) => {
    await app.abrir({
      estado: neutro({
        run: 4,
        bestRun: 4,
        daily: { date: dia(-1), n: 4, ok: 4, run: 4, courses: [], rev: 0, claimed: [] },
      }),
    });
    await app.empezar();
    await app.responder();
    expect((await app.estado()).daily.run).toBe(1);
  });
});

test.describe('racha semanal', () => {
  const base = (extra) => neutro({ inicio: dia(-20), ultimaApertura: dia(-1), ...extra });

  test('7 días seguidos por encima del máximo pagan 20 monedas', async ({ app }) => {
    const dias = Object.fromEntries([1, 2, 3, 4, 5, 6, 7].map((k) => [dia(-k), 55])); // Cachimbo: máximo 50
    await app.abrir({
      estado: base({ dias, rachaSem: { dias: 0, semanas: 0, revisado: dia(-8), rota: '' } }),
    });
    await expect(app.toasts()).toContainText('Racha semanal: semana 1 · +20 monedas');
    expect(await app.estado()).toMatchObject({
      coins: 20,
      rachaSem: { dias: 7, semanas: 1 },
      pagos: { ['semana:' + dia(-1)]: { monedas: 20 } },
    });
  });

  test('una semana que otro dispositivo ya cobró no se vuelve a pagar al rehacer la racha', async ({
    app,
  }) => {
    const dias = Object.fromEntries([1, 2, 3, 4, 5, 6, 7].map((k) => [dia(-k), 55]));
    await app.abrir({
      estado: base({
        dias,
        coins: 20,
        rachaSem: { dias: 0, semanas: 0, revisado: dia(-8), rota: '' },
        pagos: { ['semana:' + dia(-1)]: { monedas: 20 } },
      }),
    });
    expect(await app.estado()).toMatchObject({ coins: 20, rachaSem: { dias: 7, semanas: 1 } });
    await expect(app.toasts()).not.toContainText('Racha semanal');
  });

  test('cada semana paga 5 más, sin tope', async ({ app }) => {
    await app.abrir({
      estado: base({
        dias: { [dia(-1)]: 55 },
        rachaSem: { dias: 69, semanas: 9, revisado: dia(-2), rota: '' },
      }),
    });
    await expect(app.toasts()).toContainText('semana 10 · +65 monedas');
    expect((await app.estado()).coins).toBe(20 + 5 * 9);
  });

  test('un día por debajo rompe la racha y Hemi se enoja ese día', async ({ app, page }) => {
    await app.abrir({
      estado: base({
        dias: { [dia(-1)]: 15 },
        rachaSem: { dias: 3, semanas: 0, revisado: dia(-2), rota: '' },
      }),
    });
    expect((await app.estado()).rachaSem).toMatchObject({ dias: 0, rota: HOY });
    await expect(page.locator('.hero svg')).toHaveAttribute('data-animo', 'enojado');
    await expect(page.locator('#mensaje')).toContainText('Se rompió nuestra racha semanal');
  });

  test('el sulfato ferroso tomado ese día salva la racha', async ({ app }) => {
    await app.abrir({
      estado: base({
        dias: { [dia(-1)]: 15 },
        dosis: [dia(-1)],
        rachaSem: { dias: 3, semanas: 0, revisado: dia(-2), rota: '' },
      }),
    });
    expect((await app.estado()).rachaSem).toMatchObject({ dias: 4, rota: '' });
  });
});

test.describe('salud (color) y ánimo', () => {
  const sano = (extra) => neutro({ inicio: dia(-20), ultimaApertura: dia(-1), ...extra });
  const hemiHero = (page) => page.locator('.hero svg');

  for (const [caso, dias, salud] of [
    ['ayer cumplió el mínimo', { [dia(-1)]: 25 }, 'normal'],
    ['1 día por debajo', { [dia(-2)]: 25 }, 'palido'],
    ['2 días por debajo', { [dia(-3)]: 25 }, 'palido'],
    ['3 días o más por debajo', {}, 'blanco'],
    ['ayer superó el máximo', { [dia(-1)]: 51 }, 'hierro'],
  ]) {
    test(`salud: ${caso} → ${salud}`, async ({ app, page }) => {
      await app.abrir({ estado: sano({ dias }) });
      await expect(hemiHero(page)).toHaveAttribute('data-salud', salud);
    });
  }

  test('un usuario nuevo empieza sano', async ({ app, page }) => {
    await app.abrir();
    await expect(hemiHero(page)).toHaveAttribute('data-salud', 'normal');
    await expect(hemiHero(page)).toHaveAttribute('data-animo', 'sonriente');
    await expect(page.locator('#mensaje')).toHaveText(
      '¡Hola! Hoy toca banquear: la meta es 20 preguntas. ¿Empezamos?',
    );
  });

  test('llegar hoy al mínimo devuelve el rojo al instante (y cuenta como transfusión)', async ({
    app,
    page,
  }) => {
    await app.abrir({
      banco: bancoGrande(24),
      estado: sano({ logros: LOGROS.filter((l) => l !== 'transfusion') }),
    });
    await expect(hemiHero(page)).toHaveAttribute('data-salud', 'blanco');
    await expect(hemiHero(page)).toHaveAttribute('data-animo', 'agotado');
    await app.empezar({ cantidad: 20 });
    await responderN(app, 20);
    await app.ir('inicio');
    await expect(hemiHero(page)).toHaveAttribute('data-salud', 'normal');
    await expect(hemiHero(page)).toHaveAttribute('data-animo', 'feliz');
    expect(await app.estado()).toMatchObject({
      transfusiones: 1,
      logros: expect.arrayContaining(['transfusion']),
    });
  });

  test('el certificado de guardia: ese día no cuenta como día bajo', async ({ app, page }) => {
    await app.abrir({ estado: sano({ dias: { [dia(-2)]: 25 }, guardias: [dia(-1)] }) });
    await expect(hemiHero(page)).toHaveAttribute('data-salud', 'normal');
  });

  test('superar hoy el máximo: Modo Hierro, eufórico y logro Sideroblasto (aura de hierro)', async ({
    app,
    page,
  }) => {
    await app.abrir({
      estado: sano({
        dias: { [HOY]: 50, [dia(-1)]: 25 },
        daily: { date: HOY, n: 50, ok: 30, run: 0, runHoy: 0, courses: [], rev: 0, claimed: [] },
        logros: LOGROS.filter((l) => l !== 'sideroblasto'),
      }),
    });
    await app.empezar();
    await app.responder();
    await expect(app.toasts()).toContainText('¡Modo Hierro!');
    await expect(app.toasts()).toContainText('Logro: Sideroblasto (Aura de hierro)');
    await app.ir('inicio');
    await expect(hemiHero(page)).toHaveAttribute('data-salud', 'hierro');
    await expect(hemiHero(page)).toHaveAttribute('data-animo', 'euforico');
    expect((await app.estado()).owned).toContain('aura');
  });

  for (const [dias, animo] of [
    [2, 'triste'],
    [3, 'muy_triste'],
    [5, 'muy_triste'],
  ]) {
    test(`${dias} días sin abrir la app → ${animo}`, async ({ app, page }) => {
      await app.abrir({ estado: neutro({ inicio: dia(-20), ultimaApertura: dia(-dias - 1) }) });
      await expect(hemiHero(page)).toHaveAttribute('data-animo', animo);
    });
  }

  test('el ánimo según las preguntas de hoy: en rojo normal, sonriente', async ({ app, page }) => {
    await app.abrir({ estado: sano({ dias: { [dia(-1)]: 25, [HOY]: 5 } }) });
    await expect(hemiHero(page)).toHaveAttribute('data-animo', 'sonriente');
    await expect(page.locator('#mensaje')).toHaveText('¡Vamos bien! Hoy llevamos 5 de 20. ¿Seguimos?');
  });

  test('en rojo intenso (Modo Hierro de ayer) Hemi está eufórico', async ({ app, page }) => {
    await app.abrir({ estado: sano({ dias: { [dia(-1)]: 60, [HOY]: 5 } }) });
    await expect(hemiHero(page)).toHaveAttribute('data-salud', 'hierro');
    await expect(hemiHero(page)).toHaveAttribute('data-animo', 'euforico');
    await expect(page.locator('#mensaje')).toHaveText(
      '¡Sigo con la energía del Modo Hierro! Hoy llevamos 5 de 20.',
    );
  });

  test('la meta del día sube con la etapa', async ({ app, page }) => {
    await app.abrir({ estado: neutro({ xp: xpDelNivel(20) }) }); // Interno
    await expect(page.locator('#meta .stat')).toHaveText(['0', '60', '90', '0', '0/7']);
  });
});

test.describe('consumibles', () => {
  test('regalo de bienvenida: un usuario nuevo empieza con 5 pastillas de sulfato ferroso', async ({
    app,
    page,
  }) => {
    await app.abrir();
    await expect(app.toasts()).toContainText('Regalo de bienvenida: 5 pastillas de sulfato ferroso');
    await expect(page.locator('#view')).toContainText('Sulfato ferroso: 5 pastillas');
    expect(await app.estado()).toMatchObject({
      regaloBienvenida: true,
      inventario: { guardia: 0, sulfato: 5 },
    });
  });

  test('quien ya usaba la app recibe el regalo una sola vez, sumado a sus pastillas', async ({
    app,
    page,
  }) => {
    await app.abrir({ estado: neutro({ regaloBienvenida: false, inventario: { guardia: 0, sulfato: 2 } }) });
    expect(await app.estado()).toMatchObject({ regaloBienvenida: true, inventario: { sulfato: 7 } });
    await page.reload();
    await expect(page.locator('#view')).toContainText('Sulfato ferroso: 7 pastillas');
    expect((await app.estado()).inventario.sulfato).toBe(7);
  });

  test('las pastillas compradas se suman a las de regalo', async ({ app, page }) => {
    await app.abrir({ vista: 'tienda', estado: { regaloBienvenida: false, coins: 128 } });
    await page.locator('[data-cons="sulfato"]').click();
    expect(await app.estado()).toMatchObject({ coins: 0, inventario: { sulfato: 6 } });
  });

  test('reiniciar el progreso no repite el regalo de bienvenida', async ({ app, page }) => {
    await app.abrir({ vista: 'ajustes', estado: neutro({ inventario: { guardia: 0, sulfato: 3 } }) });
    await page.locator('#rst').click();
    await expect(page.locator('#rstc')).toContainText('el regalo de bienvenida no se repite');
    await page.locator('#rsy').click();
    await expect(app.toasts()).toContainText('Progreso reiniciado');
    expect(await app.estado()).toMatchObject({
      regaloBienvenida: true,
      inventario: { guardia: 0, sulfato: 0 },
    });
  });

  test('sulfato ferroso: 3 días seguidos de tratamiento devuelven a Hemi su color', async ({ app, page }) => {
    await app.abrir({
      estado: neutro({
        inicio: dia(-20),
        ultimaApertura: dia(-1),
        dosis: [dia(-2), dia(-1)],
        inventario: { guardia: 0, sulfato: 1 },
      }),
    });
    await expect(page.locator('.hero svg')).toHaveAttribute('data-salud', 'blanco');
    await page.getByRole('button', { name: 'Tomar pastilla' }).click();
    await expect(app.toasts()).toContainText('Tratamiento completo');
    await expect(page.locator('.hero svg')).toHaveAttribute('data-salud', 'normal');
    expect(await app.estado()).toMatchObject({ alta: HOY, inventario: { sulfato: 0 } });
  });

  test('solo una pastilla de sulfato por día', async ({ app, page }) => {
    await app.abrir({ estado: neutro({ inventario: { guardia: 0, sulfato: 3 } }) });
    await expect(page.locator('#view')).toContainText('Sulfato ferroso: 3 pastillas');
    await page.getByRole('button', { name: 'Tomar pastilla' }).click();
    await expect(app.toasts()).toContainText('día 1 de 3');
    await expect(page.getByRole('button', { name: 'Tomada hoy' })).toBeDisabled();
    expect((await app.estado()).inventario.sulfato).toBe(2);
  });

  test('con la última pastilla, Hemi avisa que mañana necesitará otra para seguir', async ({ app, page }) => {
    await app.abrir({ estado: neutro({ inventario: { guardia: 0, sulfato: 1 } }) });
    await page.getByRole('button', { name: 'Tomar pastilla' }).click();
    await expect(app.toasts()).toContainText('día 1 de 3');
    await expect(app.toasts()).toContainText('Para seguir el tratamiento mañana necesitas otra pastilla');
  });

  test('el tratamiento sigue al día siguiente con la pastilla que queda', async ({ app, page }) => {
    await app.abrir({ estado: neutro({ dosis: [dia(-1)], inventario: { guardia: 0, sulfato: 2 } }) });
    await page.getByRole('button', { name: 'Tomar pastilla' }).click();
    await expect(app.toasts()).toContainText('día 2 de 3');
    await expect(app.toasts()).not.toContainText('necesitas otra pastilla');
  });

  test('certificado de guardia: máximo 2 por semana', async ({ app, page }) => {
    await app.abrir({
      estado: neutro({ guardias: [dia(-1), dia(-4)], inventario: { guardia: 1, sulfato: 0 } }),
    });
    await expect(page.getByRole('button', { name: 'Usar hoy' })).toBeDisabled();
  });
});

test.describe('logros', () => {
  const sin = (id, extra = {}) => ({ logros: LOGROS.filter((l) => l !== id), ...extra });

  test('Primer latido: terminar el primer examen da 30 monedas', async ({ app, page }) => {
    await app.abrir({ estado: sin('primerLatido') });
    await app.empezar({ curso: 'Pediatría', dificultad: 'Difícil' });
    await app.responder();
    await app.siguiente();
    await expect(app.toasts()).toContainText('Logro: Primer latido (+30 monedas)');
    await expect(page.locator('#ganado')).toContainText('+30 monedas (incluye +30 por logros)');
  });

  test('Aprobado y SatO₂ 100 %: 20/20 en un examen de 20+ preguntas da la corona', async ({ app }) => {
    await app.abrir({
      banco: bancoGrande(20),
      estado: { logros: LOGROS.filter((l) => !['aprobado', 'sato2'].includes(l)) },
    });
    await app.empezar({ cantidad: 'todas' });
    await responderN(app, 20);
    await expect(app.toasts()).toContainText('Logro: SatO₂ 100 % (Corona SatO₂ 100 %)');
    const s = await app.estado();
    expect(s.logros).toEqual(expect.arrayContaining(['aprobado', 'sato2']));
    expect(s.owned).toContain('corona');
  });

  test('logros largos: con 18 000 preguntas y 300 días seguidos se ganan los tres, una sola vez', async ({
    app,
    page,
  }) => {
    const largos = ['bancoSangre', 'ferritina', 'celulaMadre'];
    await app.abrir({
      estado: {
        logros: LOGROS.filter((l) => !largos.includes(l)),
        total: 18000,
        streak: 300,
        lastDay: dia(-1),
        coins: 0,
      },
    });
    // Banco de sangre se celebra con su video, no con el aviso chico
    const c = page.locator('#celebra');
    await c.getByRole('button', { name: 'Saltar' }).click();
    await expect(c).toContainText('+300 monedas · Medalla de platino · Cara de mewing');
    await c.getByRole('button', { name: 'Continuar' }).click();
    await expect(app.toasts()).not.toContainText('Banco de sangre');
    let s = await app.estado();
    expect(s.logros).toEqual(expect.arrayContaining(largos));
    expect(s.owned).toEqual(expect.arrayContaining(['medallaPlatino', 'escudoFerritina', 'haloCelulaMadre']));
    expect(s.coins).toBe(300);
    expect(s.pagos).toEqual({ 'logro:bancoSangre': { monedas: 300 } });
    // En file://, Chromium a veces le da a la página recargada un localStorage vacío: la recarga se prueba por http
    if (test.info().project.name !== 'file') {
      await page.reload();
      s = await app.estado();
      expect(s.coins).toBe(300);
      expect(s.logros.filter((l) => largos.includes(l))).toHaveLength(3);
    }
    await page.evaluate(() => {
      S.streak = 0;
      checkLog();
      save();
    });
    s = await app.estado();
    expect(s.logros).toEqual(expect.arrayContaining(largos));
    expect(s.owned).toEqual(expect.arrayContaining(['escudoFerritina', 'haloCelulaMadre']));
  });

  test('partida vieja: con el día ya cerrado y la salud igual, gana el logro al abrir', async ({
    app,
    page,
  }) => {
    await app.abrir({
      estado: sin('bancoSangre', {
        total: 18500,
        coins: 0,
        inicio: dia(-20),
        rachaSem: { dias: 0, semanas: 0, revisado: dia(-1), rota: '' },
        saludPrev: 'blanco',
      }),
    });
    await expect(page.locator('#celebra')).toContainText('¡Logro: Banco de sangre!');
    expect(await app.estado()).toMatchObject({ coins: 300, logros: expect.arrayContaining(['bancoSangre']) });
  });

  test('Sin hemólisis: 5 exámenes seguidos con 14 o más', async ({ app }) => {
    await app.abrir({ banco: bancoGrande(20), estado: sin('sinHemolisis', { seguidos14: 4 }) });
    await app.empezar({ cantidad: 'todas' });
    await responderN(app, 20, (i) => i < 15); // nota 15
    expect(await app.estado()).toMatchObject({ seguidos14: 5, owned: expect.arrayContaining(['lentesEsp']) });
  });

  for (const [id, nombre, extra] of [
    ['medula', 'Médula activa', { total: 999 }],
    ['hematopoyesis', 'Hematopoyesis', { total: 4999 }],
    [
      'epo',
      'Eritropoyetina',
      {
        streak: 29,
        lastDay: dia(-1),
        daily: { date: HOY, n: 19, ok: 9, run: 0, runHoy: 0, courses: [], rev: 0, claimed: [] },
      },
    ],
  ]) {
    test(`logro ${nombre}`, async ({ app }) => {
      await app.abrir({ estado: sin(id, extra) });
      await app.empezar();
      await app.responder();
      await expect(app.toasts()).toContainText(`Logro: ${nombre}`);
      expect((await app.estado()).logros).toContain(id);
    });
  }

  test('Oxigenado: 4 semanas seguidas de racha semanal dan la bandana de O₂', async ({ app }) => {
    await app.abrir({
      estado: sin('oxigenado', {
        inicio: dia(-40),
        ultimaApertura: dia(-1),
        dias: { [dia(-1)]: 55 },
        rachaSem: { dias: 27, semanas: 3, revisado: dia(-2), rota: '' },
      }),
    });
    await expect(app.toasts()).toContainText('Logro: Oxigenado (Bandana de O₂)');
  });

  test('Progreso: tarjetas, aciertos por curso y los 15 logros', async ({ app, page }) => {
    await app.abrir({
      vista: 'progreso',
      estado: {
        total: 19,
        ok: 11,
        bestRun: 6,
        streak: 2,
        lastDay: HOY,
        logros: ['primerLatido', 'aprobado'],
        examenes: 3,
        mejorNota20: 12.5,
        canjes: [{ nombre: 'Algo', costo: 10, fecha: HOY }],
        ans: { f01: { n: 1, ok: 1 }, f02: { n: 1, ok: 0 } },
        course: {
          Pediatría: { n: 10, ok: 8 },
          Cardiología: { n: 4, ok: 2 },
          'Salud Pública': { n: 5, ok: 1 },
        },
      },
    });
    await expect(page.locator('#view .stat')).toHaveText(['19', '58%', '6', '2', '3', '12.5', '2', '1']);
    const barras = page.locator('.hbar');
    await expect(barras.locator('b')).toHaveText(['Pediatría', 'Salud Pública', 'Cardiología']);
    await expect(page.locator('.logro.got')).toHaveCount(2);
    await expect(page.locator('.logro')).toHaveCount(15);
    await expect(page.locator('.logro', { hasText: 'SatO₂ 100 %' })).toContainText(
      'Corona SatO₂ 100 % (exclusivo)',
    );
  });

  test('Progreso sin datos muestra un mensaje', async ({ app, page }) => {
    await app.abrir({ vista: 'progreso' });
    await expect(page.locator('#view')).toContainText('Aún no hay datos');
  });
});

test.describe('metas diarias por etapa', () => {
  for (const [nivel, etapa, min, max] of [
    [1, 'Cachimbo', 20, 50],
    [8, 'Externo', 40, 70],
    [20, 'Interno', 60, 90],
    [28, 'Residente', 80, 120],
    [36, 'Especialista', 100, 150],
  ]) {
    test(`${etapa}: mínimo ${min} y máximo ${max}`, async ({ app, page }) => {
      await app.abrir({ estado: neutro({ xp: xpDelNivel(nivel) }) });
      await expect(page.locator('#meta .stat').nth(1)).toHaveText(String(min));
      await expect(page.locator('#meta .stat').nth(2)).toHaveText(String(max));
    });
  }
});

test('el desfibrilador de rachas reanima a Hemi al volver tras 2 o más días', async ({ app, page }) => {
  const equipo = { owned: ['desfibriladorRachas'], equip: ['desfibriladorRachas'] };
  await app.abrir({ estado: neutro({ inicio: dia(-20), ultimaApertura: dia(-4), ...equipo }) });
  await expect(page.locator('.hero svg')).toHaveAttribute('data-animo', 'feliz');
});
