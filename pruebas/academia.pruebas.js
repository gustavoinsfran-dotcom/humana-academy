/* Pruebas de la nueva Academy (reestructuración, noviembre de 2026). Las llama regresion.js. */
const fs = require('fs');
const path = require('path');

const RAIZ = path.join(__dirname, '..');
const BORR = JSON.parse(fs.readFileSync(path.join(RAIZ, 'academia-contenido.json'), 'utf8')).docs;

/* Base simulada con el material de Karina. estado: 'borrador' | 'publicado'. cambios: {id: {...}} */
function base(estado, cambios) {
  const db = {};
  BORR.forEach(d => {
    const x = JSON.parse(JSON.stringify(d)); delete x.id;
    x.estado = estado || 'borrador';
    if (estado === 'publicado') x.gobernanza = Object.assign({}, x.gobernanza, { revisor: 'Revisión de prueba' });
    Object.assign(x, (cambios || {})[d.id] || {});
    db['academia/' + d.id] = x;
  });
  return db;
}
const leerDB = page => page.evaluate(() => JSON.parse(localStorage.getItem('__mock')).db);

/* Texto visible de un fragmento HTML, en la versión España (el texto de Karina tal cual). */
function textoES(h) {
  return (h || '').replace(/\[\[([^|\]]*)\|([^\]]*)\]\]/g, '$1').replace(/<[^>]+>/g, '\n').replace(/&amp;/g, '&');
}
/* Para tablas y gráficos del PDF, donde las columnas parten las frases: todas las palabras, en orden, dentro de una ventana corta. */
function enOrden(fuente, frase) {
  const pal = frase.split(' ').filter(Boolean);
  let desde = 0;
  while (true) {
    const ini = fuente.indexOf(pal[0], desde); if (ini < 0) return false;
    let pos = ini + pal[0].length, ok = true;
    for (let i = 1; i < pal.length; i++) { const j = fuente.indexOf(pal[i], pos); if (j < 0 || j - ini > frase.length * 4 + 200) { ok = false; break; } pos = j + pal[i].length; }
    if (ok) return true;
    desde = ini + 1;
  }
}
function normal(t) {
  return t.replace(/Intelligen(?!ce)/g, 'Intelligence').replace(/\*\*|\\|`/g, '').replace(/[·•—\-–|›→()]/g, ' ').replace(/\s+/g, ' ').toLowerCase().trim();
}

module.exports = async function ({ prueba, abrir, listo, foto, axe, sinErrores, sinDesborde, esperar }) {

  /* ---------- Fidelidad al material de Karina ---------- */
  await prueba('academia: cada frase cargada existe en el material de Karina', async () => {
    /* Única diferencia con el original, aprobada por Gus (14/12/2026): como en los videos, el 112 pasa a "teléfono de emergencias de tu lugar". */
    const md = fs.readFileSync(path.join(RAIZ, 'docs/karina/material-karina.md'), 'utf8');
    const fuente = normal(md), fuente112 = normal(md.replace(/112 en España/g, 'teléfono de emergencias de tu lugar').replace(/\b112\b/g, 'teléfono de emergencias de tu lugar'));
    const faltan = [];
    const revisar = (t, donde) => textoES(t).split(/\n+/).forEach(linea => {
      linea.split(/(?<=[.:;?])\s+/).forEach(fr => {
        const n = normal(fr).replace(/^\d+\.\s*/, '');
        if (n.length < 12) return;
        if (fuente.indexOf(n) < 0 && !enOrden(fuente, n) && fuente112.indexOf(n) < 0 && !enOrden(fuente112, n)) faltan.push(donde + ': ' + fr.slice(0, 90));
      });
    });
    BORR.forEach(d => {
      ['t', 'sub', 'lead'].forEach(k => revisar(d[k], d.id + '.' + k));
      (d.secciones || []).forEach(s => revisar(s.body, d.id + '/' + s.id));
      Object.entries(d.versiones || {}).forEach(([e, v]) => { revisar(v.lead, d.id + '/' + e); (v.secciones || []).forEach(s => revisar(s.body, d.id + '/' + e + '/' + s.id)); (v.reflexion || []).forEach(q => revisar(q, d.id + '/' + e + '/reflexion')); });
    });
    esperar(!faltan.length, faltan.length + ' frases no están en el original:\n  ' + faltan.slice(0, 12).join('\n  '));
  });
  await prueba('academia: todo el material sale publicado, completo y con gobernanza', async () => {
    esperar(BORR.every(d => (d.estado === 'publicado' || d.id === 'patologia-insuficiencia-cardiaca') && d.base === true), 'Hay contenido que no sale publicado');
    esperar(BORR.filter(d => d.estado === 'archivado').map(d => d.id).join() === 'patologia-insuficiencia-cardiaca', 'Solo el piloto anterior de IC va archivado');
    esperar(BORR.every(d => d.gobernanza.revisor && d.gobernanza.version && d.gobernanza.fecha), 'Falta revisor, versión o fecha');
    const tipo = t => BORR.filter(d => d.tipo === t).length;
    esperar(tipo('tronco') === 9, 'No están los nueve troncos');
    esperar(tipo('escuela') === 6, 'No están las seis escuelas');
    esperar(tipo('unidad') === 40, 'No están las 40 unidades del Índice: ' + tipo('unidad'));
    const t = BORR.find(d => d.id === 'tronco-01');
    esperar(Object.keys(t.versiones).length === 6, 'El tronco 01 no tiene seis versiones');
    const ic = BORR.find(d => d.id === 'patologia-insuficiencia-cardiaca');
    esperar(ic && Object.keys(ic.versiones).length === 6, 'El piloto IC archivado perdió sus seis versiones');
    const m0 = BORR.find(d => d.id === 'modulo-0');
    esperar(m0.secciones.length === 11, 'La Doctrina no tiene sus diez partes y la Carta Magna');
    esperar(BORR.every(d => d.gobernanza && d.gobernanza.autor), 'Falta la ficha de gobernanza');
  });

  /* ---------- Publicado sin pasar por el Estudio ---------- */
  await prueba('academia: el material se ve publicado sin traerlo a la base', async () => {
    const { ctx, page } = await abrir('alumna', 'index.html', 'escritorio');
    await listo(page, '.paso.m0');
    esperar(!/preparación/i.test(await page.textContent('#app')), 'Muestra "en preparación" con el material publicado');
    esperar(!(await page.$('#m-administracion-d')) && !/Ver como alumna|Ver borradores|Vista previa/.test(await page.innerText('body')), 'Una alumna ve Administración o la vista previa');
    await page.click('.paso.m0 h3 button');
    await listo(page, '.ac-sec');
    esperar(/Pregunta central/.test(await page.textContent('#app')), 'No se ve la Doctrina');
    esperar(/Revisor clínico[\s\S]*Karina Ojanguren/i.test(await page.textContent('#app')), 'La ficha no muestra el revisor');
    await foto(page, 'academia-doctrina-alumna');
    await sinErrores(page);
    await ctx.close();
  });
  await prueba('academia: lo archivado o vuelto a borrador en el Estudio deja de verse', async () => {
    const db = base('publicado', { 'modulo-0': { estado: 'archivado' }, 'tronco-01': { estado: 'borrador' } });
    db['users/alumna'] = { academia: { ok: { 'modulo-0': true }, scores: {} } };
    const { ctx, page } = await abrir('alumna', 'index.html', 'escritorio', { db });
    await listo(page, '#app h1');
    esperar(await page.evaluate(() => doc('modulo-0') === null && doc('tronco-01') === null && !!doc('tronco-02')), 'Lo archivado o en borrador sigue visible');
    await sinErrores(page);
    await ctx.close();
  });
  await prueba('academia: un borrador nuevo del Estudio no le llega a una alumna', async () => {
    const db = { 'academia/patologia-epoc': { t: 'EPOC borrador de prueba', tipo: 'patologia', modulo: 3, area: 'Respiratoria', estado: 'borrador', secciones: [], gobernanza: {} } };
    db['users/alumna'] = { academia: { ok: { 'modulo-0': true }, scores: {} } };
    const { ctx, page } = await abrir('alumna', 'index.html', 'escritorio', { db });
    await listo(page, '.paso.m0');
    await page.evaluate(() => verModulo(3));
    await listo(page, '.mhead h1');
    esperar(!/EPOC borrador de prueba/.test(await page.content()), 'Se filtró un borrador');
    const negado = await page.evaluate(() => firebase.firestore().collection('academia').get().then(() => false, e => e.code === 'permission-denied'));
    esperar(negado, 'Una alumna pudo leer toda la colección');
    await sinErrores(page);
    await ctx.close();
  });

  /* ---------- Vista previa de la editora ---------- */
  for (const pantalla of ['escritorio', 'celular']) {
    await prueba(`academia: la editora ve los borradores en vista previa (${pantalla})`, async () => {
      const { ctx, page } = await abrir('editora', 'index.html', pantalla, { db: base('borrador') });
      await listo(page, '.paso.m0');
      esperar(await page.evaluate(() => previa()), 'La editora no está en vista previa');
      esperar(!/Ver como alumna|Ver borradores/.test(await page.textContent('#app')), 'La vista previa sigue en la vista general');
      await foto(page, 'academia-inicio-editora-' + pantalla);
      await sinDesborde(page);
      await page.click('.paso.m0 h3 button');
      await listo(page, '.ac-sec');
      esperar(/Pregunta central/.test(await page.textContent('#app')), 'No se ve la Doctrina');
      await page.click('#f_nucleo');
      const secs = await page.$$eval('.ac-sec h2', hs => hs.map(h => h.textContent));
      esperar(secs.some(s => /Principios/.test(s)) && !secs.some(s => /Conceptos clave/.test(s)), 'El filtro del núcleo no funciona');
      await foto(page, 'academia-doctrina-' + pantalla);
      await sinDesborde(page);
      await axe(page, 'Doctrina');
      await page.evaluate(() => verAdministracion());
      await page.click('#adm-alumna');
      await page.evaluate(() => home());
      esperar(/preparación/i.test(await page.textContent('#app')), '"Ver como alumna" muestra borradores');
      await sinErrores(page);
      await ctx.close();
    });
  }
  await prueba('academia: la editora recorre los seis módulos sin errores', async () => {
    const { ctx, page } = await abrir('editora', 'index.html', 'escritorio', { db: base('borrador') });
    await listo(page, '.paso.m0');
    for (const n of [1, 2, 3, 4, 5]) {
      await page.evaluate(n => verModulo(n), n);
      await listo(page, '.mhead h1');
      await foto(page, 'academia-modulo-' + n);
      await axe(page, 'módulo ' + n);
    }
    await page.evaluate(() => verModulo(3));
    const prox = await page.$$eval('.ac-card.prox', x => x.length);
    esperar(prox >= 40, 'El catálogo no muestra las patologías próximas: ' + prox);
    await page.evaluate(() => abrir('tronco-05'));
    await listo(page, '.ac-tabs');
    await page.click('#tab_cuidadores');
    esperar(/Identificar pequeñas señales/.test(await page.textContent('.ac-ver')), 'No cambia a la versión de cuidadores');
    await page.evaluate(() => abrir('escuela-enfermeria'));
    await listo(page, '.ac-lista');
    esperar((await page.$$('.ac-lista li')).length >= 8, 'La escuela no lista sus unidades');
    await page.evaluate(() => abrir('escuela-coordinacion'));
    await listo(page, '.ac-lista');
    esperar(/Recibir y escalar alertas/.test(await page.textContent('#app')), 'Coordinación no muestra sus troncos');
    await sinErrores(page);
    await ctx.close();
  });

  /* ---------- Publicado: alumna, Módulo 0 obligatorio, escuela ---------- */
  await prueba('academia: el Módulo 0 se completa antes que el resto', async () => {
    const { ctx, page } = await abrir('alumna', 'index.html', 'celular');
    await listo(page, '.paso.m0');
    esperar(/asigna la administración/.test(await page.textContent('#app')), 'Sin escuela no lo indica');
    esperar((await page.$$('.paso h3 button[aria-disabled=true]')).length === 5, 'Los módulos 1 a 5 no están bloqueados');
    await foto(page, 'academia-inicio-alumna-celular');
    await sinDesborde(page);
    await page.click('.paso.m0 h3 button');
    await listo(page, '.ac-sec');
    await page.click('text=Leí el núcleo de la Doctrina');
    await page.waitForTimeout(300);
    const db = await leerDB(page);
    esperar(db['users/alumna'].academia && db['users/alumna'].academia.ok['modulo-0'], 'No se guardó el Módulo 0');
    await page.evaluate(() => home());
    esperar((await page.$$('.paso h3 button[aria-disabled=true]')).length === 0, 'Siguen bloqueados después del Módulo 0');
    await page.evaluate(() => verModulo(2));
    esperar(/no tenés escuela/i.test(await page.textContent('#app')), 'No explica que falta la escuela');
    await axe(page, 'módulo 2 sin escuela');
    await sinErrores(page);
    await ctx.close();
  });
  await prueba('academia: un médico ve su parte del curso de insuficiencia cardíaca y el piloto anterior ya no', async () => {
    const db = {};
    db['users/medico'] = { academia: { ok: { 'modulo-0': true }, scores: {} } };
    const { ctx, page } = await abrir('medico', 'index.html', 'escritorio', { db });
    await listo(page, '.paso.m0');
    esperar(await page.evaluate(() => doc('patologia-insuficiencia-cardiaca') === null), 'El piloto archivado sigue visible');
    await page.evaluate(() => abrir('escuela-medicos'));
    await listo(page, '.ac-lista');
    esperar(/visión 360°/.test(await page.textContent('#app')), 'No están las unidades del Índice');
    await page.click('text=Curso de insuficiencia cardíaca para este perfil');
    await listo(page, '.ic-curso');
    esperar(/^Tu parte/.test(await page.textContent('#s_que-significa-para-cada-persona .ic-pf.mio')), 'No ve primero su parte');
    esperar(!(await page.$('.ac-tabs')), 'Un alumno no debería ver las otras escuelas');
    await foto(page, 'academia-ic-medico');
    await axe(page, 'curso IC');
    await sinErrores(page);
    await ctx.close();
  });

  /* ---------- Evaluación con error crítico ---------- */
  await prueba('academia: una pregunta crítica fallada no aprueba aunque la nota alcance', async () => {
    const quiz = [
      { q: 'Pregunta de prueba A', o: ['Uno', 'Dos'], c: 0, e: 'Prueba', critica: false },
      { q: 'Pregunta de prueba B', o: ['Uno', 'Dos'], c: 0, e: 'Prueba', critica: true }
    ];
    const db = base('publicado', { 'tronco-01': { quiz, umbral: 50 } });
    db['users/medico'] = { academia: { ok: { 'modulo-0': true }, scores: {} } };
    const { ctx, page } = await abrir('medico', 'index.html', 'escritorio', { db });
    await listo(page, '.paso.m0');
    await page.evaluate(() => abrir('tronco-01'));
    await listo(page, '#quiz .opt');
    await page.click('#o_0_0'); await page.click('#o_1_1');
    await page.click('#btnCorr');
    await listo(page, '#crit.show');
    esperar(/Error crítico/.test(await page.textContent('#crit')), 'No avisa el error crítico');
    esperar(/No aprobada/.test(await page.textContent('#score')), 'Aprobó con un error crítico');
    const u = (await leerDB(page))['users/medico'].academia;
    esperar(u.scores['tronco-01'] === 50 && !u.ok['tronco-01'], 'Guardó como aprobada: ' + JSON.stringify(u));
    const r = await page.evaluate(() => [HA_AC.corregir([{ c: 0, critica: true }, { c: 1 }], { 0: 0, 1: 1 }, 60).aprobado, HA_AC.corregir([{ c: 0 }], {}, 60).aprobado]);
    esperar(r[0] === true && r[1] === false, 'HA_AC.corregir falla: ' + r);
    await axe(page, 'evaluación');
    await sinErrores(page);
    await ctx.close();
  });

  /* ---------- Capa por país ---------- */
  await prueba('academia: España ve el texto de Karina y Argentina su léxico', async () => {
    const db = base('publicado');
    db['users/espana'] = { academia: { ok: { 'modulo-0': true }, scores: {} } };
    db['users/alumna'] = { academia: { ok: { 'modulo-0': true }, scores: {} } };
    let { ctx, page } = await abrir('espana', 'index.html', 'escritorio', { db });
    await listo(page, '.paso.m0');
    await page.evaluate(() => abrir('curso-insuficiencia-cardiaca'));
    await listo(page, '.ac-sec');
    let t = await page.textContent('#app');
    esperar(/se llama al teléfono de emergencias de tu lugar sin esperar/.test(t) && /patata/.test(t) && !/SAME|\b112\b/.test(t), 'España no ve el teléfono de emergencias o su léxico');
    esperar(await page.evaluate(() => document.documentElement.lang) === 'es-ES', 'lang no es es-ES');
    await ctx.close();
    ({ ctx, page } = await abrir('alumna', 'index.html', 'escritorio', { db }));
    await listo(page, '.paso.m0');
    await page.evaluate(() => abrir('curso-insuficiencia-cardiaca'));
    await listo(page, '.ac-sec');
    t = await page.textContent('#app');
    esperar(/se llama al teléfono de emergencias de tu lugar sin esperar/.test(t) && !/SAME|\b112\b/.test(t), 'Argentina no ve el teléfono de emergencias de tu lugar');
    esperar(/con papa y verduras/.test(t), 'Argentina no ve "papa"');
    await page.click('#paisbtn');
    await page.waitForTimeout(200);
    esperar(/con patata y verduras/.test(await page.textContent('#app')), 'El botón no cambia a España');
    esperar(await page.evaluate(() => JSON.parse(localStorage.getItem('ha_pais'))) === 'es', 'No guarda ha_pais');
    await sinErrores(page);
    await ctx.close();
  });
  await prueba('pais.js: sugerencias y marcas del glosario', async () => {
    const { ctx, page } = await abrir('editora', '404.html');
    await page.addScriptTag({ url: 'pais.js' });
    const r = await page.evaluate(() => [
      HA_PAIS.marcar('<p>Requiere ingreso. Ver [[ingreso|internación]].</p>', 'ingreso', 'internación'),
      HA_PAIS.sugerencias('<p>Llamar al 112. Sin ingresos.</p>').map(s => s.es).join(','),
      HA_PAIS.L('a [[x|y]] b', 'ar')
    ]);
    esperar(r[0] === '<p>Requiere [[ingreso|internación]]. Ver [[ingreso|internación]].</p>', 'marcar: ' + r[0]);
    esperar(r[1] === 'ingresos,112', 'sugerencias: ' + r[1]);
    esperar(r[2] === 'a y b', 'L: ' + r[2]);
    await ctx.close();
  });

  /* ---------- Estudio de la nueva Academy ---------- */
  await prueba('estudio-academia: una alumna no entra', async () => {
    const { ctx, page } = await abrir('alumna', 'estudio-academia.html');
    await page.waitForURL(/index\.html/, { timeout: 6000 });
    await ctx.close();
  });
  for (const pantalla of ['escritorio', 'celular']) {
    await prueba(`estudio-academia: la editora importa, edita y publica con gobernanza (${pantalla})`, async () => {
      const { ctx, page } = await abrir('editora', 'estudio-academia.html', pantalla);
      await listo(page, '#principal');
      await foto(page, 'estudio-academia-vacio-' + pantalla);
      await page.click('aside >> text=Traer el material de Karina');
      await page.waitForFunction(() => document.querySelectorAll('aside .it').length > 50, null, { timeout: 8000 });
      let db = await leerDB(page);
      const ac = Object.keys(db).filter(k => /^academia\/[^/]+$/.test(k));
      esperar(ac.length === 62, 'Importó ' + ac.length + ' documentos');
      esperar(ac.every(k => (db[k].estado === 'publicado' || k === 'academia/patologia-insuficiencia-cardiaca') && db[k].base === true), 'Trajo algo que no está publicado');
      esperar(db['academia/patologia-insuficiencia-cardiaca'].estado === 'archivado', 'El piloto anterior no llega archivado al Estudio');
      await page.evaluate(() => abrirDoc('curso-insuficiencia-cardiaca'));
      await listo(page, '#fT');
      await foto(page, 'estudio-academia-ic-' + pantalla);
      await sinDesborde(page);
      await axe(page, 'Estudio nueva Academy');
      await page.click('text=Agregar pregunta');
      await page.fill('#q_quiz0', 'Pregunta de prueba');
      await page.fill('[data-r="quiz.0.o.0"]', 'Correcta');
      await page.fill('[data-r="quiz.0.o.1"]', 'Incorrecta');
      await page.check('#c_quiz0_0');
      await page.check('.q .chk input');
      await page.click('.bar >> text=Volver a borrador');
      await page.waitForFunction(() => /borrador/.test(document.querySelector('main h1').textContent), null, { timeout: 6000 });
      await page.evaluate(() => abrirDoc('curso-insuficiencia-cardiaca'));
      await listo(page, '#gR');
      await page.fill('#gR', '');
      await page.click('.bar >> text=Publicar');
      await listo(page, '.prob');
      esperar(/revisor clínico/.test(await page.textContent('.prob')), 'Publicó sin revisor clínico');
      await page.fill('#gR', 'Revisión de prueba');
      await page.click('.bar >> text=Publicar');
      await page.waitForFunction(() => /publicado/.test(document.querySelector('main h1').textContent), null, { timeout: 6000 });
      db = await leerDB(page);
      const ic = db['academia/curso-insuficiencia-cardiaca'];
      esperar(ic.estado === 'publicado' && ic.quiz[0].critica === true && ic.quiz[0].c === 0, 'No guardó bien: ' + JSON.stringify(ic.quiz));
      esperar(ic.curso === true && ic.evaluacion && ic.evaluacion.comunes.length === 3 && ic.secciones.filter(x => x.forma === 'leccion').length === 5 && ic.secciones.some(x => x.roles), 'Al guardar en el Estudio se pierde la forma del curso');
      esperar(Object.keys(db).some(k => k.startsWith('academia/curso-insuficiencia-cardiaca/versiones/')), 'No dejó versión anterior');
      await page.click('.bar >> text=Volver a borrador');
      await page.waitForFunction(() => /borrador/.test(document.querySelector('main h1').textContent), null, { timeout: 6000 });
      await page.click('.bar >> text=Archivar');
      await page.waitForFunction(() => /archivado/.test(document.querySelector('main h1').textContent), null, { timeout: 6000 });
      db = await leerDB(page);
      esperar(db['academia/curso-insuficiencia-cardiaca'], 'Se borró en lugar de archivarse');
      await sinErrores(page);
      await ctx.close();
    });
  }
  await prueba('estudio-academia: publicar todos los borradores completos de una vez', async () => {
    const db = base('publicado', { 'tronco-01': { estado: 'borrador' }, 'tronco-02': { estado: 'borrador' }, 'tronco-03': { estado: 'borrador', gobernanza: { autor: 'x', revisor: '', version: 'v1', fecha: '2026-11' } } });
    const { ctx, page } = await abrir('editora', 'estudio-academia.html', 'escritorio', { db });
    await listo(page, 'aside .it');
    await page.click('aside >> text=Publicar todos los borradores (3)');
    await page.waitForFunction(() => !/Publicar todos los borradores \(3\)/.test(document.querySelector('aside').textContent), null, { timeout: 6000 });
    const d = await leerDB(page);
    esperar(d['academia/tronco-01'].estado === 'publicado' && d['academia/tronco-02'].estado === 'publicado', 'No publicó los completos');
    esperar(d['academia/tronco-03'].estado === 'borrador', 'Publicó uno sin revisor');
    esperar(Object.keys(d).some(k => k.startsWith('academia/tronco-01/versiones/')), 'No dejó la versión anterior');
    esperar(/Publicar todos los borradores \(1\)/.test(await page.textContent('aside')), 'No muestra el que quedó en borrador');
    await sinErrores(page);
    await ctx.close();
  });
  await prueba('estudio-academia: plantillas de unidad y de patología', async () => {
    const { ctx, page } = await abrir('editora', 'estudio-academia.html');
    await listo(page, '#principal');
    page.removeAllListeners('dialog');
    const respuestas = ['EPOC'];
    page.on('dialog', d => d.type() === 'prompt' ? d.accept(respuestas.shift()) : d.accept());
    await page.click('aside >> text=Nueva patología');
    await listo(page, '#fT');
    const secs = await page.$$eval('.sec input[data-r$=".t"]', x => x.map(i => i.value));
    esperar(secs.length === 10 && /Definición y alcance/.test(secs[0]) && /reevaluación/.test(secs[9]), 'La plantilla de patología no tiene los 10 apartados');
    const db = await leerDB(page);
    esperar(db['academia/patologia-epoc'] && db['academia/patologia-epoc'].area === 'Respiratoria', 'No usa la ficha del catálogo');
    respuestas.push('Unidad de prueba', 'coordinacion');
    await page.click('aside >> text=Nueva unidad');
    await page.waitForFunction(() => /Unidad de prueba/.test(document.querySelector('main h1').textContent), null, { timeout: 6000 });
    const pasos = await page.$$eval('.sec input[data-r$=".t"]', x => x.map(i => i.value).join('|'));
    esperar(/Aprender/.test(pasos) && /Comprobar/.test(pasos) && /Bibliografía/.test(pasos), 'La plantilla de unidad no tiene los cinco pasos');
    await sinErrores(page);
    await ctx.close();
  });

  /* ---------- Escuela por usuario ---------- */
  await prueba('admin: asigna la escuela y una alumna no puede cambiársela', async () => {
    let { ctx, page } = await abrir('admin', 'index.html');
    await listo(page, '#app .reco');
    esperar(await page.$('#m-administracion-d'), 'Falta Administración para administradores');
    await page.evaluate(() => showAdmin());
    await listo(page, '#esc_alumna');
    await page.selectOption('#esc_alumna', 'enfermeria');
    await page.waitForTimeout(300);
    const db = await leerDB(page);
    esperar(db['users/alumna'].escuela === 'enfermeria', 'No se guardó la escuela');
    await foto(page, 'admin-escuelas');
    await axe(page, 'panel con escuelas');
    await sinErrores(page);
    await ctx.close();
    ({ ctx, page } = await abrir('alumna', 'index.html'));
    await listo(page, '#app .reco');
    esperar(!(await page.$('#m-administracion-d')), 'Una alumna ve Administración');
    esperar(!(await page.$('a[href="estudio-academia.html"], a[href="estudio.html"]')), 'Una alumna ve el enlace al Estudio');
    const negado = await page.evaluate(() => firebase.firestore().collection('users').doc('alumna').set({ escuela: 'medicos' }, { merge: true }).then(() => false, e => e.code === 'permission-denied'));
    esperar(negado, 'La alumna pudo asignarse una escuela');
    await sinErrores(page);
    await ctx.close();
  });
};
