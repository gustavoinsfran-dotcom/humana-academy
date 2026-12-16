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
      esperar(/Una misma\s*doctrina\.\s*Nueve troncos comunes y seis escuelas\./.test(await page.textContent('#pub-h1')), 'El título no es el principio rector');
      esperar(/Humana Academy/.test(await page.textContent('.pub-hero .mh-kicker')), 'Falta Humana Academy arriba del título');
      esperar(JSON.stringify(await page.$$eval('.pub-cifras .cnt', b => b.map(x => x.getAttribute('data-n')))) === '["6","9","40"]', 'Las cifras no son 6, 9 y 40');
      for (const id of SECCIONES) esperar(!!(await page.$('#publica #' + id)), 'Falta la sección ' + id);
      esperar(/¿Quién dirige el cuidado de esta persona entre una visita y la siguiente\?/.test(await page.textContent('#quien')), 'Falta la pregunta central');
      const acc = await page.$$eval('.pub-acc a', as => as.map(a => [a.textContent.trim(), a.getAttribute('href')]));
      esperar(JSON.stringify(acc.map(a => a[0])) === JSON.stringify(['Ingresar', 'Hablemos']), 'Arriba a la derecha: ' + acc.map(a => a[0]).join(', '));
      esperar(acc[1][1] === MAIL, 'Hablemos no abre el correo con el asunto: ' + acc[1][1]);
      esperar(await page.getAttribute('#instituciones a.mh-btn', 'href') === MAIL, 'El botón de instituciones no abre el correo');
      esperar(!(await page.$('#publica form, #publica input')), 'La portada no lleva formularios');
      esperar((await page.$$('#escuelas .esc3')).length === 6, 'No son seis escuelas');
      esperar((await page.$$('#escuelas .esc3-ico svg')).length === 6, 'Faltan los íconos de las escuelas');
      const txt = await page.textContent('#publica');
      esperar(!/\d+\s*(alumn|estudiant|egresad)|testimonio|\$\s?\d|precio/i.test(txt), 'Hay cifras de alumnos, testimonios o precios');
      esperar(/llamar al teléfono de emergencias de tu lugar/.test(txt) && /¿Querés/.test(txt), 'Sin la versión Argentina por defecto');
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
    esperar(/¿Quieres formar/.test(t) && /llamar al teléfono de emergencias de tu lugar/.test(t) && !/\b112\b/.test(t), 'España no ve su versión');
    esperar(/Fisioterapia/.test(await page.textContent('.ap2-escs')), 'La demo no dice Fisioterapia');
    await page.click('#pub-pais');
    t = await page.textContent('#publica');
    esperar(/¿Querés formar/.test(t) && /llamar al teléfono de emergencias de tu lugar/.test(t) && !/SAME/.test(t), 'El botón no pasa a la versión Argentina');
    esperar(/España/.test(await page.textContent('#pub-pais')), 'El botón no cambia de texto');
    await ctx.close();
  });

  await prueba('portada pública: hero vivo (recorrido, anillos y pregunta), pausa y avance', async () => {
    const { ctx, page } = await abrir(null, 'index.html');
    await listo(page, '#publica #pub-h1');
    await page.waitForTimeout(400);
    esperar(await page.$eval('.hero-disp .esc-ini', e => e.classList.contains('vis')), 'El hero no arranca en el recorrido');
    const k = await page.$eval('.hero-disp .disp', d => parseFloat(getComputedStyle(d).getPropertyValue('--k')));
    esperar(k > .5 && k <= 1.2, 'El dispositivo no se escala: ' + k);
    /* el mouse encima pausa */
    await page.hover('.hero-disp .pant');
    const a = await page.$eval('.hero-disp .pant', p => p.innerHTML);
    await page.waitForTimeout(2600);
    esperar(a === await page.$eval('.hero-disp .pant', p => p.innerHTML), 'Con el mouse encima la demo no se pausa');
    /* cada clic adelanta un paso: recorrido, anillos y la pregunta que responde "Correcto" */
    for (let i = 0; i < 8 && !(await page.$('.hero-disp .esc-qz.s3')); i++) { await page.click('.hero-disp .pant'); await page.waitForTimeout(120); }
    esperar(await page.$$eval('.hero-disp .app-cam li.ll', l => l.length) >= 3, 'Los anillos del recorrido no se llenan');
    esperar(await page.$('.hero-disp .esc-qz.vis.s3'), 'La pregunta no responde');
    esperar(/Correcto\./.test(await page.textContent('.hero-disp .app-fb')), 'Falta "Correcto"');
    esperar(await page.$$eval('.hero-disp .app-ops li', l => l.map(x => x.textContent.trim()).join('|')) === 'El equipo clínico|El paciente|El cuidador', 'Las opciones no son las de la Doctrina');
    await sinErrores(page);
    await ctx.close();
  });

  for (const pantalla of ['escritorio']) {
    await prueba(`portada pública: "Cómo se aprende" queda fija y cada paso cambia la demo (${pantalla})`, async () => {
      const { ctx, page } = await abrir(null, 'index.html', pantalla);
      await listo(page, '#publica #pub-h1');
      const g = await page.evaluate(() => {
        const pi = document.querySelector('.p2-pista'), f = document.querySelector('.p2-fijo');
        return { top: pi.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(f).top), rango: pi.offsetHeight - f.offsetHeight, fijo: parseFloat(getComputedStyle(f).top) };
      });
      const esperado = ['esc-fc', 'esc-tl', 'esc-ap', 'esc-reg', 'esc-cb'];
      for (let i = 0; i < 5; i++) {
        await page.evaluate(y => scrollTo(0, y), Math.round(g.top + g.rango * (i + .5) / 5));
        await page.waitForTimeout(450);
        const st = await page.evaluate(() => ({
          on: [...document.querySelectorAll('.p2-lista > li')].findIndex(l => l.classList.contains('on')),
          cur: [...document.querySelectorAll('.p2-b')].findIndex(b => b.getAttribute('aria-current') === 'step'),
          vis: [...document.querySelectorAll('.p2-disp .esc.vis')].map(e => e.className.split(' ')[1]),
          top: Math.round(document.querySelector('.p2-fijo').getBoundingClientRect().top)
        }));
        esperar(st.on === i && st.cur === i, `Paso ${i + 1}: queda marcado el ${st.on + 1}`);
        esperar(st.vis.length === 1 && st.vis[0] === esperado[i], `Paso ${i + 1}: la demo es ${st.vis.join(',')}`);
        esperar(Math.abs(st.top - g.fijo) <= 1, `Paso ${i + 1}: la sección no queda fija (top ${st.top})`);
        if (i === 0) await foto(page, 'publica-pasos-' + pantalla);
      }
      /* la demo de Comprobar termina en el certificado nuevo */
      for (let i = 0; i < 6 && !(await page.$('.p2-disp .esc-cb.s4')); i++) { await page.click('.p2-disp .pant'); await page.waitForTimeout(120); }
      esperar(await page.$('.p2-disp .esc-cb.s4'), 'Comprobar no llega al certificado');
      /* los botones de los pasos llevan al paso */
      await page.click('.p2-b[data-p="2"]');
      await page.waitForTimeout(1400);
      esperar(await page.$eval('#paso-aplicar', l => l.classList.contains('on')), 'El botón de Aplicar no lleva a Aplicar');
      esperar(/Antonio explica qué ha cambiado/.test(await page.textContent('.ap2-pans')), 'Falta el ejercicio de Pacientes');
      await sinDesborde(page);
      await axe(page, 'cómo se aprende ' + pantalla);
      await sinErrores(page);
      await ctx.close();
    });
  }

  /* feedback de diseño (16/12/2026): en el celular la sección fija parecía trabada. Ya no se fija:
     los pasos avanzan solos con una barra de tiempo y un toque elige el paso. */
  await prueba('portada pública: en el celular "Cómo se aprende" no se fija, avanza sola y se elige con un toque', async () => {
    const { ctx, page } = await abrir(null, 'index.html', 'celular');
    await listo(page, '#publica #pub-h1');
    const g = await page.evaluate(() => ({ pos: getComputedStyle(document.querySelector('.p2-fijo')).position, alto: document.querySelector('.p2-pista').offsetHeight, vh: innerHeight }));
    esperar(g.pos !== 'sticky' && g.alto < g.vh * 2, 'La sección sigue fija en el celular: ' + g.pos + ', ' + g.alto + 'px');
    await page.$eval('#como-se-aprende', el => el.scrollIntoView());
    await page.waitForTimeout(500);
    const top0 = await page.$eval('#como-se-aprende', el => Math.round(el.getBoundingClientRect().top));
    await page.evaluate(() => scrollBy(0, 300));
    await page.waitForTimeout(300);
    const top1 = await page.$eval('#como-se-aprende', el => Math.round(el.getBoundingClientRect().top));
    esperar(top0 - top1 >= 290, 'Al bajar, la sección no se mueve con la página');
    esperar(await visible(page, '.p2-ayuda') && /Tocá un paso/.test(await page.textContent('.p2-ayuda')), 'Falta la ayuda "Avanza solo"');
    esperar(await page.$eval('#paso-aprender', l => l.classList.contains('on')), 'No arranca en Aprender');
    esperar(await page.$eval('.p2-reloj i', i => i.style.transform === 'scaleX(1)'), 'La barra de tiempo no corre');
    await page.waitForTimeout(6900);
    esperar(await page.$eval('#paso-comprender', l => l.classList.contains('on')), 'No pasa solo a Comprender');
    esperar((await page.$$eval('.p2-disp .esc.vis', l => l.map(e => e.className.split(' ')[1]))).join() === 'esc-tl', 'La demo no cambia a Comprender');
    await page.click('.p2-b[data-p="4"]');
    await page.waitForTimeout(500);
    esperar(await page.$eval('#paso-comprobar', l => l.classList.contains('on')) && await page.getAttribute('.p2-b[data-p="4"]', 'aria-current') === 'step', 'El toque no elige Comprobar');
    esperar(await page.$eval('#como-se-aprende', s => s.classList.contains('p2-manual')), 'Después del toque sigue avanzando solo');
    await page.waitForTimeout(8000);
    esperar(await page.$eval('#paso-comprobar', l => l.classList.contains('on')), 'Elegido un paso, no debería cambiar solo');
    for (let i = 0; i < 6 && !(await page.$('.p2-disp .esc-cb.s4')); i++) { await page.click('.p2-disp .pant'); await page.waitForTimeout(120); }
    esperar(await page.$('.p2-disp .esc-cb.s4'), 'Comprobar no llega al certificado');
    await foto(page, 'publica-pasos-celular');
    await sinDesborde(page);
    await axe(page, 'cómo se aprende celular');
    await sinErrores(page);
    await ctx.close();
  });

  await prueba('portada pública: en el celular, con reducir movimiento, los pasos no avanzan solos', async () => {
    const { ctx, page } = await abrir(null, 'index.html', 'celular', { rm: true });
    await listo(page, '#publica #pub-h1');
    await page.$eval('#como-se-aprende', el => el.scrollIntoView());
    await page.waitForTimeout(7500);
    esperar(await page.$eval('#paso-aprender', l => l.classList.contains('on')), 'Con reducir movimiento cambió de paso solo');
    esperar(!(await visible(page, '.p2-ayuda')), 'Con reducir movimiento no corresponde "Avanza solo"');
    await page.click('.p2-b[data-p="1"]');
    await page.waitForTimeout(300);
    esperar(await page.$eval('#paso-comprender', l => l.classList.contains('on')), 'El toque no elige el paso');
    await ctx.close();
  });

  await prueba('portada pública: seis escuelas con un solo fondo, el detalle se revela y se cierra', async () => {
    const { ctx, page } = await abrir(null, 'index.html');
    await listo(page, '#publica #pub-h1');
    await page.$eval('#escuelas', el => el.scrollIntoView());
    await page.waitForTimeout(900);
    esperar(await page.$eval('#escuelas', s => s.classList.contains('visto')), 'Las escuelas no entran al verse');
    const fondos = await page.$$eval('.esc3', l => l.map(x => getComputedStyle(x).backgroundColor));
    esperar(new Set(fondos).size === 1 && fondos[0] === 'rgb(255, 255, 255)', 'Las escuelas no comparten un solo fondo: ' + [...new Set(fondos)].join(' | '));
    esperar(new Set(await page.$$eval('.esc3-ico', l => l.map(x => x.innerHTML))).size === 6, 'Cada escuela necesita su propio ícono');
    await page.hover('.e-enfermeria');
    await page.waitForTimeout(700);
    esperar(await page.$eval('.e-enfermeria .esc3-d', d => getComputedStyle(d).opacity === '1'), 'Con el mouse encima no se ve "Qué aprende"');
    await page.mouse.move(5, 5);
    await page.focus('.e-medicos .esc3-b');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(700);
    esperar(await page.getAttribute('.e-medicos .esc3-b', 'aria-expanded') === 'true', 'El botón no se marca abierto');
    esperar(await page.evaluate(() => document.activeElement.classList.contains('esc3-cerrar')), 'El foco no pasa a Volver');
    esperar(/Para quién/.test(await page.textContent('.e-medicos .esc3-d')) && /Qué es Humana/.test(await page.textContent('.e-medicos .esc3-d')), 'Falta Para quién o Qué aprende');
    esperar(await visible(page, '.e-coordinacion .esc3-para') && !(await visible(page, '.e-medicos .esc3-para')), '"Para quién" se repite o falta donde agrega');
    /* Volver: botón con fondo propio que contrasta con la tarjeta, sin barra de desplazamiento */
    const v = await page.$eval('.e-medicos .esc3-cerrar', b => { const d = b.closest('.esc3-d'), r = b.getBoundingClientRect(), c = b.closest('.esc3').getBoundingClientRect(); return { bg: getComputedStyle(b).backgroundColor, fg: getComputedStyle(b).color, dentro: r.bottom <= c.bottom + 1, scroll: d.scrollHeight > d.clientHeight + 1 }; });
    esperar(v.bg === 'rgb(23, 15, 30)' && v.fg === 'rgb(255, 255, 255)', 'Volver no tiene fondo propio: ' + v.bg);
    esperar(v.dentro && !v.scroll, 'Volver queda cortado o el detalle necesita barra de desplazamiento');
    await foto(page, 'publica-escuela-abierta');
    await page.keyboard.press('Escape');
    esperar(await page.getAttribute('.e-medicos .esc3-b', 'aria-expanded') === 'false', 'Escape no cierra');
    esperar(await page.evaluate(() => document.activeElement.classList.contains('esc3-b')), 'El foco no vuelve al botón');
    /* franja de los nueve troncos */
    const tr = await page.$$eval('.troncos-l:first-child li', l => l.map(x => x.textContent).join(' · '));
    esperar(tr === 'Comprender · Valorar · Clasificar · Planificar · Observar · Actuar · Comunicar · Comprobar · Tecnología', 'Franja: ' + tr);
    esperar(await page.getAttribute('.troncos-l:nth-child(2)', 'aria-hidden') === 'true', 'La copia de la franja no está oculta para lectores');
    await ctx.close();
  });

  await prueba('portada pública: en el celular las escuelas son un carrusel, sin desborde', async () => {
    const { ctx, page } = await abrir(null, 'index.html', 'celular');
    await listo(page, '#publica #pub-h1');
    await page.$eval('#escuelas', el => el.scrollIntoView());
    await page.waitForTimeout(800);
    esperar(await page.$eval('.esc3-g', g => g.scrollWidth > g.clientWidth + 100 && getComputedStyle(g).overflowX === 'auto'), 'Las escuelas no se deslizan');
    await page.click('.e-cuidadores .esc3-b').catch(async () => { await page.$eval('.e-cuidadores', c => c.scrollIntoView({ inline: 'start', block: 'nearest' })); await page.click('.e-cuidadores .esc3-b'); });
    await page.waitForTimeout(700);
    esperar(await page.$eval('.e-cuidadores', c => c.classList.contains('abierta')), 'Tocar "Qué aprende" no abre el detalle');
    await sinDesborde(page);
    await ctx.close();
  });

  await prueba('portada pública: un solo fondo claro, tinta solo en el hero; botones, cursor y números de módulo', async () => {
    const { ctx, page } = await abrir(null, 'index.html');
    await listo(page, '#publica #pub-h1');
    await page.waitForTimeout(300);
    const bgs = await page.evaluate(ids => ids.map(id => getComputedStyle(document.getElementById(id)).backgroundColor), ['video', 'que-es', 'como-funciona', 'escuelas', 'como-se-aprende', 'evaluacion', 'quien', 'validado', 'certificado', 'respaldo']);
    esperar(new Set(bgs).size === 1 && bgs[0] === 'rgb(251, 249, 250)', 'Las secciones no comparten un solo fondo claro: ' + bgs.join(' | '));
    esperar(await page.$eval('.pub-hero', s => getComputedStyle(s).backgroundColor) === 'rgb(23, 15, 30)', 'El hero no está en tinta');
    esperar((await page.$$('#pub-main .vh-tinta')).length === 1, 'Hay tinta fuera del bloque principal');
    esperar((await page.$$('.blq')).length === 0, 'Quedan transiciones de color entre secciones');
    /* números de módulo */
    await page.$eval('#como-funciona', el => el.scrollIntoView());
    await page.waitForTimeout(1600);
    esperar(await page.$eval('#como-funciona .vh-paso .num', n => getComputedStyle(n, '::after').transform !== 'matrix(0, 0, 0, 1, 0, 0)'), 'El trazo del número no se dibuja');
    /* cursor con mouse */
    await page.mouse.move(300, 300); await page.mouse.move(320, 320);
    await page.waitForTimeout(200);
    esperar(await page.$('.ha-cursor.vivo'), 'El cursor no aparece con el mouse');
    await page.hover('#instituciones a.mh-btn');
    await page.waitForTimeout(300);
    esperar(await page.$('.ha-cursor.sobre'), 'El cursor no reacciona sobre lo que se puede tocar');
    const tr = await page.$eval('#instituciones a.mh-btn', b => getComputedStyle(b).transform);
    esperar(tr !== 'none', 'El botón no se mueve al pasar el mouse');
    await sinErrores(page);
    await ctx.close();
  });

  await prueba('portada pública: certificado nuevo en la portada y adentro de la Academy', async () => {
    let { ctx, page } = await abrir(null, 'index.html');
    await listo(page, '#publica #pub-h1');
    await page.$eval('#certificado', el => el.scrollIntoView());
    await page.waitForTimeout(1800);
    esperar(await page.$eval('#certificado .cert3-esc', f => f.classList.contains('on')), 'El certificado no se presenta al verse');
    esperar((await page.$$('#certificado .hcert-mods li')).length === 6, 'La vista previa no trae los seis módulos');
    esperar(/Nombre y Apellido/.test(await page.textContent('#certificado .hcert')) && /Vista previa/.test(await page.textContent('#certificado')), 'Falta la vista previa');
    await foto(page, 'publica-certificado');
    await ctx.close();
    /* adentro: con el Módulo 0 completado se habilita el certificado de Humana Academy */
    ({ ctx, page } = await abrir('alumna', 'index.html#certificados', 'escritorio', { db: { 'users/alumna': { academia: { ok: { 'modulo-0': true }, scores: {} } } } }));
    await listo(page, '#cert-academia', 9000);
    esperar(/Ver certificado/.test(await page.textContent('#cert-academia')), 'El certificado no se habilita con el Módulo 0');
    await page.click('#cert-academia');
    await listo(page, '#hcert');
    const t = await page.textContent('#hcert');
    esperar(/Ana Pérez/.test(t) && /Doctrina Humana/.test(t) && !/Patologías/.test(t), 'El certificado no lleva el nombre o los módulos completados: ' + t.replace(/\s+/g, ' '));
    esperar(/Fecha de emisión/.test(t) && /\d{4}/.test(t), 'Falta la fecha');
    await foto(page, 'academia-certificado');
    await axe(page, 'certificado adentro');
    await sinErrores(page);
    await ctx.close();
    /* sin el Módulo 0, todavía no */
    ({ ctx, page } = await abrir('alumna', 'index.html#certificados'));
    await listo(page, '#cert-academia', 9000);
    esperar(/Ir al inicio/.test(await page.textContent('#cert-academia')), 'El certificado se habilita sin completar el Módulo 0');
    await ctx.close();
  });

  await prueba('portada pública: la ficha pública dice Versión 1, sin borrador', async () => {
    const { ctx, page } = await abrir(null, 'index.html');
    await listo(page, '#publica #pub-h1');
    esperar(!/orrador/.test(await page.textContent('#validado')), 'La ficha pública muestra "borrador"');
    esperar(/Versión 1 · noviembre de 2026/.test(await page.textContent('#validado')), 'La ficha no muestra Versión 1');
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
    esperar(/karina-400\.jpg 400w/.test(img.set), 'Falta la versión grande');
    esperar(/Dra\. Karina\s*Ojanguren/.test(await page.textContent('#qui-t')), 'Falta el nombre');
    esperar(/Dirección Médica · Humana Health & Care/.test(await page.textContent('#quien .kq-rol')), 'Falta el cargo');
    await page.waitForTimeout(1800);
    esperar(await page.$eval('#quien .kq-foto', f => f.classList.contains('on')), 'Los círculos de Karina no se animan al verse');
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
    const r = await page.evaluate(() => ['.hero-disp', '.esc3', '.sedes li', '.pub-hola>*', '#quien .kq-marco', '.vh-paso', '#certificado .hcert'].map(s => {
      const el = document.querySelector(s), cs = getComputedStyle(el);
      return s + ':' + cs.opacity + ':' + cs.transform;
    }));
    const mal = r.filter(x => !/:1:(none|matrix\(1, 0, 0, 1, 0, 0\))$/.test(x));
    esperar(!mal.length, 'Se mueve o no se ve: ' + mal.join(' | '));
    const st = await page.evaluate(() => ({
      ini: document.querySelector('.hero-disp .esc-ini').classList.contains('vis'),
      ll: document.querySelectorAll('.hero-disp .app-cam li.ll').length,
      franja: getComputedStyle(document.querySelector('.troncos-in')).animationName,
      velos: document.querySelectorAll('.blq').length,
      cursor: !!document.querySelector('.ha-cursor')
    }));
    esperar(st.ini && st.ll === 2, 'El hero no queda en su estado final');
    esperar(st.franja === 'none', 'La franja de troncos se mueve');
    esperar(st.velos === 0 && !st.cursor, 'Hay transiciones de color o cursor con reducir movimiento');
    await page.$eval('#como-se-aprende', el => el.scrollIntoView());
    await page.evaluate(() => scrollBy(0, 40));
    await page.waitForTimeout(300);
    esperar(await page.$eval('.p2-disp .fc2', f => f.classList.contains('vuelta')), 'La demo de Aprender no queda en su estado final');
    await ctx.close();
  });

  /* ---------- feedback de diseño (16/12/2026): camino que acompaña el scroll y escala tipográfica fija ---------- */
  for (const pantalla of ['escritorio', 'celular']) {
    await prueba(`portada pública: la línea del recorrido acompaña el scroll y marca cada paso (${pantalla})`, async () => {
      const { ctx, page } = await abrir(null, 'index.html', pantalla);
      await listo(page, '#publica #pub-h1');
      const estado = () => page.evaluate(() => {
        const c = document.querySelector('#como-funciona .vh-camino'), ps = [...c.querySelectorAll('.vh-paso')];
        return { av: parseFloat(getComputedStyle(c).getPropertyValue('--avance')) || 0, act: ps.findIndex(p => p.classList.contains('act')), ya: ps.filter(p => p.classList.contains('ya')).length,
          tr: getComputedStyle(c.querySelector('.vh-riel .hecho')).transform };
      });
      const ir = f => page.evaluate(f => { const c = document.querySelector('#como-funciona .vh-camino'), r = c.getBoundingClientRect(); scrollTo(0, scrollY + r.top + r.height * f - innerHeight * .55); }, f);
      await ir(.15); await page.waitForTimeout(400);
      const a = await estado();
      await ir(.6); await page.waitForTimeout(400);
      const b = await estado();
      await ir(1.05); await page.waitForTimeout(400);
      const c = await estado();
      esperar(a.act === 0 && a.ya === 1, `Arriba debería marcar el paso 0: act ${a.act}, ya ${a.ya}`);
      esperar(b.av > a.av && b.act >= 2 && b.act <= 4 && b.ya === b.act + 1, `A mitad, la línea no avanza: ${JSON.stringify(b)}`);
      esperar(c.av > .98 && c.act === 5 && c.ya === 6, `Al final no llega al paso 5: ${JSON.stringify(c)}`);
      esperar(/^matrix\(1, 0, 0, [0-9.]+, 0, 0\)$/.test(b.tr), 'La línea no se mueve con transform: ' + b.tr);
      await ir(.6); await page.waitForTimeout(500);
      await foto(page, 'publica-recorrido-' + pantalla);
      await ctx.close();
    });
  }

  await prueba('portada pública: escala tipográfica fija (pocos tamaños y colores de texto)', async () => {
    const { ctx, page } = await abrir(null, 'index.html');
    await listo(page, '#publica #pub-h1');
    await page.waitForTimeout(400);
    const r = await page.evaluate(() => {
      const tam = new Set(), col = new Set();
      document.querySelectorAll('#pub-main *').forEach(e => {
        if (e.closest('.pant, .hcert, .disp-flota, .ha-video, .troncos-f, .mh-sr, .cert-tag') || !e.getClientRects().length) return;
        if (![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) return;
        const cs = getComputedStyle(e); tam.add(cs.fontSize); col.add(cs.color);
      });
      return { tam: [...tam].sort((a, b) => parseFloat(b) - parseFloat(a)), col: [...col] };
    });
    esperar(r.tam.length <= 13, 'Demasiados tamaños de texto (' + r.tam.length + '): ' + r.tam.join(' '));
    esperar(r.col.length <= 12, 'Demasiados colores de texto (' + r.col.length + '): ' + r.col.join(' '));
    const h2 = await page.$$eval('#pub-main section:not(.pub-hero) h2', l => [...new Set(l.filter(h => h.getClientRects().length).map(h => getComputedStyle(h).fontSize))]);
    esperar(h2.length === 1, 'Los títulos de sección no tienen un solo tamaño: ' + h2.join(' '));
    const h3 = await page.$$eval('#pub-main .vh-paso h3, #pub-main .esc3 h3, #pub-main .pub-h3, #pub-main .pub-gob-t', l => [...new Set(l.map(h => getComputedStyle(h).fontSize + '/' + getComputedStyle(h).fontWeight))]);
    esperar(h3.length === 1, 'Los títulos de tarjeta no son iguales: ' + h3.join(' '));
    await axe(page, 'portada escala tipográfica');
    await ctx.close();
  });
};
