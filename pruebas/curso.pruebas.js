/* Pruebas del curso de insuficiencia cardíaca (material de Karina, diciembre de 2026). Las llama regresion.js. */
const fs = require('fs');
const path = require('path');

const RAIZ = path.join(__dirname, '..');
const DOCS = JSON.parse(fs.readFileSync(path.join(RAIZ, 'academia-contenido.json'), 'utf8')).docs;
const ID = 'curso-insuficiencia-cardiaca';
const CURSO = DOCS.find(d => d.id === ID);
const leerDB = page => page.evaluate(() => JSON.parse(localStorage.getItem('__mock')).db);
const conM0 = (uid, extra) => { const db = {}; db['users/' + uid] = Object.assign({ academia: { ok: { 'modulo-0': true }, scores: {} } }, extra || {}); return db; };
async function abrirCurso(page) {
  await page.waitForSelector('#app h1', { timeout: 6000 });
  await page.evaluate(id => abrir(id), ID);
  await page.waitForSelector('.ic-curso', { timeout: 6000 });
  await page.waitForTimeout(150);
}
/* Texto tal cual del original (versión España): sin marcas ni etiquetas. */
const ES = h => (h || '').replace(/\[\[([^|\]]*)\|([^\]]*)\]\]/g, '$1').replace(/<[^>]+>/g, '');

module.exports = async function ({ prueba, abrir, listo, foto, axe, sinErrores, sinDesborde, esperar }) {

  /* ---------- Carga: completo, tal cual, y el piloto anterior archivado ---------- */
  await prueba('curso IC: el texto es el del original, completo y sin cambios', async () => {
    const { execFileSync } = require('child_process');
    /* El original se lee del .docx (sin guion bajo en el nombre) y se compara párrafo por párrafo. */
    const docx = path.join(RAIZ, 'docs/karina/Humana Academy Insuficiencia Cardiaca.docx');
    esperar(fs.existsSync(docx), 'Falta el original en docs/karina');
    const xml = execFileSync('unzip', ['-p', docx, 'word/document.xml']).toString('utf8');
    const pars = xml.split('</w:p>').map(p => (p.match(/<w:t(?: [^>]*)?>[^<]*<\/w:t>/g) || []).map(t => t.replace(/<[^>]+>/g, '')).join('')
      .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').trim()).filter(Boolean)
      /* Única diferencia con el original, aprobada por Gus (14/12/2026): como en los videos, el 112 pasa a "teléfono de emergencias de tu lugar". */
      .map(p => p.replace(/\b112\b/g, 'teléfono de emergencias de tu lugar'));
    const ev = CURSO.evaluacion;
    const todo = [CURSO.secciones.map(s => ES(s.t) + (s.leccion || s.forma ? '\n' : /^<p>/.test(s.body) && !/^(Dos|La tos)/.test(s.t) ? '. ' : '\n') + ES(s.body.replace(/<\/(p|li|h3)>/g, '\n'))).join('\n'),
      ES(ev.t), ES(ev.intro), ES(ev.situacion), ES(ev.hojaT), ES(ev.puntuacion), ES(ev.rolT), ES(ev.comunesT), ES(ev.situacionT), ES(ev.esperadasT), ES(ev.puntuacionT),
      ev.comunes.map(c => c.n + '. ' + ES(c.q) + '\n' + c.n + '. ' + ES(c.esperada)).join('\n'),
      ev.roles.map(r => ES(r.t) + '. ' + ES(r.q) + '\n' + ES(r.t) + '. ' + ES(r.esperada)).join('\n')].join('\n');
    const plano = todo.replace(/\s+/g, ' ');
    const faltan = pars.filter(p => p !== 'Humana Academy' && p !== 'Insuficiencia cardíaca').filter(p => plano.indexOf(p.replace(/\s+/g, ' ')) < 0);
    esperar(!faltan.length, faltan.length + ' párrafos del original no están tal cual:\n  ' + faltan.slice(0, 8).map(x => x.slice(0, 100)).join('\n  '));
    /* Y nada que no esté en el original (salvo la división en apartados). */
    const sobran = todo.split('\n').map(x => x.trim()).filter(x => x.length > 12).filter(x => !pars.some(p => p.indexOf(x) >= 0) && !pars.some(p => x.indexOf(p) >= 0 && p.length > 12));
    esperar(!sobran.length, 'Texto que no está en el original:\n  ' + sobran.slice(0, 6).join('\n  '));
  });
  await prueba('curso IC: estructura del curso y el piloto anterior archivado, no borrado', async () => {
    const t = CURSO.secciones.map(s => ES(s.t));
    ['Propósito del curso', 'Humana es un equipo vivo', 'La tos en la insuficiencia cardíaca', 'Caso práctico. Cuando a Carmen le falta el aire', 'Práctica final. Comprobar la respuesta', 'Simulación por roles. Un equipo vivo en acción']
      .forEach(x => esperar(t.includes(x), 'Falta ' + x));
    for (let n = 1; n <= 5; n++) esperar(CURSO.secciones.some(s => s.forma === 'leccion' && s.leccion === n), 'Falta la lección ' + n);
    esperar(CURSO.estado === 'publicado' && CURSO.gobernanza.revisor && CURSO.modulo === 3 && CURSO.tipo === 'patologia', 'El curso no sale publicado en Patologías');
    esperar(CURSO.evaluacion.comunes.length === 3 && CURSO.evaluacion.roles.length === 4 && CURSO.evaluacion.comunes[1].critica, 'Evaluación incompleta');
    const viejo = DOCS.find(d => d.id === 'patologia-insuficiencia-cardiaca');
    esperar(viejo && viejo.estado === 'archivado' && Object.keys(viejo.versiones).length === 6 && /Antonio/.test(JSON.stringify(viejo)), 'El piloto anterior no quedó archivado completo');
    esperar(CURSO.archiva === 'patologia-insuficiencia-cardiaca', 'El curso no declara qué archiva');
  });
  await prueba('curso IC: "Humana Intelligen" en toda la Academy y en CLAUDE.md', async () => {
    const mal = ['academia-contenido.json', 'academia-estructura.js', 'CLAUDE.md', 'curso.js', 'estudio-academia.html']
      .filter(f => /Humana Intelligence/.test(fs.readFileSync(path.join(RAIZ, f), 'utf8')));
    esperar(!mal.length, 'Todavía dice "Humana Intelligence" en: ' + mal.join(', '));
    esperar(/Humana Intelligen\b/.test(JSON.stringify(CURSO)), 'El curso no dice Humana Intelligen');
  });

  /* ---------- Se ve: catálogo, lecciones, formato ---------- */
  for (const pantalla of ['escritorio', 'celular']) {
    await prueba(`curso IC: se abre desde Patologías con su formato (${pantalla})`, async () => {
      const { ctx, page } = await abrir('medico', 'index.html', pantalla, { db: conM0('medico') });
      await listo(page, '.paso.m0');
      await page.evaluate(() => verModulo(3));
      await listo(page, '.ac-area');
      const card = page.locator('.ac-card', { hasText: 'Insuficiencia cardíaca' }).first();
      esperar(/Curso completo/.test(await card.textContent()), 'El catálogo no marca el curso');
      await card.click();
      await listo(page, '.ic-curso');
      const t = await page.textContent('#app');
      esperar(/Propósito del curso/.test(t) && /Humana es un equipo vivo/.test(t), 'Falta el propósito o "Humana es un equipo vivo"');
      esperar(await page.locator('.ic-leccion').count() === 5, 'No están las cinco lecciones');
      esperar(await page.locator('.ic-obj').count() === 3, 'Los objetivos "Al terminar…" no están destacados (lecciones 1 a 3)');
      esperar(await page.evaluate(() => [...document.querySelectorAll('.ic-leccion')].every(l => { const r = l.querySelector('.ic-refs'); return !r || l.lastElementChild === r; })), 'Las referencias no van al pie de la lección');
      esperar(await page.locator('.ic-refs a[href^="https://doi.org/10.1093/eurheartj/ehag100"]').count() >= 1, 'La referencia de la guía ESC no tiene enlace');
      esperar(await page.locator('.ic-bur').count() >= 20, 'Las frases «…» no son burbujas');
      esperar(!(await page.locator('.ic-bur', { hasText: 'ligeramente reducida' }).count()), 'Un término citado quedó como burbuja');
      esperar(await page.locator('ul.ic-tarjetas').count() === 3, 'Medicación y observación no son tarjetas: ' + await page.locator('ul.ic-tarjetas').count());
      esperar(/Diuréticos de asa|diuréticos de asa/.test(await page.textContent('ul.ic-tarjetas >> nth=0')), 'La primera tarjeta no es la de medicación');
      esperar(await page.locator('.ic-tl .vh-tl-p.paso').count() === 3, 'Carmen no está en tres escenas');
      esperar(await page.locator('.ic-sim .ic-paso').count() === 4 && await page.locator('.ic-sim .ic-rol.lidera').count() === 4, 'La simulación no tiene cuatro pasos con su rol');
      /* Resaltado y "Lo esencial": la regla del 112 y la de llamar sin esperar. */
      const marcas = await page.$$eval('mark.ic-urg', m => m.map(x => x.textContent));
      esperar(marcas.some(m => /sin esperar/.test(m)) && marcas.filter(m => /teléfono de emergencias de tu lugar/.test(m)).length >= 3, 'Las reglas de urgencia no van resaltadas: ' + marcas.join(' | '));
      esperar(await page.locator('.ic-esencial').count() >= 3, 'Falta el recuadro "Lo esencial"');
      await page.evaluate(() => HA_CURSO.ir('leccion-1'));
      await page.waitForTimeout(500);
      await foto(page, 'curso-ic-leccion-' + pantalla);
      await sinDesborde(page);
      await axe(page, 'curso IC (' + pantalla + ')');
      await sinErrores(page);
      await ctx.close();
    });
  }

  /* ---------- Perfiles por escuela ---------- */
  await prueba('curso IC: cada escuela ve primero su parte y las demás plegadas', async () => {
    const casos = [['medico', null, 'Medicina'], ['cuidadora', null, 'Paciente y cuidador'], ['alumna', 'coordinacion', 'Unidad administrativa hospitalaria'], ['alumna', 'enfermeria', 'Enfermería']];
    for (const [quien, esc, primero] of casos) {
      const db = conM0(quien === 'medico' ? 'medico' : quien === 'cuidadora' ? 'cuidadora' : 'alumna', esc ? { escuela: esc } : {});
      const { ctx, page } = await abrir(quien, 'index.html', 'escritorio', { db });
      await abrirCurso(page);
      const r = await page.evaluate(() => { const ul = document.querySelector('#s_que-significa-para-cada-persona ul.ic-perfiles'); return { pri: ul.children[0].querySelector('strong').textContent, mio: ul.children[0].classList.contains('mio'), plegados: ul.querySelectorAll('details.ic-pf-otro:not([open])').length, total: ul.children.length }; });
      esperar(r.pri.startsWith(primero) && r.mio, `${esc || quien}: primero ve "${r.pri}"`);
      esperar(r.plegados === r.total - 1, `${esc || quien}: las demás no están plegadas (${r.plegados} de ${r.total - 1})`);
      if (quien === 'medico') {
        await page.locator('#s_que-significa-para-cada-persona summary', { hasText: 'Enfermería' }).click();
        esperar(await page.locator('#s_que-significa-para-cada-persona details[open]').count() === 1, 'No se abre otro perfil');
        await page.locator('#s_que-significa-para-cada-persona').scrollIntoViewIfNeeded();
        await page.waitForTimeout(300);
        await foto(page, 'curso-ic-perfiles-medico');
        await axe(page, 'perfiles');
      }
      await sinErrores(page);
      await ctx.close();
    }
    /* Fisioterapia / Kinesiología: todo abierto. */
    const { ctx, page } = await abrir('alumna', 'index.html', 'escritorio', { db: conM0('alumna', { escuela: 'kinesiologia' }) });
    await abrirCurso(page);
    esperar(await page.locator('details.ic-pf-otro').count() === 0 && await page.locator('ul.ic-perfiles').count() >= 6, 'Kinesiología no ve todos los perfiles abiertos');
    await sinErrores(page);
    await ctx.close();
  });

  /* ---------- Evaluación: escrita, autocorrección, pregunta crítica ---------- */
  await prueba('curso IC: evaluación escrita, pregunta 2 crítica y solo se guarda si aprobó', async () => {
    const { ctx, page } = await abrir('medico', 'index.html', 'escritorio', { db: conM0('medico') });
    await abrirCurso(page);
    await page.evaluate(() => HA_CURSO.ir('ic-ev'));
    esperar(/Tu rol: Medicina/.test(await page.textContent('#ic-ev')) && /Si indicás una intervención/.test(await page.textContent('#icq_rol')), 'No le toca la pregunta de Medicina');
    const SECRETO = 'Respuesta privada de prueba 4821';
    for (const id of ['1', '2', '3', 'rol']) await page.fill('#icr_' + id, SECRETO + ' ' + id);
    await page.click('#icEnviar');
    await listo(page, '#ice_2:not([hidden])');
    esperar(/Llamar al teléfono de emergencias de tu lugar de inmediato/.test(await page.textContent('#ice_2')), 'No muestra la respuesta esperada de la hoja de corrección');
    esperar(await page.locator('#ice_2 mark.ic-urg').count() === 1, 'La respuesta de emergencia no va resaltada');
    /* 3 de 4, pero la 2 no coincide: no aprueba. */
    for (const id of ['1', '3', 'rol']) await page.check(`input[name="icc_${id}"][value="si"]`);
    await page.check('input[name="icc_2"][value="no"]');
    await page.click('#icVer');
    await listo(page, '#icCrit.show');
    esperar(/3 de 4 puntos/.test(await page.textContent('#icScore')) && /No aprobada/.test(await page.textContent('#icScore')), 'Aprobó sin la pregunta crítica');
    esperar(/tercera escena/.test(await page.textContent('#icCrit')), 'No propone repasar la tercera escena');
    await page.click('#icRepaso');
    await page.waitForTimeout(400);
    esperar(await page.evaluate(() => { const r = document.getElementById('carmen-escena-3').getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0 && document.activeElement.closest('#carmen-escena-3') !== null; }), 'No lleva a la tercera escena del caso de Carmen');
    await foto(page, 'curso-ic-repaso-escena-3');
    let db = await leerDB(page);
    esperar(!(db['users/medico'].academia.ok || {})[ID], 'Guardó como aprobado');
    /* Repetir y aprobar. */
    await page.evaluate(() => HA_CURSO.ir('ic-ev'));
    await page.click('#icRepetir');
    await listo(page, '#icr_1');
    for (const id of ['1', '2', '3', 'rol']) await page.fill('#icr_' + id, SECRETO + ' ' + id);
    await page.click('#icEnviar');
    for (const id of ['1', '2', 'rol']) await page.check(`input[name="icc_${id}"][value="si"]`);
    await page.check('input[name="icc_3"][value="no"]');
    await page.click('#icVer');
    await listo(page, '#icScore.show');
    esperar(/Aprobada/.test(await page.textContent('#icScore')) && !(await page.isVisible('#icCrit')), 'No aprueba con 3 de 4 y la 2 correcta');
    await page.locator('#icScore').scrollIntoViewIfNeeded();
    await foto(page, 'curso-ic-evaluacion-aprobada');
    await axe(page, 'evaluación del curso');
    db = await leerDB(page);
    esperar(db['users/medico'].academia.ok[ID] === true, 'No guardó el aprobado');
    const todo = JSON.stringify(db) + await page.evaluate(() => JSON.stringify(localStorage) + JSON.stringify(sessionStorage));
    esperar(todo.indexOf(SECRETO) < 0, 'Las respuestas escritas quedaron guardadas');
    await sinErrores(page);
    await ctx.close();
  });
  await prueba('curso IC: la pregunta de rol sale según la escuela', async () => {
    const casos = [['cuidadora', null, 'Paciente o cuidador'], ['alumna', 'enfermeria', 'Enfermería'], ['alumna', 'coordinacion', 'Controlador administrativo'], ['alumna', 'pacientes', 'Paciente o cuidador']];
    for (const [quien, esc, rol] of casos) {
      const { ctx, page } = await abrir(quien, 'index.html', 'escritorio', { db: conM0(quien, esc ? { escuela: esc } : {}) });
      await abrirCurso(page);
      esperar(new RegExp('Tu rol: ' + rol).test(await page.textContent('#ic-ev')), `${esc || quien}: no le toca ${rol}`);
      await ctx.close();
    }
    /* Sin rol propio (kinesiología): elige. */
    const { ctx, page } = await abrir('alumna', 'index.html', 'celular', { db: conM0('alumna', { escuela: 'kinesiologia' }) });
    await abrirCurso(page);
    await page.click('#icEnviar');
    esperar(!(await page.isVisible('#ice_1')), 'Envió sin elegir rol');
    await page.check('input[name=icrol][value=enfermeria]');
    esperar(/Qué información verificarías/.test(await page.textContent('#icRolQ')), 'No aparece la pregunta del rol elegido');
    await page.locator('#ic-ev').scrollIntoViewIfNeeded();
    await foto(page, 'curso-ic-evaluacion-celular');
    await sinDesborde(page);
    await sinErrores(page);
    await ctx.close();
  });

  /* ---------- Ficha imprimible ---------- */
  await prueba('curso IC: la ficha "Cómo estoy cuando estoy bien" se completa e imprime, sin guardarse', async () => {
    const { ctx, page } = await abrir('cuidadora', 'index.html', 'escritorio', { db: conM0('cuidadora') });
    await abrirCurso(page);
    esperar(await page.locator('#ic-ficha input.ic-blank').count() === 8, 'La ficha no tiene sus ocho espacios');
    const DATO = 'Dato de salud 7731';
    await page.fill('#ficha_1', 'la cocina'); await page.fill('#ficha_3', '2'); await page.fill('#ficha_8', DATO);
    await page.evaluate(() => { window.__impreso = 0; window.print = () => { window.__impreso++; }; });
    await page.click('#btnFicha');
    esperar(await page.evaluate(() => window.__impreso) === 1, 'El botón no imprime');
    /* Vista de impresión: solo la ficha, con lo escrito. */
    await page.evaluate(() => document.documentElement.classList.add('ic-imprimir'));
    await page.emulateMedia({ media: 'print' });
    const vis = await page.evaluate(() => ({ ficha: getComputedStyle(document.querySelector('#ic-ficha h3')).visibility, cab: getComputedStyle(document.querySelector('.mhead h1')).visibility, val: document.getElementById('ficha_8').value }));
    esperar(vis.ficha === 'visible' && vis.cab === 'hidden' && vis.val === DATO, 'La impresión no muestra solo la ficha: ' + JSON.stringify(vis));
    await page.pdf({ path: '/tmp/humana-regresion/curso-ic-ficha.pdf', format: 'A4' }).catch(() => {});
    await page.emulateMedia({ media: 'screen' });
    await page.evaluate(() => document.documentElement.classList.remove('ic-imprimir'));
    await page.locator('#ic-ficha').scrollIntoViewIfNeeded();
    await foto(page, 'curso-ic-ficha');
    await axe(page, 'ficha');
    const todo = JSON.stringify(await leerDB(page)) + await page.evaluate(() => JSON.stringify(localStorage) + JSON.stringify(sessionStorage));
    esperar(todo.indexOf(DATO) < 0, 'La ficha quedó guardada');
    await sinErrores(page);
    await ctx.close();
  });

  /* ---------- Capa por país ---------- */
  await prueba('curso IC: España ve el texto tal cual y Argentina solo su léxico', async () => {
    let { ctx, page } = await abrir('espana', 'index.html', 'escritorio', { db: conM0('espana') });
    await abrirCurso(page);
    let t = await page.textContent('#app');
    ['se llama al teléfono de emergencias de tu lugar sin esperar', 'patata', 'la tripa', 'Al tumbarse', 'Responde las tres preguntas', 'Puedes responder', 'toma la tensión y el pulso', 'fíjate si'].forEach(x => esperar(t.indexOf(x) >= 0, 'España no ve: ' + x));
    esperar(!/SAME|\b112\b|papa |panza|Al acostarse o|Respondé|Podés/.test(t), 'España ve léxico de Argentina');
    const dosisES = t.match(/\d+(?:[.,]\d+)? ?(?:mmHg|%|mL|g)\b/g).join('|');
    await ctx.close();
    ({ ctx, page } = await abrir('alumna', 'index.html', 'escritorio', { db: conM0('alumna') }));
    await abrirCurso(page);
    t = await page.textContent('#app');
    ['se llama al teléfono de emergencias de tu lugar sin esperar', 'con papa y verduras', 'la panza', 'Al acostarse', 'Respondé las tres preguntas', 'Podés responder', 'tomá la tensión y el pulso', 'fijate si'].forEach(x => esperar(t.indexOf(x) >= 0, 'Argentina no ve: ' + x));
    esperar(!/\b112\b|patata|tripa|tumbar/.test(t), 'Argentina ve léxico de España');
    esperar(t.match(/\d+(?:[.,]\d+)? ?(?:mmHg|%|mL|g)\b/g).join('|') === dosisES, 'Cambian cifras o dosis entre países');
    esperar(/doi\.org\/10\.1093\/eurheartj\/ehag100/.test(t) && /nice\.org\.uk\/guidance\/ng106/.test(t), 'Cambian las referencias');
    await sinErrores(page);
    await ctx.close();
  });
};
