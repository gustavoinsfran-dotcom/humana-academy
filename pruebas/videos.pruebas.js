/* Pruebas de los videos de la Academy (diciembre de 2026). Las llama regresion.js.
   Los videos van en videos/ (720p, H.264, inicio rápido) y se ubican según videos.js. */
const fs = require('fs');
const path = require('path');

const RAIZ = path.join(__dirname, '..');
const conM0 = (uid, extra) => { const db = {}; db['users/' + uid] = Object.assign({ academia: { ok: { 'modulo-0': true }, scores: {} } }, extra || {}); return db; };
/* Lee el mapa de videos.js sin navegador. */
function mapa() { const w = {}; new Function('window', 'document', fs.readFileSync(path.join(RAIZ, 'videos.js'), 'utf8'))(w, { addEventListener() {} }); return w.HA_VIDEOS; }
const ESCUELAS = ['medicos', 'enfermeria', 'kinesiologia', 'cuidadores', 'pacientes', 'coordinacion'];

module.exports = async function ({ prueba, abrir, listo, foto, axe, sinErrores, sinDesborde, esperar }) {

  await prueba('videos: los 14 archivos existen, livianos y listos para la web', async () => {
    const V = mapa();
    esperar(Object.keys(V).length === 14, 'No son 14 videos: ' + Object.keys(V).length);
    let total = 0;
    Object.values(V).forEach(v => {
      const mp4 = path.join(RAIZ, 'videos', v.f + '.mp4'), jpg = path.join(RAIZ, 'videos', v.f + '.jpg');
      esperar(fs.existsSync(mp4) && fs.existsSync(jpg), 'Falta ' + v.f + ' (.mp4 o .jpg)');
      const b = fs.statSync(mp4).size; total += b;
      esperar(b < 40 * 1024 * 1024, v.f + ' pesa más de 40 MB');
      esperar(fs.statSync(jpg).size < 300 * 1024, 'La portada de ' + v.f + ' pesa más de 300 KB');
      /* Inicio rápido: el índice (moov) va antes de los datos (mdat), así arranca sin bajar todo. */
      const cab = fs.readFileSync(mp4).subarray(0, 4 * 1024 * 1024).toString('latin1');
      esperar(cab.indexOf('moov') >= 0 && cab.indexOf('moov') < cab.indexOf('mdat'), v.f + ' no tiene inicio rápido');
      esperar(!/_/.test(v.f) && !/_/.test(v.t), 'Guion bajo en ' + v.f);
    });
    esperar(total < 200 * 1024 * 1024, 'Los videos suman más de 200 MB');
  });

  /* Decisión de Gus (14/12/2026): el teléfono de emergencias es neutral, igual para todos, como en los videos. */
  await prueba('emergencias: ningún texto dice 112 ni 107 (SAME) o 911', async () => {
    const txt = ['academia-contenido.json', 'index.html'].map(x => fs.readFileSync(path.join(RAIZ, x), 'utf8')).join(' ').replace(/<[^>]+>/g, ' ');
    const m = txt.match(/.{0,50}(\b112\b|SAME\)).{0,30}/g) || [];
    esperar(!m.filter(x => !/1120px|\d112|112\d/.test(x)).length, 'Todavía dice 112 o SAME: ' + m.slice(0, 3).join(' | '));
  });

  await prueba('videos: el service worker no los guarda en caché', async () => {
    const sw = fs.readFileSync(path.join(RAIZ, 'sw.js'), 'utf8');
    esperar(/\\\.mp4/.test(sw) && sw.indexOf('mp4') < sw.indexOf('respondWith'), 'sw.js no deja pasar los .mp4 a la red');
  });

  for (const pantalla of ['escritorio', 'celular']) {
    await prueba('videos: portada pública con "Qué es Humana" (' + pantalla + ')', async () => {
      const { ctx, page } = await abrir(null, 'index.html', pantalla);
      await listo(page, '#publica #pub-h1');
      const v = page.locator('#video .ha-video video');
      esperar(await v.count() === 1, 'La portada no tiene el video');
      esperar(await v.getAttribute('playsinline') !== null && await v.getAttribute('preload') === 'none', 'El video no está preparado para celular');
      /* Carga real: la portada se ve y el video tiene la duración esperada. */
      await page.locator('#video').scrollIntoViewIfNeeded();
      const dur = await page.evaluate(() => new Promise(r => { const x = document.querySelector('#video video'); x.addEventListener('loadedmetadata', () => r(x.duration), { once: true }); x.addEventListener('error', () => r(-1), { once: true }); x.preload = 'metadata'; x.load(); setTimeout(() => r(-2), 8000); }));
      esperar(dur > 270 && dur < 285, 'El video de la portada no carga (duración ' + dur + ')');
      await page.waitForTimeout(300);
      await foto(page, 'videos-portada-' + pantalla);
      await sinDesborde(page);
      await axe(page, 'portada con video (' + pantalla + ')');
      /* El navegador corta y vuelve a pedir el video por partes: eso no es un error. */
      page.__errores = page.__errores.filter(e => !/^request: .*\/videos\/.*\.mp4$/.test(e));
      await sinErrores(page);
      await ctx.close();
    });
  }

  await prueba('videos: bienvenida en el inicio de la Academy', async () => {
    const { ctx, page } = await abrir('medico', 'index.html', 'celular', { db: conM0('medico') });
    await listo(page, '.paso.m0');
    esperar(await page.locator('.vh-bienv .ha-video[data-video="bienvenida"] video').count() === 1, 'Falta el video de bienvenida en el inicio');
    esperar(await page.evaluate(() => { const b = document.querySelector('.vh-bienv'), r = document.querySelector('.vh-pasos'); return !!(b && r && (r.compareDocumentPosition(b) & 4)); }), 'La bienvenida no va después del recorrido');
    await page.locator('.vh-bienv').scrollIntoViewIfNeeded();
    await foto(page, 'videos-bienvenida-celular');
    await sinDesborde(page);
    await sinErrores(page);
    await ctx.close();
  });

  await prueba('videos: cada escuela tiene su video arriba', async () => {
    const { ctx, page } = await abrir('editora', 'index.html', 'escritorio');
    await listo(page, '#app h1');
    for (const e of ESCUELAS) {
      await page.evaluate(id => abrir(id), 'escuela-' + e);
      await page.waitForTimeout(120);
      const ok = await page.evaluate(id => { const f = document.querySelector('.reading > .ha-video[data-video="' + id + '"]'); return !!f && f === document.querySelector('.reading').querySelector('.ha-video, .content, article'); }, 'escuela-' + e);
      esperar(ok, 'La escuela ' + e + ' no tiene su video arriba');
    }
    await foto(page, 'videos-escuela-coordinacion');
    await sinErrores(page);
    await ctx.close();
  });

  await prueba('videos: "Mi escuela" muestra el video aunque la escuela siga bloqueada', async () => {
    const { ctx, page } = await abrir('cuidadora', 'index.html', 'celular');
    await listo(page, '#app h1');
    await page.evaluate(() => verMiEscuela());
    await page.waitForTimeout(150);
    esperar(await page.locator('.ha-video[data-video="escuela-cuidadores"]').count() === 1, 'Cuidadores no ve su video');
    await sinDesborde(page);
    await sinErrores(page);
    await ctx.close();
  });

  for (const pantalla of ['escritorio', 'celular']) {
    await prueba('videos: curso IC, una por lección y el caso de Carmen (' + pantalla + ')', async () => {
      const { ctx, page } = await abrir('alumna', 'index.html', pantalla, { db: conM0('alumna') });
      await page.waitForSelector('#app h1', { timeout: 6000 });
      await page.evaluate(() => abrir('curso-insuficiencia-cardiaca'));
      await page.waitForSelector('.ic-curso', { timeout: 6000 });
      await page.waitForTimeout(150);
      for (let n = 1; n <= 5; n++) {
        const ok = await page.evaluate(n => { const f = document.querySelector('#leccion-' + n + ' > .ha-video'); return !!f && f.dataset.video === 'ic-leccion-' + n && f.previousElementSibling.classList.contains('ic-lh'); }, n);
        esperar(ok, 'La lección ' + n + ' no tiene su video después del título');
      }
      esperar(await page.evaluate(() => { const f = document.querySelector('[data-forma="carmen"] > .ha-video'); return !!f && f.dataset.video === 'ic-carmen' && f.previousElementSibling.tagName === 'H2'; }), 'El caso de Carmen no tiene su video');
      esperar(await page.locator('.ic-curso .ha-video').count() === 6, 'El curso no tiene 6 videos');
      await page.locator('#leccion-1 .ha-video').scrollIntoViewIfNeeded();
      await foto(page, 'videos-curso-leccion-1-' + pantalla);
      await sinDesborde(page);
      await axe(page, 'curso IC con videos (' + pantalla + ')');
      await sinErrores(page);
      await ctx.close();
    });
  }

  await prueba('videos: suena uno solo a la vez', async () => {
    const { ctx, page } = await abrir('alumna', 'index.html', 'escritorio', { db: conM0('alumna') });
    await page.waitForSelector('#app h1', { timeout: 6000 });
    await page.evaluate(() => abrir('curso-insuficiencia-cardiaca'));
    await page.waitForSelector('.ic-curso .ha-video', { timeout: 6000 });
    const r = await page.evaluate(async () => {
      const [a, b] = document.querySelectorAll('.ic-curso .ha-video video');
      a.muted = b.muted = true;
      await a.play(); await new Promise(x => setTimeout(x, 300));
      await b.play(); await new Promise(x => setTimeout(x, 300));
      return [a.paused, b.paused];
    });
    esperar(r[0] === true && r[1] === false, 'Siguen sonando dos videos: ' + r);
    await ctx.close();
  });
};
