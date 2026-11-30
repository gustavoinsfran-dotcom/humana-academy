/* Pruebas de la capa visual y el movimiento (rediseño visual, 30/11/2026). Las llama regresion.js.
   Cubre: reducir movimiento (todo quieto en su estado final), celular (390 sin desborde ni texto cortado),
   solo opacidad y transform, paleta, figuras con texto del material (caso Antonio, pregunta central)
   y la confirmación animada al aprobar. */
const fs = require('fs');
const path = require('path');
const RAIZ = path.join(__dirname, '..');
const DOCS = JSON.parse(fs.readFileSync(path.join(RAIZ, 'academia-contenido.json'), 'utf8')).docs;
const CSS = fs.readFileSync(path.join(RAIZ, 'visuales.css'), 'utf8');
const AVANCE = { 'users/medico': { academia: { ok: { 'modulo-0': true, 'tronco-01': true, 'tronco-02': true }, scores: {} } } };

/* Elementos que la capa anima: con reducir movimiento tienen que estar quietos y visibles. */
const ANIMADOS = '.vh-r, .vh-paso, .vh-paso .num, .vh-hola > *, .vh-hero .next, .vh-cita, .vh-arco, .vh-nodo > *, .vh-esc, .vh-esp .ent, .ac-lista.vh-unis li, .vh-tl-p, .vh-tl-ch li';
const quietos = page => page.evaluate(sel => {
  const mal = [];
  document.querySelectorAll(sel).forEach(el => {
    const cs = getComputedStyle(el);
    if (parseFloat(cs.opacity) < 0.999 || (cs.transform !== 'none' && cs.transform !== 'matrix(1, 0, 0, 1, 0, 0)')) mal.push((el.className.baseVal != null ? el.className.baseVal : el.className) + ' ' + cs.opacity + ' ' + cs.transform);
  });
  const riel = document.querySelector('.vh-riel');
  if (riel && getComputedStyle(riel).transform !== 'none' && getComputedStyle(riel).transform !== 'matrix(1, 0, 0, 1, 0, 0)') mal.push('riel ' + getComputedStyle(riel).transform);
  const infinitas = document.getAnimations().filter(a => a.effect && a.effect.getTiming().iterations === Infinity && a.playState === 'running').length;
  if (infinitas) mal.push(infinitas + ' animaciones infinitas');
  return mal;
}, ANIMADOS);

/* Texto que se sale del ancho de la pantalla. */
const cortados = page => page.evaluate(() => {
  const w = window.innerWidth, mal = [];
  document.querySelectorAll('#app h1, #app h2, #app h3, #app p, #app b, #app small, #app li, #app button, #app blockquote').forEach(el => {
    const r = el.getBoundingClientRect();
    if (r.width && (r.right > w + 1 || r.left < -1)) mal.push(el.tagName + ': ' + el.textContent.trim().slice(0, 40));
  });
  return mal.slice(0, 5);
});

module.exports = async function ({ prueba, abrir, listo, foto, axe, sinErrores, sinDesborde, esperar }) {

  /* ---------- Reglas de la capa ---------- */
  await prueba('visuales: solo se anima opacidad y transform', async () => {
    const malos = [];
    (CSS.match(/transition:[^;}]+/g) || []).forEach(t => t.replace(/^transition:/, '').split(/,(?![^(]*\))/).forEach(p => {
      const prop = p.replace('!important', '').trim().split(/\s+/)[0];
      if (prop !== 'none' && prop !== 'opacity' && prop !== 'transform') malos.push(t);
    }));
    (CSS.match(/@keyframes[^{]+\{([^{}]*\{[^}]*\})+\s*\}/g) || []).forEach(k => {
      (k.match(/\{([^{}]*)\}/g) || []).forEach(b => b.replace(/[{}]/g, '').split(';').forEach(d => {
        const prop = d.split(':')[0].trim(); if (prop && prop !== 'opacity' && prop !== 'transform') malos.push(k.slice(0, 30) + ' → ' + prop);
      }));
    });
    esperar(!malos.length, 'Se anima algo que no es opacidad ni transform:\n  ' + malos.join('\n  '));
  });
  await prueba('visuales: colores dentro de la paleta', async () => {
    const permitidos = ['#170F1E', '#D43380', '#28449B', '#CACACA', '#FFF', '#FFFFFF', '#000', '#E4DDE8', '#F2C4DA'];
    const fuera = [...new Set((CSS.match(/#[0-9a-fA-F]{3,6}\b/g) || []).map(c => c.toUpperCase()))].filter(c => !permitidos.includes(c));
    esperar(!fuera.length, 'Colores fuera de la paleta: ' + fuera.join(', '));
  });

  /* ---------- Reducir movimiento ---------- */
  for (const pantalla of ['escritorio', 'celular']) {
    await prueba(`visuales: con reducir movimiento todo queda quieto y visible (${pantalla})`, async () => {
      const { ctx, page } = await abrir('medico', 'index.html', pantalla, { db: AVANCE, rm: true });
      await listo(page, '#app .reco');
      esperar(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches), 'El navegador no pidió reducir movimiento');
      let mal = await quietos(page);
      esperar(!mal.length, 'Portada en movimiento:\n  ' + mal.slice(0, 6).join('\n  '));
      const anillo = await page.evaluate(() => { const i = document.querySelector('.vh-paso.actual .vh-anillo .der i'); return i ? getComputedStyle(i).transform : 'falta'; });
      esperar(anillo !== 'none' && anillo !== 'falta', 'El anillo del módulo actual no muestra su avance: ' + anillo);
      await page.evaluate(() => abrir('modulo-0'));
      await listo(page, '.mhead .vh-cita');
      mal = await quietos(page);
      esperar(!mal.length, 'Módulo 0 en movimiento:\n  ' + mal.slice(0, 6).join('\n  '));
      await page.evaluate(() => { ESC_VER = 'medicos'; abrir('patologia-insuficiencia-cardiaca'); });
      await listo(page, '.vh-tl');
      mal = await quietos(page);
      esperar(!mal.length, 'Caso Antonio en movimiento:\n  ' + mal.slice(0, 6).join('\n  '));
      await foto(page, 'reducir-movimiento-' + pantalla);
      await sinErrores(page);
      await ctx.close();
    });
  }

  /* ---------- Celular ---------- */
  await prueba('visuales: en el celular nada se desborda ni se corta', async () => {
    const { ctx, page } = await abrir('medico', 'index.html', 'celular', { db: AVANCE, rm: true });
    await listo(page, '#app .reco');
    const pantallas = [
      ['portada', () => home(), '.vh-rueda'],
      ['módulo 0', () => abrir('modulo-0'), '.mhead .vh-num0'],
      ['módulo 1', () => verModulo(1), '.vh-rueda'],
      ['mi escuela', () => verMiEscuela(), '.ac-lista.vh-unis'],
      ['piloto', () => { ESC_VER = 'medicos'; abrir('patologia-insuficiencia-cardiaca'); }, '.vh-tl']
    ];
    for (const [nombre, ir, sel] of pantallas) {
      await page.evaluate(ir);
      await listo(page, sel);
      await sinDesborde(page);
      const c = await cortados(page);
      esperar(!c.length, 'Texto cortado en ' + nombre + ':\n  ' + c.join('\n  '));
    }
    const rueda = await page.evaluate(() => { home(); return [...document.querySelectorAll('.vh-nodo .tx b')].map(b => b.getBoundingClientRect()).filter(r => r.right > innerWidth || r.left < 0).length; });
    esperar(rueda === 0, 'Hay troncos de la rueda fuera de la pantalla');
    await foto(page, 'visuales-celular');
    await sinErrores(page);
    await ctx.close();
  });

  /* ---------- Portada ---------- */
  await prueba('visuales: la portada tiene sello, camino, rueda y escuelas', async () => {
    const { ctx, page } = await abrir('medico', 'index.html', 'escritorio', { db: AVANCE });
    await listo(page, '#app .reco');
    const r = await page.evaluate(() => ({
      sello: document.querySelectorAll('.vh-hero .vh-sello circle').length,
      actual: [...document.querySelectorAll('.vh-paso')].findIndex(p => p.classList.contains('actual')),
      fin: document.querySelectorAll('.vh-paso.fin').length,
      nodos: [...document.querySelectorAll('.vh-nodo .tx b')].map(b => b.textContent.trim()),
      ok: document.querySelectorAll('.vh-nodo.ok').length,
      escuelas: document.querySelectorAll('.vh-esc .esc-ico svg').length,
      mia: (document.querySelector('.vh-esc.mia b') || {}).textContent,
      serif: getComputedStyle(document.querySelector('.vh-sh h2 .vh-serif')).fontFamily
    }));
    esperar(r.sello >= 5, 'Falta el sello en la portada');
    esperar(r.actual === 1 && r.fin === 1, 'El camino no marca el avance: actual ' + r.actual + ', completos ' + r.fin);
    esperar(r.nodos.join(',') === 'Comprender,Valorar,Clasificar,Planificar,Observar,Actuar,Comunicar,Comprobar,Tecnología', 'La rueda no tiene los nueve troncos en orden: ' + r.nodos);
    esperar(r.ok === 2, 'La rueda no marca los troncos completos: ' + r.ok);
    esperar(r.escuelas === 6 && r.mia === 'Médicos', 'Faltan las seis escuelas o no marca la propia');
    esperar(/Bodoni/.test(r.serif), 'Los títulos no usan Bodoni');
    /* La pregunta central sale del texto de la Doctrina, tal cual. */
    const cita = await page.textContent('.vh-hero .vh-cita .vh-serif');
    const d02 = DOCS.find(d => d.id === 'modulo-0').secciones.map(s => s.body).join('');
    esperar(d02.includes(cita) && /¿quién dirige el cuidado/.test(cita), 'La pregunta central no es la de la Doctrina: ' + cita);
    /* Microinteracción: al pasar el cursor el módulo se levanta. */
    await page.waitForTimeout(1500);
    await page.hover('.vh-paso:nth-child(3) h3 button');
    await page.waitForTimeout(500);
    const t = await page.evaluate(() => getComputedStyle(document.querySelector('.vh-paso:nth-child(3)')).transform);
    esperar(/matrix\(1, 0, 0, 1, 0, -\d/.test(t), 'El módulo no se levanta al pasar el cursor: ' + t);
    await page.mouse.move(5, 5);
    await axe(page, 'portada nueva');
    await sinErrores(page);
    await ctx.close();
  });

  /* ---------- Caso Antonio ---------- */
  await prueba('visuales: el caso Antonio en línea de tiempo usa solo el texto del caso', async () => {
    const { ctx, page } = await abrir('medico', 'index.html', 'escritorio', { db: AVANCE });
    await listo(page, '#app .reco');
    await page.evaluate(() => { ESC_VER = 'medicos'; abrir('patologia-insuficiencia-cardiaca'); });
    await listo(page, '.vh-tl');
    const r = await page.evaluate(() => {
      const sec = document.querySelector('.vh-tl').closest('.ac-sec');
      const fuente = [...sec.querySelectorAll(':scope > p')].map(p => p.textContent).join(' ');
      const piezas = [...sec.querySelectorAll('.vh-tl-p > div > p, .vh-tl-ch li, .vh-tl figcaption')].map(x => x.textContent.trim().replace(/\.$/, ''));
      return { pasos: sec.querySelectorAll('.vh-tl-p').length, cambios: sec.querySelectorAll('.vh-tl-ch li').length, fuera: piezas.filter(p => !fuente.includes(p)) };
    });
    esperar(r.pasos === 8 && r.cambios === 3, 'La línea de tiempo no tiene basal, tres cambios y seis pasos: ' + JSON.stringify(r));
    esperar(!r.fuera.length, 'La línea de tiempo tiene texto que no está en el caso: ' + r.fuera.join(' | '));
    /* Avanza con el scroll: arriba todavía no se ve, al bajar se completa. */
    await page.evaluate(() => scrollTo(0, 0));
    const antes = await page.evaluate(() => document.querySelectorAll('.vh-tl-p.on').length);
    await page.evaluate(() => document.querySelector('.vh-tl').scrollIntoView({ block: 'end' }));
    await page.waitForTimeout(400);
    const despues = await page.evaluate(() => document.querySelectorAll('.vh-tl-p.on').length);
    esperar(antes < 8 && despues === 8, 'La línea de tiempo no avanza con el scroll: ' + antes + ' → ' + despues);
    await foto(page, 'antonio');
    await axe(page, 'caso Antonio');
    await sinErrores(page);
    await ctx.close();
  });

  /* ---------- Confirmación al aprobar ---------- */
  await prueba('visuales: al aprobar aparece la confirmación animada', async () => {
    const db = {};
    DOCS.forEach(d => { const x = JSON.parse(JSON.stringify(d)); delete x.id; if (d.id === 'patologia-insuficiencia-cardiaca') { x.quiz = [{ q: 'Pregunta de prueba', o: ['Uno', 'Dos'], c: 0, e: 'Prueba' }]; x.umbral = 50; } db['academia/' + d.id] = x; });
    Object.assign(db, AVANCE);
    const { ctx, page } = await abrir('medico', 'index.html', 'escritorio', { db });
    await listo(page, '#app .reco');
    await page.evaluate(() => abrir('patologia-insuficiencia-cardiaca'));
    await listo(page, '#quiz .opt');
    await page.click('#o_0_0'); await page.click('#btnCorr');
    await listo(page, '#score.show .vh-okm');
    esperar(/Aprobada/.test(await page.textContent('#score')), 'No figura como aprobada');
    await sinErrores(page);
    await ctx.close();
  });
};
