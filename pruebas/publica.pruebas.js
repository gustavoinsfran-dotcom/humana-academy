/* Pruebas de la portada pública (sin sesión), diciembre de 2026. Las llama regresion.js. */
const fs = require('fs');
const path = require('path');
const RAIZ = path.join(__dirname, '..');
const MAIL = 'mailto:gustavo.insfran@infinitypharma.com.ar?subject=Humana%20Academy%20para%20instituciones';
const SECCIONES = ['que-es', 'como-funciona', 'escuelas', 'como-se-aprende', 'evaluacion', 'quien', 'validado', 'certificado', 'respaldo', 'instituciones'];
const visible = (page, sel) => page.$eval(sel, el => !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length)).catch(() => false);

module.exports = async function ({ prueba, abrir, listo, foto, axe, sinErrores, sinDesborde, esperar }) {

  for (const pantalla of ['escritorio', 'celular']) {
    await prueba(`portada pública: sin sesión se ve la portada (${pantalla})`, async () => {
      const { ctx, page } = await abrir(null, 'index.html', pantalla);
      await listo(page, '#publica #pub-h1');
      await page.waitForTimeout(900);
      esperar(await page.evaluate(() => document.documentElement.classList.contains('ha-publica')), 'No queda en modo portada');
      esperar(!(await visible(page, '#app')), 'La Academy se ve sin sesión');
      esperar(!(await page.$('#fbgate.on')), 'Se abre el acceso sin pedirlo');
      esperar(/Humana\s*Academy/.test(await page.textContent('#pub-h1')), 'Falta el título');
      for (const id of SECCIONES) esperar(!!(await page.$('#publica #' + id)), 'Falta la sección ' + id);
      esperar(/¿Quién dirige el cuidado de esta persona entre una visita y la siguiente\?/.test(await page.textContent('.pub-hero')), 'Falta la pregunta central en el hero');
      const acc = await page.$$eval('.pub-acc a', as => as.map(a => [a.textContent.trim(), a.getAttribute('href')]));
      esperar(JSON.stringify(acc.map(a => a[0])) === JSON.stringify(['Ingresar', 'Hablemos']), 'Arriba a la derecha: ' + acc.map(a => a[0]).join(', '));
      esperar(acc[1][1] === MAIL, 'Hablemos no abre el correo con el asunto: ' + acc[1][1]);
      esperar(await page.getAttribute('#instituciones a.mh-btn', 'href') === MAIL, 'El botón de instituciones no abre el correo');
      esperar(!(await page.$('#publica form, #publica input')), 'La portada no lleva formularios');
      esperar((await page.$$('#escuelas .pub-esc')).length === 6, 'No son seis escuelas');
      esperar((await page.$$('#escuelas .pub-eico svg')).length === 6, 'Faltan los íconos de las escuelas');
      const txt = await page.textContent('#publica');
      esperar(!/\d+\s*(alumn|estudiant|egresad)|testimonio|\$\s?\d|precio/i.test(txt), 'Hay cifras de alumnos, testimonios o precios');
      esperar(/107 \(SAME\) o 911/.test(txt) && /¿Querés/.test(txt), 'Sin la versión Argentina por defecto');
      await foto(page, 'publica-' + pantalla);
      await sinDesborde(page);
      await axe(page, 'portada pública ' + pantalla);
      await sinErrores(page);
      await ctx.close();
    });
  }

  await prueba('portada pública: título, descripción, imagen para compartir e indexación', async () => {
    const { ctx, page } = await abrir(null, 'index.html');
    await listo(page, '#publica #pub-h1');
    const m = await page.evaluate(() => ({
      t: document.title,
      d: (document.querySelector('meta[name=description]') || {}).content,
      r: (document.querySelector('meta[name=robots]') || {}).content,
      og: (document.querySelector('meta[property="og:image"]') || {}).content,
      ogt: (document.querySelector('meta[property="og:title"]') || {}).content,
      tw: (document.querySelector('meta[name="twitter:card"]') || {}).content,
      can: (document.querySelector('link[rel=canonical]') || {}).href
    }));
    esperar(/Humana Academy/.test(m.t), 'Título: ' + m.t);
    esperar(m.d && m.d.length > 60, 'Sin descripción');
    esperar(/^index/.test(m.r || ''), 'La portada no se indexa: ' + m.r);
    esperar(/^https:\/\/academy\.humanahc\.com\.ar\/og-academy\.png$/.test(m.og || ''), 'og:image: ' + m.og);
    esperar(fs.existsSync(path.join(RAIZ, 'og-academy.png')), 'Falta og-academy.png');
    esperar(!!m.ogt && m.tw === 'summary_large_image', 'Faltan og:title o twitter:card');
    esperar(m.can === 'https://academy.humanahc.com.ar/', 'Canonical: ' + m.can);
    const r = await page.request.get(new URL('robots.txt', page.url()).href).then(x => x.text());
    esperar(/Allow: \/\$/.test(r) && /Disallow: \/\s*$/m.test(r), 'robots.txt no deja solo la portada');
    esperar(/Sitemap:/.test(r) && fs.existsSync(path.join(RAIZ, 'sitemap.xml')), 'Falta el sitemap');
    await ctx.close();
  });

  await prueba('portada pública: las páginas internas siguen con noindex', async () => {
    const internas = fs.readdirSync(RAIZ).filter(f => /\.html$/.test(f) && f !== 'index.html');
    const sin = internas.filter(f => !/<meta name="robots" content="noindex,\s*nofollow">/.test(fs.readFileSync(path.join(RAIZ, f), 'utf8')));
    esperar(!sin.length, 'Sin noindex: ' + sin.join(', '));
  });

  await prueba('portada pública: con sesión entra directo a la Academy', async () => {
    const { ctx, page } = await abrir('alumna', 'index.html');
    esperar(await page.evaluate(() => document.documentElement.classList.contains('ha-sesion')), 'No arranca en modo Academy');
    esperar(!(await visible(page, '#publica')), 'Se ve la portada con sesión');
    await listo(page, '#app .reco');
    esperar(!(await visible(page, '#publica')), 'La portada aparece después de entrar');
    await sinErrores(page);
    await ctx.close();
  });

  await prueba('portada pública: con sesión abierta y sin pista, pasa a la Academy sola', async () => {
    const { ctx, page } = await abrir('alumna', 'index.html', 'escritorio', { sinPista: true });
    await listo(page, '#app .reco');
    esperar(await visible(page, '#app'), 'No se ve la Academy');
    esperar(!(await visible(page, '#publica')), 'Queda la portada');
    esperar(await page.evaluate(() => localStorage.getItem('ha_sesion') === '1'), 'No guarda la pista');
    await sinErrores(page);
    await ctx.close();
  });

  await prueba('portada pública: Ingresar abre el acceso y se puede volver', async () => {
    const { ctx, page } = await abrir(null, 'index.html', 'escritorio', { cuentas: true });
    await listo(page, '#publica #pub-h1');
    await page.waitForTimeout(400);
    await page.click('#pub-ingresar');
    await listo(page, '#fbgate.on input[type=email]');
    esperar(/#ingresar$/.test(page.url()), 'No queda en #ingresar');
    await page.click('#fbPortada');
    await page.waitForFunction(() => !document.querySelector('#fbgate.on'));
    esperar(await visible(page, '#publica'), 'No vuelve a la portada');
    await page.click('#pub-ingresar');
    await listo(page, '#fbgate.on input[type=email]');
    await page.goBack();
    await page.waitForFunction(() => !document.querySelector('#fbgate.on'));
    await page.click('.pub-cta a[href="#ingresar"]');
    await listo(page, '#fbgate.on input[type=email]');
    await page.fill('input[type=email]', 'ana.perez@humanahc.com.ar');
    await page.fill('input[type=password]', 'clave-prueba');
    await page.keyboard.press('Enter');
    await listo(page, '#app .reco');
    esperar(!(await visible(page, '#publica')), 'Después de entrar queda la portada');
    esperar(!/#ingresar/.test(page.url()), 'Queda #ingresar en la dirección');
    await sinErrores(page);
    await ctx.close();
  });

  await prueba('portada pública: al salir vuelve a la portada', async () => {
    const { ctx, page } = await abrir('alumna', 'index.html');
    await listo(page, '#app .reco');
    await page.click('#m-salir-d');
    await page.waitForLoadState('load');
    await listo(page, '#publica #pub-h1');
    esperar(await visible(page, '#publica'), 'No muestra la portada');
    esperar(await page.evaluate(() => !localStorage.getItem('ha_sesion')), 'Queda la pista de sesión');
    await ctx.close();
  });

  for (const url of ['nexo.html', 'cutaquig.html', 'calculadora.html', 'comercial.html', 'archivo.html', 'estudio-academia.html', 'estudio.html']) {
    await prueba(`portada pública: ${url} no se ve sin sesión`, async () => {
      const { ctx, page } = await abrir(null, url);
      await page.waitForTimeout(1500);
      const r = await page.evaluate(() => {
        const pass = [...document.querySelectorAll('input[type=password]')].some(i => i.offsetParent !== null);
        return { url: location.href, pass, pub: !!document.querySelector('html.ha-publica') };
      });
      esperar(r.pass, url + ' sin sesión no pide el acceso (' + r.url + ')');
      esperar(!r.pub, url + ' sin sesión muestra la portada en lugar del acceso');
      await ctx.close();
    });
  }

  await prueba('portada pública: capa por país (España con ha_pais)', async () => {
    const { ctx, page } = await abrir(null, 'index.html', 'escritorio', { ls: { ha_pais: '"es"' } });
    await listo(page, '#publica #pub-h1');
    let t = await page.textContent('#publica');
    esperar(/¿Quieres formar/.test(t) && /llamar al 112/.test(t), 'España no ve su versión');
    esperar(/Fisioterapia/.test(await page.textContent('#pt-kinesiologia')), 'La pestaña no dice Fisioterapia');
    await page.click('#pub-pais');
    t = await page.textContent('#publica');
    esperar(/¿Querés formar/.test(t) && /107 \(SAME\)/.test(t), 'El botón no pasa a la versión Argentina');
    esperar(/España/.test(await page.textContent('#pub-pais')), 'El botón no cambia de texto');
    await ctx.close();
  });

  await prueba('portada pública: demos de tarjetas, perfiles y una pregunta por vez', async () => {
    const { ctx, page } = await abrir(null, 'index.html', 'celular');
    await listo(page, '#publica #pub-h1');
    await page.click('#fc-voltear');
    esperar(await page.getAttribute('#fc-voltear', 'aria-pressed') === 'true', 'La tarjeta no se da vuelta');
    esperar(await page.getAttribute('.fc-dorso', 'aria-hidden') === 'false', 'El dorso queda oculto para lectores');
    await page.click('#fc-sig');
    await page.waitForTimeout(400);
    esperar(/Situación basal/.test(await page.textContent('#fc-t')), 'No pasa al siguiente concepto');
    esperar(await page.getAttribute('#fc-voltear', 'aria-pressed') === 'false', 'El concepto nuevo no empieza de frente');
    await page.click('#pt-cuidadores');
    esperar(await visible(page, '#pp-cuidadores') && !(await visible(page, '#pp-medicos')), 'Las pestañas no cambian');
    await page.focus('#pt-cuidadores'); await page.keyboard.press('ArrowRight');
    esperar(await page.evaluate(() => document.activeElement.id) === 'pt-pacientes', 'Las flechas no recorren las pestañas');
    esperar(!(await visible(page, '#qz-sig')), 'Siguiente se ve antes de responder');
    esperar(await page.$$eval('#qz-ops .qz-op', b => b.map(x => x.textContent).join('|')) === 'El equipo clínico|El paciente|El cuidador', 'El quiz no trae las tres opciones de la Doctrina');
    await page.click('#qz-ops .qz-op >> nth=1');
    esperar(/No es así/.test(await page.textContent('#qz-fb')), 'No corrige la respuesta incorrecta');
    await page.click('#qz-sig'); await page.waitForTimeout(350);
    esperar(!(await visible(page, '#qz-sig')), 'Volver a empezar no reinicia');
    await page.click('#qz-ops .qz-op >> nth=0');
    esperar(/Correcto/.test(await page.textContent('#qz-fb')), 'No marca correcta la del equipo clínico');
    esperar(!/orrador/.test(await page.textContent('#validado')), 'La ficha pública muestra "borrador"');
    esperar(/Versión 1 · noviembre de 2026/.test(await page.textContent('#validado')), 'La ficha no muestra Versión 1');
    await foto(page, 'publica-demos-celular');
    await sinErrores(page);
    await ctx.close();
  });

  await prueba('portada pública: Karina, firma y equipo', async () => {
    const { ctx, page } = await abrir(null, 'index.html');
    await listo(page, '#publica #pub-h1');
    await page.$eval('#quien', el => el.scrollIntoView());
    await page.waitForTimeout(600);
    const img = await page.$eval('#quien img', i => ({ alt: i.alt, ok: i.complete && i.naturalWidth > 0, set: i.getAttribute('srcset') }));
    esperar(img.alt === 'Dra. Karina Ojanguren, Dirección Médica de Humana', 'Texto alternativo: ' + img.alt);
    esperar(img.ok, 'La foto de Karina no carga');
    esperar(/2x/.test(img.set), 'Falta la versión para retina');
    esperar(/Dirección Médica · Humana Health & Care/.test(await page.textContent('#quien figcaption')), 'Falta el cargo');
    /* La frase tiene que estar tal cual en la Doctrina (Módulo 0). */
    const frase = (await page.textContent('.pub-quien-f')).trim();
    const doctrina = JSON.parse(fs.readFileSync(path.join(RAIZ, 'academia-contenido.json'), 'utf8')).docs.find(d => d.id === 'modulo-0').secciones.map(s => s.body).join(' ');
    esperar(doctrina.includes(frase), 'La frase no está tal cual en la Doctrina: ' + frase);
    esperar(/Validado por la Dirección Médica/.test(await page.textContent('#validado .firma')), 'Falta la firma en Contenido validado');
    esperar(await page.$eval('#validado .firma img', i => i.complete && i.naturalWidth > 0), 'El avatar de la firma no carga');
    esperar(await page.$eval('#equipo', s => s.hidden), 'La franja del equipo se ve sin fotos');
    for (const f of ['karina-64', 'karina-128', 'karina-200', 'karina-400']) for (const e of ['webp', 'jpg']) {
      const st = fs.statSync(path.join(RAIZ, 'img/equipo', f + '.' + e));
      esperar(st.size < 40000, f + '.' + e + ' pesa demasiado');
    }
    await page.$eval('#quien', el => el.scrollIntoView());
    await foto(page, 'publica-quien');
    await ctx.close();
  });

  await prueba('portada pública: con reducir movimiento todo queda quieto y visible', async () => {
    const { ctx, page } = await abrir(null, 'index.html', 'escritorio', { rm: true });
    await listo(page, '#publica #pub-h1');
    await page.waitForTimeout(300);
    const r = await page.evaluate(() => ['.pub-mini', '.pub-esc', '.circ li', '.sedes li', '.pub-hola>*', '#quien .pub-quien-p', '.vh-paso'].map(s => {
      const el = document.querySelector(s), cs = getComputedStyle(el);
      return s + ':' + cs.opacity + ':' + cs.transform;
    }));
    const mal = r.filter(x => !/:1:(none|matrix\(1, 0, 0, 1, 0, 0\))$/.test(x));
    esperar(!mal.length, 'Se mueve o no se ve: ' + mal.join(' | '));
    esperar(await page.evaluate(() => { const l = document.querySelector('.mini-lienzo'); return l.classList.contains('e3'); }), 'La miniatura no queda en su estado final');
    await ctx.close();
  });
};
