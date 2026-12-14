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
/* El caso Antonio quedó en el piloto archivado (diciembre de 2026). Para probar su figura se simula la base de antes:
   el piloto publicado y el curso nuevo en borrador. */
const ANTES = (() => {
  const db = Object.assign({}, AVANCE);
  const v = JSON.parse(JSON.stringify(DOCS.find(d => d.id === 'patologia-insuficiencia-cardiaca'))); delete v.id; v.estado = 'publicado';
  const c = JSON.parse(JSON.stringify(DOCS.find(d => d.id === 'curso-insuficiencia-cardiaca'))); delete c.id; c.estado = 'borrador';
  db['academia/patologia-insuficiencia-cardiaca'] = v; db['academia/curso-insuficiencia-cardiaca'] = c;
  return db;
})();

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
      await page.evaluate(() => abrir('curso-insuficiencia-cardiaca'));
      await listo(page, '.ic-tl');
      mal = await quietos(page);
      esperar(!mal.length, 'Caso de Carmen en movimiento:\n  ' + mal.slice(0, 6).join('\n  '));
      esperar(await page.evaluate(() => [...document.querySelectorAll('.ic-paso')].every(e => getComputedStyle(e).opacity === '1' && getComputedStyle(e).transform === 'none')), 'La simulación se mueve con reducir movimiento');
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
      ['curso de insuficiencia cardíaca', () => abrir('curso-insuficiencia-cardiaca'), '.ic-tl']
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
      nodos: [...document.querySelectorAll('#app .vh-nodo .tx b')].map(b => b.textContent.trim()),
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
  await prueba('visuales: el caso Antonio en línea de tiempo usa solo el texto del caso (piloto archivado)', async () => {
    const { ctx, page } = await abrir('medico', 'index.html', 'escritorio', { db: ANTES });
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
    const antes = await page.evaluate(() => document.querySelectorAll('#app .vh-tl-p.on').length);
    await page.evaluate(() => document.querySelector('.vh-tl').scrollIntoView({ block: 'end' }));
    await page.waitForTimeout(400);
    const despues = await page.evaluate(() => document.querySelectorAll('#app .vh-tl-p.on').length);
    esperar(antes < 8 && despues === 8, 'La línea de tiempo no avanza con el scroll: ' + antes + ' → ' + despues);
    await foto(page, 'antonio');
    await axe(page, 'caso Antonio');
    await sinErrores(page);
    await ctx.close();
  });

  /* ---------- Confirmación al aprobar ---------- */
  await prueba('visuales: al aprobar aparece la confirmación animada', async () => {
    const db = {};
    DOCS.forEach(d => { const x = JSON.parse(JSON.stringify(d)); delete x.id; if (d.id === 'tronco-01') { x.quiz = [{ q: 'Pregunta de prueba', o: ['Uno', 'Dos'], c: 0, e: 'Prueba' }]; x.umbral = 50; } db['academia/' + d.id] = x; });
    Object.assign(db, AVANCE);
    const { ctx, page } = await abrir('medico', 'index.html', 'escritorio', { db });
    await listo(page, '#app .reco');
    await page.evaluate(() => abrir('tronco-01'));
    await listo(page, '#quiz .opt');
    await page.click('#o_0_0'); await page.click('#btnCorr');
    await listo(page, '#score.show .vh-okm');
    esperar(/Aprobada/.test(await page.textContent('#score')), 'No figura como aprobada');
    await sinErrores(page);
    await ctx.close();
  });

  /* ---------- Ajustes del 30/11/2026: carga, ciclo en celular y barra en tinta ---------- */
  const tops = page => page.evaluate(() => {
    const f = s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { top: Math.round(r.top + scrollY), alto: Math.round(r.height) }; };
    return { hero: f('#app .vh-hero'), sh: f('#app .vh-blk .vh-sh'), camino: f('#app .vh-camino') };
  });
  for (const pantalla of ['escritorio', 'celular']) {
    await prueba(`visuales: al cargar la portada no hay pantalla vacía y nada salta (${pantalla})`, async () => {
      const { ctx, page } = await abrir('medico', 'index.html', pantalla, { db: AVANCE, espera: 1800 });
      await page.waitForSelector('#vh-carga', { state: 'attached', timeout: 6000 });
      /* Mientras baja el SDK: la estructura se ve, sin compuerta encima. Se mira diez veces, cada 100 ms. */
      for (let i = 0; i < 10; i++) {
        const v = await page.evaluate(() => {
          const app = document.getElementById('app'), gate = document.querySelector('.fbgate.on');
          const sk = document.getElementById('vh-carga'), real = document.querySelector('#app .reco');
          return { alto: app.getBoundingClientRect().height, gate: !!gate, hay: !!(sk || real), bloques: document.querySelectorAll('#vh-carga .vh-sk').length, nums: [...document.querySelectorAll('#vh-carga .vh-sk-paso .num')].map(n => n.textContent).join(''), hero: sk ? getComputedStyle(sk.querySelector('.vh-hero')).backgroundColor : '', cab: getComputedStyle(document.querySelector('header.top')).backgroundColor, ico: !!document.querySelector('header.top .ent-ico svg') };
        });
        esperar(v.hay && v.alto > 600, 'Pantalla vacía al cargar (vuelta ' + i + ', alto ' + v.alto + ')');
        esperar(!v.gate, 'La compuerta de "Cargando" tapa la vista de carga');
        if (v.bloques) {
          esperar(v.nums === '012345', 'La vista de carga no muestra el camino de módulos: ' + v.nums);
          esperar(v.hero === 'rgb(23, 15, 30)', 'La vista de carga no tiene el bloque oscuro: ' + v.hero);
          esperar(v.cab === 'rgb(23, 15, 30)' && v.ico, 'La cabecera de la vista de carga no está completa');
        }
        if (i === 0) esperar(v.bloques >= 10, 'La vista de carga no llegó a verse: ' + v.bloques + ' bloques');
        await page.waitForTimeout(100);
      }
      const antes = await tops(page);
      if (pantalla === 'escritorio') await foto(page, 'carga-' + pantalla);
      await listo(page, '#app .reco', 8000);
      await page.waitForTimeout(1600);
      const despues = await tops(page);
      for (const k of ['hero', 'sh', 'camino']) {
        esperar(antes[k] && despues[k] && Math.abs(antes[k].top - despues[k].top) <= 3, 'Salta ' + k + ' al llegar el contenido: ' + JSON.stringify([antes[k], despues[k]]));
      }
      esperar(Math.abs(antes.hero.alto - despues.hero.alto) <= 4, 'El bloque oscuro cambia de alto: ' + antes.hero.alto + ' → ' + despues.hero.alto);
      const fin = await page.evaluate(() => ({ sk: !!document.getElementById('vh-carga'), busy: document.getElementById('app').getAttribute('aria-busy'), inert: document.querySelector('header.top').inert }));
      esperar(!fin.sk && !fin.busy && !fin.inert, 'La vista de carga no se retiró del todo: ' + JSON.stringify(fin));
      await sinErrores(page);
      await ctx.close();
    });
  }
  await prueba('visuales: con reducir movimiento la vista de carga queda quieta', async () => {
    const { ctx, page } = await abrir('medico', 'index.html', 'celular', { db: AVANCE, espera: 1500, rm: true });
    await page.waitForSelector('#vh-carga', { state: 'attached', timeout: 6000 });
    const n = await page.evaluate(() => document.getAnimations().filter(a => a.playState === 'running').length);
    esperar(n === 0, n + ' animaciones en la vista de carga con reducir movimiento');
    await listo(page, '#app .reco', 8000);
    await ctx.close();
  });

  await prueba('visuales: en el celular el ciclo de los troncos es una lista vertical', async () => {
    const { ctx, page } = await abrir('medico', 'index.html', 'celular', { db: AVANCE });
    await listo(page, '#app .reco');
    const ciclo = () => page.evaluate(() => {
      const r = document.querySelector('.vh-rueda'), ol = r.querySelector('.vh-nodos').getBoundingClientRect();
      const nodos = [...r.querySelectorAll('.vh-nodo')].map(li => { const b = li.getBoundingClientRect(), x = li.firstElementChild, cs = getComputedStyle(x);
        return { x: Math.round(b.left), y: Math.round(b.top), w: b.width, n: li.querySelector('.pt').textContent, t: li.querySelector('.tx b').textContent, s: li.querySelector('.tx small').textContent, op: +cs.opacity, tr: cs.transform }; });
      return { svg: getComputedStyle(r.querySelector('.vh-rueda-svg')).display, centro: getComputedStyle(r.querySelector('.vh-centro')).display, on: r.classList.contains('on'), anchoLista: ol.width, nodos };
    });
    const a = await ciclo();
    esperar(a.svg === 'none' && a.centro === 'none', 'En el celular todavía se ve la rueda');
    esperar(a.nodos.length === 9, 'Faltan troncos: ' + a.nodos.length);
    esperar(a.nodos.map(n => n.n).join(' ') === '01 02 03 04 05 06 07 08 09', 'Números fuera de orden');
    esperar(a.nodos.every(n => n.t && n.s), 'Falta el nombre o el subtítulo de algún tronco');
    esperar(new Set(a.nodos.map(n => n.x)).size === 1, 'Los troncos no están en una sola columna');
    esperar(a.nodos.every((n, i) => !i || n.y > a.nodos[i - 1].y), 'Los troncos no van uno debajo del otro');
    esperar(a.nodos.every(n => n.w >= a.anchoLista - 1), 'Los troncos no ocupan el ancho de la lista');
    /* Misma entrada que la rueda: antes de verse, transparentes y corridos; al entrar, en su lugar. */
    esperar(!a.on && a.nodos.every(n => n.op === 0 && n.tr !== 'none'), 'La lista no espera para entrar');
    await page.evaluate(() => document.querySelector('.vh-rueda').scrollIntoView({ block: 'center' }));
    await page.waitForFunction(() => document.querySelector('.vh-rueda.on'));
    await page.waitForTimeout(2200);
    const b = await ciclo();
    esperar(b.nodos.every(n => n.op === 1 && (n.tr === 'none' || n.tr === 'matrix(1, 0, 0, 1, 0, 0)')), 'La lista no terminó de entrar');
    const tam = await page.evaluate(() => [...document.querySelectorAll('.vh-nodo .tx small')].map(s => parseFloat(getComputedStyle(s).fontSize)));
    esperar(tam.every(t => t >= 14), 'Subtítulos chicos en el celular: ' + tam.join(', '));
    await foto(page, 'ciclo-celular');
    await axe(page, 'ciclo en el celular');
    await sinErrores(page);
    await ctx.close();
    /* En escritorio sigue la rueda. */
    const e = await abrir('medico', 'index.html', 'escritorio', { db: AVANCE });
    await listo(e.page, '#app .reco');
    const d = await e.page.evaluate(() => ({ svg: getComputedStyle(document.querySelector('.vh-rueda-svg')).display, xs: new Set([...document.querySelectorAll('.vh-nodo')].map(li => Math.round(li.getBoundingClientRect().left))).size }));
    esperar(d.svg !== 'none' && d.xs > 3, 'En escritorio no se ve la rueda');
    await e.ctx.close();
  });

  await prueba('visuales: la barra en tinta de la portada cumple AA y las interiores siguen magenta', async () => {
    for (const pantalla of ['escritorio', 'celular']) {
      const { ctx, page } = await abrir('medico', 'index.html', pantalla, { db: AVANCE });
      await listo(page, '#app .reco');
      await page.waitForTimeout(600);
      const r = await page.evaluate(() => {
        const rgb = s => { const m = s.match(/[\d.]+/g).map(Number); return { r: m[0], g: m[1], b: m[2], a: m.length > 3 ? m[3] : 1 }; };
        const sobre = (c, f) => ({ r: c.r * c.a + f.r * (1 - c.a), g: c.g * c.a + f.g * (1 - c.a), b: c.b * c.a + f.b * (1 - c.a), a: 1 });
        const lum = c => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(c.r) + .7152 * f(c.g) + .0722 * f(c.b); };
        const fondo = el => { const capas = []; for (let e = el; e; e = e.parentElement) { const c = rgb(getComputedStyle(e).backgroundColor); if (c.a) capas.push(c); if (c.a === 1) break; } return capas.reverse().reduce((f, c) => sobre(c, f), { r: 255, g: 255, b: 255, a: 1 }); };
        const h = document.querySelector('header.top'), cs = getComputedStyle(h);
        const textos = [...h.querySelectorAll('*')].filter(el => el.offsetParent !== null && [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()));
        const malos = textos.map(el => { const f = fondo(el), c = sobre(rgb(getComputedStyle(el).color), f), L1 = lum(c), L2 = lum(f); const k = (Math.max(L1, L2) + .05) / (Math.min(L1, L2) + .05); return { t: el.textContent.trim().slice(0, 20), k: Math.round(k * 100) / 100 }; }).filter(x => x.k < 4.5);
        return { bg: cs.backgroundColor, linea: cs.boxShadow, textos: textos.length, malos };
      });
      esperar(r.bg === 'rgb(23, 15, 30)', pantalla + ': la barra de la portada no está en tinta: ' + r.bg);
      esperar(/rgb\(212, 51, 128\)/.test(r.linea), pantalla + ': falta la línea magenta: ' + r.linea);
      esperar(r.textos >= 2 && !r.malos.length, pantalla + ': contraste bajo en la barra: ' + JSON.stringify(r.malos));
      await axe(page, 'barra en tinta ' + pantalla);
      for (const [ir, sel] of [[() => abrir('modulo-0'), '.mhead'], [() => verMiEscuela(), '.mhead'], [() => verCertificados(), '#app h1']]) {
        await page.evaluate(ir);
        await listo(page, sel);
        const bg = await page.evaluate(() => getComputedStyle(document.querySelector('header.top')).backgroundColor);
        esperar(bg === 'rgb(212, 51, 128)', pantalla + ': una pantalla interior perdió la barra magenta: ' + bg);
      }
      await page.evaluate(() => home());
      await listo(page, '#app .reco');
      esperar(await page.evaluate(() => getComputedStyle(document.querySelector('header.top')).backgroundColor) === 'rgb(23, 15, 30)', 'Al volver al inicio la barra no vuelve a tinta');
      await sinErrores(page);
      await ctx.close();
    }
  });
};
