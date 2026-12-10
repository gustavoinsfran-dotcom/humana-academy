/* Pruebas del índice lateral de lectura (indice.js, diciembre de 2026). Las llama regresion.js. */
const conM0 = uid => { const db = {}; db['users/' + uid] = { academia: { ok: { 'modulo-0': true }, scores: {} } }; return db; };

module.exports = async function ({ prueba, abrir, listo, foto, axe, sinErrores, sinDesborde, esperar }) {

  async function entrar(pantalla, id, extra) {
    const r = await abrir('medico', 'index.html', pantalla, Object.assign({ db: conM0('medico') }, extra || {}));
    await listo(r.page, '#app h1');
    await r.page.evaluate(i => abrir(i), id);
    await listo(r.page, '.reading');
    await r.page.waitForTimeout(300);
    return r;
  }
  /* Lleva el título i hasta la línea de lectura, sin pasar por el índice. */
  async function bajarA(page, i) {
    await page.evaluate(i => { const h = document.querySelectorAll('.ix-dest')[i]; window.scrollTo(0, window.scrollY + h.getBoundingClientRect().top - 110); }, i);
    await page.waitForTimeout(250);
  }
  const estado = page => page.evaluate(() => HA_INDICE.estado());

  /* ---------- Se arma solo con los títulos del contenido, sin tocar textos ---------- */
  await prueba('índice: se arma con los títulos que ya tiene el contenido (Doctrina, curso, programa)', async () => {
    const { ctx, page } = await entrar('escritorio', 'modulo-0');
    for (const id of ['modulo-0', 'curso-insuficiencia-cardiaca', 'programa-enfermedades', 'escuela-medicos']) {
      await page.evaluate(i => abrir(i), id);
      await listo(page, '.ix .ix-i');
      const r = await page.evaluate(() => {
        const hs = [...document.querySelectorAll('.reading h2')].filter(h => h.offsetParent);
        const ts = [...document.querySelectorAll('.ix .ix-t')].map(x => x.textContent);
        const limpio = h => { const c = h.cloneNode(true); c.querySelectorAll('.ac-tag,.mh-sr,[aria-hidden="true"]').forEach(x => x.remove()); return c.textContent.replace(/\s+/g, ' ').trim(); };
        return { n: hs.length, ts, ok: ts.every((t, i) => t.endsWith(limpio(hs[i]))), dentro: !!document.querySelector('.reading .ix'), hoja: document.querySelectorAll('#ix-hoja .ix-i').length };
      });
      esperar(r.n >= 3 && r.ts.length === r.n && r.hoja === r.n, `${id}: el índice no tiene un título por sección (${r.ts.length} de ${r.n})`);
      esperar(r.ok, `${id}: un título del índice no es el del contenido: ${r.ts.join(' | ')}`);
      esperar(!r.dentro, `${id}: el índice quedó dentro del texto`);
    }
    /* Curso: las lecciones con su número, como las nombra el curso. */
    await page.evaluate(() => abrir('curso-insuficiencia-cardiaca'));
    await listo(page, '.ix .ix-i');
    const lec = await page.$$eval('.ix .ix-t', a => a.map(x => x.textContent).filter(t => /^Lección \d · /.test(t)).length);
    esperar(lec === 5, 'Las cinco lecciones no aparecen como "Lección N · título": ' + lec);
    /* Una unidad sin secciones todavía (una sola) no lleva índice. */
    await page.evaluate(() => abrir('unidad-medicos-01'));
    await listo(page, '.reading');
    esperar(!(await page.locator('.ix, #ix-btn').count()), 'Una página con un solo título no debería llevar índice');
    /* Al volver al inicio no queda nada del índice. */
    await page.evaluate(() => abrir('modulo-0'));
    await listo(page, '.ix .ix-i');
    await page.evaluate(() => home());
    await page.waitForTimeout(200);
    esperar(!(await page.locator('.ix, #ix-btn, #ix-hoja').count()), 'El índice quedó en el inicio');
    await sinErrores(page);
    await ctx.close();
  });

  /* ---------- Escritorio: resaltado al bajar, leídas y avance ---------- */
  await prueba('índice: al bajar se resalta la sección actual, las anteriores quedan leídas y avanza la barra (escritorio)', async () => {
    const { ctx, page } = await entrar('escritorio', 'modulo-0');
    await listo(page, '.ix .ix-i');
    const caja = await page.evaluate(() => { const n = document.querySelector('.ix').getBoundingClientRect(), l = document.querySelector('.reading').getBoundingClientRect(); return { izq: n.left, der: l.right, vis: n.width > 0 }; });
    esperar(caja.vis && caja.izq > caja.der, 'El índice no está a la derecha del texto');
    let e = await estado(page);
    esperar(e.actual === -1 && e.leidas === 0 && e.avance === 0, 'Arriba de todo no debería haber sección actual ni avance: ' + JSON.stringify(e));
    await bajarA(page, 4);
    e = await estado(page);
    esperar(e.actual === 4 && e.leidas === 4, 'Con el quinto título arriba, la actual no es la quinta o no hay cuatro leídas: ' + JSON.stringify(e));
    const marca = await page.evaluate(() => { const li = document.querySelectorAll('.ix .ix-i'); return { cur: li[4].classList.contains('actual') && li[4].querySelector('a').getAttribute('aria-current') === 'location', otras: document.querySelectorAll('.ix [aria-current]').length, sr: li[1].querySelector('.ix-sr').textContent }; });
    esperar(marca.cur && marca.otras === 1, 'La sección actual no está marcada con aria-current');
    esperar(/leída/.test(marca.sr), 'Una sección leída no lo dice para lectores de pantalla');
    const av = await page.evaluate(() => ({ n: +document.querySelector('.ix .ix-barra').getAttribute('aria-valuenow'), t: getComputedStyle(document.querySelector('.ix .ix-barra i')).transform }));
    esperar(av.n > 0 && av.n < 100 && av.t !== 'none', 'La barra de avance no avanzó: ' + JSON.stringify(av));
    await page.waitForTimeout(300);
    await foto(page, 'indice-escritorio');
    await axe(page, 'índice (escritorio)');
    /* Al volver para arriba, las leídas siguen marcadas. */
    await bajarA(page, 1);
    e = await estado(page);
    esperar(e.actual === 1 && e.leidas >= 3, 'Al subir se perdieron las leídas: ' + JSON.stringify(e));
    /* Al final de la página: todo leído y la barra completa. */
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForTimeout(250);
    e = await estado(page);
    esperar(e.actual === e.total - 1 && e.leidas === e.total - 1 && e.avance === 100, 'Al final no queda todo leído: ' + JSON.stringify(e));
    await sinDesborde(page);
    await sinErrores(page);
    await ctx.close();
  });

  await prueba('índice: un clic en un título lleva a su sección con desplazamiento suave', async () => {
    const { ctx, page } = await entrar('escritorio', 'curso-insuficiencia-cardiaca');
    await listo(page, '.ix .ix-i');
    const y0 = await page.evaluate(() => window.scrollY);
    await page.locator('.ix .ix-i a').nth(6).click();
    await page.waitForTimeout(60);
    const ymed = await page.evaluate(() => window.scrollY);
    await page.waitForTimeout(1400);
    const r = await page.evaluate(() => { const h = document.querySelectorAll('.ix-dest')[6]; return { top: h.getBoundingClientRect().top, foco: document.activeElement === h }; });
    esperar(r.top > 60 && r.top < 140, 'El título no quedó arriba, debajo de la cabecera: ' + r.top);
    esperar(r.foco, 'El foco no pasó al título de la sección');
    const fin = await page.evaluate(() => window.scrollY);
    esperar(ymed > y0 && ymed < fin, 'El salto no fue suave');
    esperar((await estado(page)).actual === 6, 'No se resaltó la sección elegida');
    await sinErrores(page);
    await ctx.close();
  });

  await prueba('índice: con "reducir movimiento" el salto es inmediato y sin animaciones', async () => {
    const { ctx, page } = await entrar('escritorio', 'modulo-0', { rm: true });
    await listo(page, '.ix .ix-i');
    await page.locator('.ix .ix-i a').nth(5).click();
    await page.waitForTimeout(40);
    const top = await page.evaluate(() => document.querySelectorAll('.ix-dest')[5].getBoundingClientRect().top);
    esperar(top > 60 && top < 140, 'Con reducir movimiento el salto no fue inmediato: ' + top);
    const tr = await page.evaluate(() => getComputedStyle(document.querySelector('.ix .ix-p'), '::before').transitionDuration);
    esperar(/^0s$|^1e-0|^0\.0/.test(tr), 'La marca sigue animada: ' + tr);
    await sinErrores(page);
    await ctx.close();
  });

  /* ---------- Celular: botón fijo y panel ---------- */
  await prueba('índice: en celular, botón "Índice" fijo abajo que abre el panel con la sección actual', async () => {
    const { ctx, page } = await entrar('celular', 'curso-insuficiencia-cardiaca');
    await listo(page, '#ix-btn');
    esperar(!(await page.locator('.ix').isVisible()), 'En celular se ve el índice de escritorio');
    const b = await page.evaluate(() => { const r = document.getElementById('ix-btn').getBoundingClientRect(); return { abajo: innerHeight - r.bottom, alto: r.height, pos: getComputedStyle(document.getElementById('ix-btn')).position, txt: document.getElementById('ix-btn').textContent.trim() }; });
    esperar(b.pos === 'fixed' && b.abajo >= 0 && b.abajo < 60 && b.alto >= 44 && b.txt === 'Índice', 'El botón no está fijo abajo o es chico: ' + JSON.stringify(b));
    await bajarA(page, 3);
    const y = await page.evaluate(() => window.scrollY);
    await page.click('#ix-btn');
    await listo(page, '#ix-hoja[open]');
    const h = await page.evaluate(() => { const li = document.querySelectorAll('#ix-hoja .ix-i'); return { cur: li[3].classList.contains('actual') && li[3].querySelector('a').getAttribute('aria-current') === 'location', leidas: document.querySelectorAll('#ix-hoja .ix-i.leida').length, exp: document.getElementById('ix-btn').getAttribute('aria-expanded'), foco: document.activeElement === li[3].querySelector('a'), modal: document.getElementById('ix-hoja').matches(':modal') }; });
    esperar(h.cur && h.leidas === 3, 'El panel no marca la sección actual y las leídas: ' + JSON.stringify(h));
    esperar(h.exp === 'true' && h.modal && h.foco, 'El panel no se abre como diálogo con el foco en la sección actual: ' + JSON.stringify(h));
    await page.waitForTimeout(400);
    await foto(page, 'indice-celular-panel');
    await axe(page, 'índice (panel en celular)');
    /* Escape cierra y devuelve el foco al botón, sin mover la página. */
    await page.keyboard.press('Escape');
    await page.waitForTimeout(150);
    const c = await page.evaluate(() => ({ open: document.getElementById('ix-hoja').open, foco: document.activeElement && document.activeElement.id, exp: document.getElementById('ix-btn').getAttribute('aria-expanded'), y: window.scrollY }));
    esperar(!c.open && c.foco === 'ix-btn' && c.exp === 'false' && Math.abs(c.y - y) < 2, 'Escape no cierra bien el panel: ' + JSON.stringify(c));
    /* Un toque en un título cierra el panel y lleva a la sección. */
    await page.click('#ix-btn');
    await listo(page, '#ix-hoja[open]');
    await page.locator('#ix-hoja .ix-i a').nth(8).tap();
    await page.waitForTimeout(1500);
    const t = await page.evaluate(() => ({ open: document.getElementById('ix-hoja').open, top: document.querySelectorAll('.ix-dest')[8].getBoundingClientRect().top, actual: HA_INDICE.estado().actual }));
    esperar(!t.open && t.top > 40 && t.top < 140 && t.actual === 8, 'Tocar un título no lleva a su sección: ' + JSON.stringify(t));
    await foto(page, 'indice-celular-boton');
    await sinDesborde(page);
    await sinErrores(page);
    await ctx.close();
  });

  await prueba('índice: el panel en celular se cierra tocando fuera y no tapa el final del texto', async () => {
    const { ctx, page } = await entrar('celular', 'modulo-0');
    await listo(page, '#ix-btn');
    await page.click('#ix-btn');
    await listo(page, '#ix-hoja[open]');
    await page.mouse.click(20, 40);
    await page.waitForTimeout(150);
    esperar(!(await page.evaluate(() => document.getElementById('ix-hoja').open)), 'Tocar fuera no cierra el panel');
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForTimeout(250);
    const r = await page.evaluate(() => { const b = document.getElementById('ix-btn').getBoundingClientRect(), m = document.getElementById('app').getBoundingClientRect(); const ult = [...document.querySelectorAll('.reading > *')].pop().getBoundingClientRect(); return { libre: b.top - ult.bottom, ok: m.bottom > 0 }; });
    esperar(r.libre > 0, 'El botón tapa el final del texto');
    await axe(page, 'índice (botón en celular)');
    await sinErrores(page);
    await ctx.close();
  });
};
