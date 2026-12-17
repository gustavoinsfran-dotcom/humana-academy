/* Invitaciones a correos de fuera del grupo (cuidadores, pacientes, externos). Las llama regresion.js.
   Mail invitado, mail sin invitación, mail verificado, escuela asignada desde la invitación, invitación usada, panel y reglas. */
const leerMock = page => page.evaluate(() => JSON.parse(localStorage.getItem('__mock')));

const MAIL = 'marta.lopez@gmail.com';
const INV = { nombre: 'Marta López', email: MAIL, escuela: 'cuidadores', estado: 'pendiente', creada: { __ts: Date.UTC(2026, 11, 1) }, creadaPor: 'gustavo.insfran@infinitypharma.com.ar' };

/* Una persona invitada que ya creó su cuenta (invitación usada por su cuenta). verificado: false = mail sin confirmar. */
function conInvitada(SEMILLA, estadoInv, sesion, verificado) {
  const e = SEMILLA.estado(null);
  e.db['users/ext1'] = { name: 'Marta López', email: MAIL, escuela: 'cuidadores', escuelaPor: 'invitacion', rol: 'invitado', scores: {} };
  if (verificado !== false) e.db['users/ext1'].mailVerificado = true;
  e.db['invitaciones/' + MAIL] = Object.assign({}, INV, { estado: estadoInv || 'usada', usadaPor: 'ext1', usadaEl: { __ts: Date.UTC(2026, 11, 2) } });
  e.cuentas[MAIL] = { uid: 'ext1', pass: 'clave-prueba', verificado: verificado !== false };
  if (sesion) e.user = { uid: 'ext1', email: MAIL };
  return e;
}

async function crearCuenta(page, nombre, mail) {
  await page.waitForSelector('#fbForm', { timeout: 6000 });
  if (!(await page.$('#fbName'))) await page.click('#tbUp');
  await page.fill('#fbName', nombre);
  await page.fill('#fbEmail', mail);
  await page.fill('#fbPass', 'clave-segura');
  await page.click('#fbBtn');
}

module.exports = async function ({ prueba, abrir, listo, foto, axe, sinErrores, sinDesborde, esperar, SEMILLA }) {

  /* ---------- Panel: invitar ---------- */
  await prueba('invitaciones: el admin invita y recibe el mensaje listo para copiar', async () => {
    const { ctx, page } = await abrir('admin', 'index.html');
    await listo(page, '#app .reco');
    await page.evaluate(() => showAdmin());
    await listo(page, '#invBtn');
    esperar(/Todavía no hay invitaciones/.test(await page.textContent('#gadm')), 'Sin invitaciones no lo dice');
    await page.click('#invBtn');
    await listo(page, '#invForm');
    /* Validaciones: correo del grupo y escuela obligatoria */
    await page.fill('#invNombre', 'Marta López');
    await page.fill('#invMail', 'ana.perez@humanahc.com.ar');
    await page.selectOption('#invEscuela', 'cuidadores');
    await page.click('#invGuardar');
    esperar(/no necesitan invitación/.test(await page.textContent('#ginvEstado')), 'Un correo del grupo no avisa que no necesita invitación');
    await page.fill('#invMail', MAIL.toUpperCase());
    await page.selectOption('#invEscuela', '');
    await page.click('#invGuardar');
    esperar(/Elegí la escuela/.test(await page.textContent('#ginvEstado')), 'Sin escuela no avisa');
    await page.selectOption('#invEscuela', 'cuidadores');
    await foto(page, 'invitaciones-formulario');
    await page.click('#invGuardar');
    await listo(page, '#invTexto');
    const db = (await leerMock(page)).db;
    const inv = db['invitaciones/' + MAIL];
    esperar(inv && inv.estado === 'pendiente' && inv.escuela === 'cuidadores' && inv.nombre === 'Marta López' && inv.email === MAIL, 'La invitación no se guardó bien: ' + JSON.stringify(inv));
    const txt = await page.inputValue('#invTexto');
    esperar(txt.includes('https://academy.humanahc.com.ar/?crear=1#ingresar'), 'El mensaje no trae el enlace');
    esperar(txt.includes(MAIL), 'El mensaje no trae el correo de acceso');
    esperar(/1\. Abrí el enlace[\s\S]*2\. Escribí[\s\S]*3\. Tocá «Crear mi cuenta»/.test(txt), 'El mensaje no trae los tres pasos:\n' + txt);
    esperar(/Cuidadores/.test(txt) && /Olvidé mi contraseña/.test(txt), 'El mensaje no nombra la escuela o la recuperación de contraseña');
    esperar(!/_/.test(txt.replace(/https?:\S+/g, '')), 'El mensaje tiene guion bajo');
    const wa = await page.getAttribute('#invMsg a[href^="https://wa.me/"]', 'href');
    esperar(wa && decodeURIComponent(wa).includes(MAIL), 'Falta el enlace a WhatsApp con el mensaje');
    esperar(await page.$('#invMsg a[href^="mailto:marta.lopez%40gmail.com"]'), 'Falta el enlace de correo a la persona invitada');
    await page.click('#invMsg button:has-text("Copiar mensaje")');
    await page.waitForTimeout(200);
    esperar(/copiado|copialo/i.test(await page.textContent('#ginvEstado')), 'Copiar no da respuesta');
    esperar(/Pendiente/.test(await page.textContent('#invLista')), 'La lista no muestra la invitación pendiente');
    await foto(page, 'invitaciones-mensaje');
    await axe(page, 'panel con invitación');
    await sinDesborde(page);
    await sinErrores(page);
    await ctx.close();
  });

  await prueba('invitaciones: no se duplica una invitación existente', async () => {
    const { ctx, page } = await abrir('admin', 'index.html', 'escritorio', { db: { ['invitaciones/' + MAIL]: INV } });
    await listo(page, '#app .reco');
    await page.evaluate(() => showAdmin());
    await listo(page, '#invBtn');
    await page.click('#invBtn');
    await page.fill('#invNombre', 'Otra Persona');
    await page.fill('#invMail', MAIL);
    await page.selectOption('#invEscuela', 'pacientes');
    await page.click('#invGuardar');
    await page.waitForTimeout(200);
    esperar(/Ya hay una invitación/.test(await page.textContent('#ginvEstado')), 'No avisa que ya existe');
    const inv = (await leerMock(page)).db['invitaciones/' + MAIL];
    esperar(inv.nombre === 'Marta López' && inv.escuela === 'cuidadores', 'Se pisó la invitación existente');
    await sinErrores(page);
    await ctx.close();
  });

  /* ---------- Panel: reenviar, desactivar y reactivar ---------- */
  await prueba('invitaciones: el panel muestra pendientes y usadas, reenvía y desactiva sin borrar', async () => {
    const extra = { estado: conInvitada(SEMILLA, 'usada') };
    extra.estado.db['invitaciones/juan.paz@gmail.com'] = { nombre: 'Juan Paz', email: 'juan.paz@gmail.com', escuela: 'pacientes', estado: 'pendiente', creada: { __ts: Date.UTC(2026, 11, 2) } };
    extra.estado.user = { uid: 'gus', email: 'gustavo.insfran@infinitypharma.com.ar' };
    const { ctx, page } = await abrir('admin', 'index.html', 'escritorio', extra);
    await listo(page, '#app .reco');
    await page.evaluate(() => showAdmin());
    await listo(page, '#invLista');
    const filas = await page.$$eval('#invLista .inv-row', f => f.map(x => x.innerText.replace(/\s+/g, ' ')));
    esperar(filas.length === 2 && /Juan Paz.*Pacientes y familiares.*Pendiente/i.test(filas[0]) && /Marta López.*Cuidadores.*Usada/i.test(filas[1]), 'Filas: ' + filas.join(' | '));
    esperar(/Mail sin verificar/.test(filas[0]) && /Mail verificado/.test(filas[1]), 'El panel no muestra si verificaron el mail: ' + filas.join(' | '));
    esperar(/Por invitación/.test(await page.textContent('#gadm')), 'La persona invitada no se marca en la lista de personas');
    await foto(page, 'invitaciones-panel');
    /* Reenviar: el mensaje de esa invitación */
    await page.click('.inv-row[data-inv="juan.paz@gmail.com"] button:has-text("Reenviar")');
    await listo(page, '#invTexto');
    esperar((await page.inputValue('#invTexto')).includes('juan.paz@gmail.com'), 'Reenviar no muestra el mensaje de esa invitación');
    /* Desactivar y reactivar: no se borra */
    await page.click('.inv-row[data-inv="juan.paz@gmail.com"] button:has-text("Desactivar")');
    await page.waitForSelector('.inv-row[data-inv="juan.paz@gmail.com"] button:has-text("Reactivar")');
    let db = (await leerMock(page)).db;
    esperar(db['invitaciones/juan.paz@gmail.com'].estado === 'desactivada', 'No quedó desactivada');
    await page.click('.inv-row[data-inv="juan.paz@gmail.com"] button:has-text("Reactivar")');
    await page.waitForSelector('.inv-row[data-inv="juan.paz@gmail.com"] button:has-text("Reenviar")');
    await page.click('.inv-row[data-inv="' + MAIL + '"] button:has-text("Desactivar")');
    await page.waitForSelector('.inv-row[data-inv="' + MAIL + '"] button:has-text("Reactivar")');
    await page.click('.inv-row[data-inv="' + MAIL + '"] button:has-text("Reactivar")');
    await page.waitForSelector('.inv-row[data-inv="' + MAIL + '"] button:has-text("Desactivar")');
    db = (await leerMock(page)).db;
    esperar(db['invitaciones/juan.paz@gmail.com'].estado === 'pendiente' && db['invitaciones/' + MAIL].estado === 'usada', 'Reactivar no vuelve al estado anterior');
    await axe(page, 'panel de invitaciones');
    await sinErrores(page);
    await ctx.close();
  });

  await prueba('invitaciones: el panel en celular', async () => {
    const extra = { estado: conInvitada(SEMILLA, 'usada') };
    extra.estado.user = { uid: 'gus', email: 'gustavo.insfran@infinitypharma.com.ar' };
    const { ctx, page } = await abrir('admin', 'index.html', 'celular', extra);
    await listo(page, '#app .reco');
    await page.evaluate(() => showAdmin());
    await listo(page, '#invLista');
    await page.click('#invBtn');
    await listo(page, '#invForm');
    await sinDesborde(page);
    await page.locator('#ginvT').scrollIntoViewIfNeeded();
    await foto(page, 'invitaciones-celular');
    await sinErrores(page);
    await ctx.close();
  });

  /* ---------- Registro ---------- */
  await prueba('invitaciones: mail invitado crea su cuenta, confirma el mail, entra con su escuela y la invitación queda usada', async () => {
    const { ctx, page } = await abrir(null, 'index.html?crear=1#ingresar', 'celular', { db: { ['invitaciones/' + MAIL]: INV } });
    await page.waitForSelector('#fbForm');
    esperar(await page.getAttribute('#tbUp', 'aria-selected') === 'true', 'El enlace de la invitación no abre «Crear cuenta»');
    await page.waitForTimeout(700);
    await foto(page, 'invitaciones-alta');
    await crearCuenta(page, 'Marta López', MAIL);
    /* Sin verificar: pantalla de confirmación, sin Academy, sin alta */
    await listo(page, '#fbVerif', 8000);
    esperar(/Te mandamos un mail a marta\.lopez@gmail\.com\. Abrí el enlace para activar tu acceso\./.test((await page.textContent('#fbVerif')).replace(/\s+/g, ' ')), 'Falta el aviso del mail de verificación');
    let m0 = await leerMock(page);
    esperar((m0.verificaciones || {})[MAIL] === 1, 'No se mandó el mail de verificación');
    esperar(m0.db['invitaciones/' + MAIL].estado === 'pendiente' && !Object.keys(m0.db).some(k => k.startsWith('users/') && m0.db[k].email === MAIL), 'Hubo alta antes de verificar');
    esperar(!(await page.$('#app .reco')) && await page.isVisible('#fbgate'), 'Entró a la Academy sin verificar');
    await page.click('#fbReenviar');
    await page.waitForFunction(() => /reenviamos/.test(document.getElementById('fbMsg').textContent));
    esperar(((await leerMock(page)).verificaciones || {})[MAIL] === 2, 'Reenviar mail no lo manda');
    await page.click('#fbYaVerif');
    await page.waitForFunction(() => /Todavía no figura confirmado/.test(document.getElementById('fbMsg').textContent));
    await page.waitForTimeout(700);
    await foto(page, 'invitaciones-verificar');
    await axe(page, 'pantalla de verificación');
    await sinDesborde(page);
    /* Abre el enlace del mail (simulado) y vuelve */
    await page.evaluate(mail => { const s = JSON.parse(localStorage.getItem('__mock')); s.cuentas[mail].verificado = true; localStorage.setItem('__mock', JSON.stringify(s)); }, MAIL);
    await page.click('#fbYaVerif');
    await listo(page, '#app .reco', 8000);
    const m = await leerMock(page);
    const uid = m.cuentas[MAIL] && m.cuentas[MAIL].uid;
    const u = m.db['users/' + uid], inv = m.db['invitaciones/' + MAIL];
    esperar(u && u.escuela === 'cuidadores' && u.rol === 'invitado' && u.escuelaPor === 'invitacion' && u.mailVerificado === true && u.name === 'Marta López', 'El usuario no quedó con la escuela de la invitación: ' + JSON.stringify(u));
    esperar(inv.estado === 'usada' && inv.usadaPor === uid && inv.usadaEl, 'La invitación no quedó usada: ' + JSON.stringify(inv));
    esperar(/Tu escuela: Cuidadores/.test((await page.textContent('#app')).replace(/\s+/g, ' ')), 'La portada no muestra la escuela asignada');
    esperar(!(await page.$('#esp-t')) && !(await page.$('a[href="nexo.html"], a[href="cutaquig.html"]')), 'Una persona invitada ve Nexo o Cutaquig');
    esperar(!(await page.$('#m-administracion-d')), 'Una persona invitada ve Administración');
    await page.waitForTimeout(900);
    await foto(page, 'invitaciones-adentro');
    await sinDesborde(page);
    await sinErrores(page);
    await ctx.close();
  });

  await prueba('invitaciones: mail sin invitación no puede registrarse', async () => {
    const { ctx, page } = await abrir(null, 'index.html?crear=1#ingresar');
    await crearCuenta(page, 'Pedro Gómez', 'pedro.gomez@gmail.com');
    await page.waitForFunction(() => /referente de Humana/.test((document.getElementById('fbMsg') || {}).textContent || ''), null, { timeout: 15000 });
    esperar((await page.textContent('#fbMsg')).trim() === 'Pedí tu acceso a tu referente de Humana.', 'Mensaje: ' + await page.textContent('#fbMsg'));
    const m = await leerMock(page);
    esperar(!m.user && !m.cuentas['pedro.gomez@gmail.com'], 'Quedó una cuenta o una sesión abierta sin invitación');
    esperar(!Object.keys(m.db).some(k => k.startsWith('users/') && m.db[k].email === 'pedro.gomez@gmail.com'), 'Se creó un usuario sin invitación');
    esperar(await page.isVisible('#fbgate') && !(await page.$('#app .reco')), 'Entró a la Academy sin invitación');
    esperar(await page.inputValue('#fbEmail') === 'pedro.gomez@gmail.com', 'Se perdió el correo escrito');
    await page.waitForTimeout(700);
    await foto(page, 'invitaciones-sin-invitacion');
    await axe(page, 'registro sin invitación');
    await sinErrores(page);
    await ctx.close();
  });

  await prueba('acceso: ningún texto nombra dominios ni "correo de Humana"', async () => {
    const DOM = /@?(humanahc\.com|humanahc\.com\.ar|infinitypharma\.com\.ar)|correo de Humana|correos con invitación/i;
    async function revisar(page, donde) {
      const t = await page.evaluate(() => {
        const g = document.getElementById('fbgate');
        return g.innerText + ' ' + Array.from(g.querySelectorAll('input')).map(i => (i.placeholder || '') + ' ' + (i.getAttribute('aria-label') || '')).join(' ');
      });
      esperar(!DOM.test(t), donde + ': nombra un dominio: ' + (t.match(DOM) || [''])[0]);
      const small = await page.$('#fbgate .small');
      if (donde === 'Entrar') {
        esperar(!small, 'Entrar: repite «Entrá con tu correo y tu contraseña.» debajo de «Olvidé mi contraseña»');
        esperar((await page.textContent('#fbgate .sub')).trim() === 'Entrá con tu correo y tu contraseña.', 'Entrar: subtítulo');
      } else {
        const t = small ? await small.textContent() : '';
        esperar(t.trim() === 'Entrá con tu correo y tu contraseña.', donde + ': texto debajo del enlace: ' + t);
      }
    }
    const { ctx, page } = await abrir(null, 'index.html#ingresar');
    await listo(page, '#fbgate.on input[type=email]');
    await revisar(page, 'Entrar');
    await page.click('#tbUp');
    await listo(page, '#fbgate.on #fbName');
    await revisar(page, 'Crear cuenta');
    await crearCuenta(page, 'Pedro Gómez', 'pedro.gomez@gmail.com');
    await page.waitForFunction(() => /referente de Humana/.test((document.getElementById('fbMsg') || {}).textContent || ''), null, { timeout: 15000 });
    esperar((await page.textContent('#fbMsg')).trim() === 'Pedí tu acceso a tu referente de Humana.', 'Mensaje sin acceso: ' + await page.textContent('#fbMsg'));
    await revisar(page, 'Sin acceso');
    await sinErrores(page);
    await ctx.close();
  });

  await prueba('invitaciones: una invitación desactivada no sirve para registrarse', async () => {
    const { ctx, page } = await abrir(null, 'index.html?crear=1#ingresar', 'escritorio', { db: { ['invitaciones/' + MAIL]: Object.assign({}, INV, { estado: 'desactivada' }) } });
    await crearCuenta(page, 'Marta López', MAIL);
    await page.waitForFunction(() => /referente de Humana/.test((document.getElementById('fbMsg') || {}).textContent || ''), null, { timeout: 15000 });
    const m = await leerMock(page);
    esperar(!m.cuentas[MAIL] && m.db['invitaciones/' + MAIL].estado === 'desactivada', 'Se registró con una invitación desactivada');
    await sinErrores(page);
    await ctx.close();
  });

  await prueba('invitaciones: los correos del grupo se registran como siempre', async () => {
    const { ctx, page } = await abrir(null, 'index.html#ingresar');
    await crearCuenta(page, 'Laura Sosa', 'laura.sosa@humanahc.com.ar');
    await listo(page, '#app .reco', 8000);
    const m = await leerMock(page);
    const u = m.db['users/' + m.cuentas['laura.sosa@humanahc.com.ar'].uid];
    esperar(u && u.name === 'Laura Sosa' && !u.escuela && !u.rol, 'El alta del equipo cambió: ' + JSON.stringify(u));
    esperar(await page.$('#esp-t'), 'El equipo dejó de ver las formaciones específicas');
    await sinErrores(page);
    await ctx.close();
  });

  /* ---------- Ingreso posterior ---------- */
  await prueba('invitaciones: la persona invitada vuelve a entrar con su contraseña', async () => {
    const { ctx, page } = await abrir(null, 'index.html#ingresar', 'escritorio', { estado: conInvitada(SEMILLA, 'usada') });
    await page.waitForSelector('#fbForm');
    /* El formulario lleva el foco al correo a los 80 ms: se espera, para que no se mezclen los campos. */
    await page.waitForFunction(() => document.activeElement && document.activeElement.id === 'fbEmail');
    await page.fill('#fbEmail', MAIL);
    await page.fill('#fbPass', 'clave-prueba');
    await page.click('#fbBtn');
    await listo(page, '#app .reco', 8000);
    esperar(/Cuidadores/.test(await page.textContent('#app')), 'No ve su escuela');
    await sinErrores(page);
    await ctx.close();
  });

  await prueba('invitaciones: con el mail sin verificar, la persona invitada no entra hasta confirmarlo', async () => {
    const { ctx, page } = await abrir('invitada', 'index.html', 'escritorio', { estado: conInvitada(SEMILLA, 'usada', true, false) });
    await listo(page, '#fbVerif', 8000);
    esperar(!(await page.$('#app .reco')), 'Entró sin verificar');
    await page.waitForTimeout(100);
    esperar(((await leerMock(page)).verificaciones || {})[MAIL] === 1, 'A una cuenta anterior sin verificar no le llega el mail');
    const r = await page.evaluate(() => firebase.firestore().collection('academia').where('estado', '==', 'publicado').get().then(() => false, e => e.code === 'permission-denied'));
    esperar(r, 'Sin verificar puede leer la Academy');
    await page.evaluate(mail => { const s = JSON.parse(localStorage.getItem('__mock')); s.cuentas[mail].verificado = true; localStorage.setItem('__mock', JSON.stringify(s)); }, MAIL);
    await page.click('#fbYaVerif');
    await listo(page, '#app .reco', 8000);
    esperar((await leerMock(page)).db['users/ext1'].mailVerificado === true, 'No quedó marcado el mail verificado');
    await sinErrores(page);
    await ctx.close();
  });
  await prueba('invitaciones: reglas, sin verificar no puede marcarse como verificada', async () => {
    const { ctx, page } = await abrir('invitada', 'index.html', 'escritorio', { estado: conInvitada(SEMILLA, 'usada', true, false) });
    await listo(page, '#fbVerif', 8000);
    const neg = await page.evaluate(() => firebase.firestore().collection('users').doc('ext1').set({ mailVerificado: true }, { merge: true }).then(() => false, e => e.code === 'permission-denied'));
    esperar(neg, 'Se pudo marcar como verificada sin verificar');
    await ctx.close();
  });

  await prueba('invitaciones: con la invitación desactivada, la persona ya no entra', async () => {
    const { ctx, page } = await abrir('invitada', 'index.html', 'escritorio', { estado: conInvitada(SEMILLA, 'desactivada', true) });
    await page.waitForFunction(() => /referente de Humana/.test((document.getElementById('fbMsg') || {}).textContent || ''), null, { timeout: 15000 });
    const m = await leerMock(page);
    esperar(!m.user && !(await page.$('#app .reco')), 'Entró con la invitación desactivada');
    await sinErrores(page);
    await ctx.close();
  });

  await prueba('invitaciones: una persona invitada no entra a Nexo, Cutaquig, comercial ni al archivo', async () => {
    for (const url of ['nexo.html', 'cutaquig.html', 'comercial.html', 'calculadora.html', 'archivo.html']) {
      const { ctx, page } = await abrir('invitada', url, 'escritorio', { estado: conInvitada(SEMILLA, 'usada', true) });
      await page.waitForURL(/index\.html/, { timeout: 6000 });
      await listo(page, '#app .reco', 8000);
      await ctx.close();
    }
  });

  /* ---------- Reglas (Firebase simulado) ---------- */
  await prueba('invitaciones: reglas, la persona invitada no ve otras invitaciones ni cambia su escuela', async () => {
    const e = conInvitada(SEMILLA, 'usada', true);
    e.db['invitaciones/otra@gmail.com'] = { nombre: 'Otra', email: 'otra@gmail.com', escuela: 'pacientes', estado: 'pendiente' };
    const { ctx, page } = await abrir('invitada', 'index.html', 'escritorio', { estado: e });
    await listo(page, '#app .reco', 8000);
    const r = await page.evaluate(async (mail) => {
      const db = firebase.firestore(), neg = p => p.then(() => false, x => x.code === 'permission-denied');
      return {
        lista: await neg(db.collection('invitaciones').get()),
        otra: await neg(db.collection('invitaciones').doc('otra@gmail.com').get()),
        escuela: await neg(db.collection('users').doc('ext1').set({ escuela: 'medicos' }, { merge: true })),
        reabrir: await neg(db.collection('invitaciones').doc(mail).update({ estado: 'pendiente' })),
        crearInv: await neg(db.collection('invitaciones').doc('nueva@gmail.com').set({ nombre: 'N', email: 'nueva@gmail.com', escuela: 'medicos', estado: 'pendiente' }))
      };
    }, MAIL);
    esperar(Object.values(r).every(Boolean), 'Las reglas dejan pasar algo: ' + JSON.stringify(r));
    await ctx.close();
  });
  await prueba('invitaciones: reglas, el equipo no lee ni crea invitaciones', async () => {
    const { ctx, page } = await abrir('alumna', 'index.html', 'escritorio', { db: { ['invitaciones/' + MAIL]: INV } });
    await listo(page, '#app .reco');
    const r = await page.evaluate(async (mail) => {
      const db = firebase.firestore(), neg = p => p.then(() => false, x => x.code === 'permission-denied');
      return { lista: await neg(db.collection('invitaciones').get()), leer: await neg(db.collection('invitaciones').doc(mail).get()), crear: await neg(db.collection('invitaciones').doc('x@gmail.com').set({ nombre: 'X', email: 'x@gmail.com', escuela: 'medicos', estado: 'pendiente' })) };
    }, MAIL);
    esperar(Object.values(r).every(Boolean), 'Las reglas dejan pasar algo: ' + JSON.stringify(r));
    await ctx.close();
  });
};
