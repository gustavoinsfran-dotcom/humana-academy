/* =====================================================================
   Humana Academy — portada pública (sin sesión), diciembre de 2026.
   - Sin sesión se ve la portada (#publica). Con sesión entra la Academy, como siempre.
     index.html marca <html> con ha-publica o ha-sesion antes de pintar (pista "ha_sesion" en localStorage).
     firebase-auth.js llama a HA_publica() cuando no hay usuario y a HA_conSesion() cuando lo hay.
   - "Ingresar" (#ingresar) abre el acceso de siempre. Con ?volver= (enlaces de otras páginas) va directo al acceso.
   - Capa por país: el HTML trae la versión Argentina; data-es guarda la de España.
   - Demos: tarjetas de conceptos clave, perfiles, circuito, una pregunta por vez y la miniatura de la Academy.
     Textos tomados de la Doctrina y del Módulo 01 (docs/karina).
   Movimiento: solo opacidad y transform. Con "reducir movimiento", quieto.
   ===================================================================== */
(function(){
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var D = document.documentElement, $ = function(id){ return document.getElementById(id); };
  var TITULO = 'Humana Academy · Formación en el método Humana';
  var PUB = $('publica');
  if(!PUB) return;

  function guardarSesion(v){ try{ if(v) localStorage.setItem('ha_sesion','1'); else localStorage.removeItem('ha_sesion'); }catch(e){} }
  function modo(pub){ D.classList.toggle('ha-publica', pub); D.classList.toggle('ha-sesion', !pub); }
  function pideAcceso(){ return /[?&]volver=/.test(location.search) || location.hash === '#ingresar'; }

  /* ---------- capa por país ---------- */
  function pais(){ var P = window.HA_PAIS; return P ? P.fijar() : 'ar'; }
  function pintarPais(){
    var p = pais();
    PUB.querySelectorAll('[data-es]').forEach(function(el){
      if(el.getAttribute('data-ar') == null) el.setAttribute('data-ar', el.textContent);
      el.textContent = p === 'es' ? el.getAttribute('data-es') : el.getAttribute('data-ar');
    });
    var b = $('pub-pais'); if(b) b.textContent = p === 'es' ? 'Ver versión Argentina' : 'Ver versión España';
    TARJ = p === 'es' ? TARJ_ES : TARJ_AR; QZ[2].f = p === 'es' ? QZ3_ES : QZ3_AR;
    pintarTarjeta(false);
  }

  /* ---------- íconos ---------- */
  function iconos(){ if(!window.HA_icono) return; PUB.querySelectorAll('[data-ico]').forEach(function(el){ if(!el.firstChild) el.innerHTML = HA_icono(el.getAttribute('data-ico')); }); }

  /* ---------- 1 · tarjetas de conceptos clave (Doctrina, sección 07) ---------- */
  var TARJ_AR = [
    ['Trayectoria clínica','La evolución del paciente a lo largo del tiempo, con sus periodos de estabilidad, sus crisis y sus transiciones. Es nuestra unidad de trabajo: cada visita, llamada o internación es un punto dentro de ella.'],
    ['Situación basal','El estado habitual del paciente cuando está estable: cómo respira, cuánto camina, cómo duerme, qué come, qué entiende. Todo cambio se interpreta frente a ella.'],
    ['Microcambio y señal','Un microcambio es una variación pequeña respecto a la situación basal. Cuando se registra y la dirección clínica debe revisarlo, se convierte en señal.'],
    ['Estratificación dinámica (H1–H4)','No todos los pacientes necesitan la misma intensidad asistencial. La clasificación H1–H4 orienta el plan de salud, los recursos y la frecuencia de seguimiento. El nivel sube o baja cuando cambia la situación del paciente.']
  ];
  var TARJ_ES = TARJ_AR.map(function(t){ return [t[0], t[1].replace('internación','ingreso')]; });
  var TARJ = TARJ_AR, iT = 0;
  function pintarTarjeta(anim){
    var fc = $('fc'); if(!fc) return;
    var poner = function(){ $('fc-n').textContent = iT + 1; $('fc-t').textContent = TARJ[iT][0]; $('fc-d').textContent = TARJ[iT][1]; };
    if(!anim || RM){ poner(); return; }
    var inn = fc.querySelector('.fc-in'); inn.classList.add('cambia');
    setTimeout(function(){ poner(); inn.classList.remove('cambia'); }, 260);
  }
  function voltear(){
    var fc = $('fc'), b = $('fc-voltear'), v = !fc.classList.contains('vuelta');
    fc.classList.toggle('vuelta', v); b.setAttribute('aria-pressed', v ? 'true' : 'false');
    fc.querySelector('.fc-frente').setAttribute('aria-hidden', v ? 'true' : 'false');
    fc.querySelector('.fc-dorso').setAttribute('aria-hidden', v ? 'false' : 'true');
    $('fc-vivo').textContent = v ? TARJ[iT][1] : TARJ[iT][0];
  }
  function siguienteTarjeta(){
    iT = (iT + 1) % TARJ.length;
    if($('fc').classList.contains('vuelta')) voltear();
    pintarTarjeta(true); $('fc-vivo').textContent = 'Concepto ' + (iT + 1) + ' de ' + TARJ.length + ': ' + TARJ[iT][0];
  }

  /* ---------- 3 · perfiles (pestañas) ---------- */
  function pestanas(){
    var tabs = PUB.querySelectorAll('.perf-tabs [role=tab]');
    function elegir(t, foco){
      tabs.forEach(function(x){ var on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; $(x.getAttribute('aria-controls')).hidden = !on; });
      if(foco) t.focus();
    }
    tabs.forEach(function(t, i){
      t.addEventListener('click', function(){ elegir(t); });
      t.addEventListener('keydown', function(e){
        var k = e.key, n = tabs.length, j = k === 'ArrowRight' ? (i + 1) % n : k === 'ArrowLeft' ? (i - 1 + n) % n : k === 'Home' ? 0 : k === 'End' ? n - 1 : -1;
        if(j < 0) return; e.preventDefault(); elegir(tabs[j], true);
      });
    });
  }

  /* ---------- 5 · una pregunta por vez (frases de la Doctrina) ---------- */
  var QZ3_AR = 'Activar emergencias, 107 (SAME) o 911, según la jurisdicción, sin esperar a la revisión ordinaria.';
  var QZ3_ES = 'Activar emergencias, 112 en España, sin esperar a la revisión ordinaria.';
  var QZ = [
    {q:'¿Quién asigna el nivel de estratificación H1–H4?', o:['El equipo clínico','El paciente o su cuidador'], c:0,
     f:'El nivel lo asigna el equipo clínico. Pacientes y cuidadores conocen lo que implica, pero no lo asignan.'},
    {q:'Durante tres días, Antonio se cansa más, gana peso y necesita más almohadas. ¿Eso confirma una descompensación?', o:['Sí, alcanza para confirmarla','No: pide comunicación y valoración'], c:1,
     f:'Un cambio pide comunicación y valoración, pero no confirma por sí solo un diagnóstico.'},
    {q:'Ante signos de gravedad, ¿qué se hace?', o:['Se espera a la revisión ordinaria','Se activan emergencias sin esperar a la revisión ordinaria'], c:1, critica:true, f:QZ3_AR}
  ];
  var iQ = 0, bien = 0, critico = false;
  function pintarPregunta(){
    var x = QZ[iQ];
    $('qz-n').textContent = 'Pregunta ' + (iQ + 1) + ' de ' + QZ.length;
    $('qz-bar').style.transform = 'scaleX(' + ((iQ + 1) / QZ.length).toFixed(3) + ')';
    $('qz-cuerpo').innerHTML = (x.critica ? '<span class="qz-crit">Pregunta crítica de seguridad</span>' : '')
      + '<p class="qz-q" id="qz-q">' + x.q + '</p><div class="qz-ops" id="qz-ops" role="group" aria-labelledby="qz-q">'
      + x.o.map(function(o, i){ return '<button type="button" class="qz-op" data-i="' + i + '">' + o + '</button>'; }).join('') + '</div>';
    $('qz-fb').textContent = ''; $('qz-fb').className = 'qz-fb';
    $('qz-sig').hidden = true;
    $('qz-cuerpo').querySelectorAll('.qz-op').forEach(function(b){ b.addEventListener('click', function(){ responder(+b.getAttribute('data-i')); }); });
  }
  function responder(i){
    var x = QZ[iQ], ok = i === x.c;
    $('qz-cuerpo').querySelectorAll('.qz-op').forEach(function(b, j){ b.disabled = true; if(j === x.c) b.classList.add('bien'); else if(j === i) b.classList.add('mal'); });
    if(ok) bien++; else if(x.critica) critico = true;
    var fb = $('qz-fb');
    if(!ok && x.critica){ fb.className = 'qz-fb crit'; fb.innerHTML = '<b>Error crítico de seguridad.</b> Aunque la nota alcance, no se aprueba. ' + x.f; }
    else fb.innerHTML = '<b>' + (ok ? 'Correcto.' : 'No es así.') + '</b> ' + x.f;
    var s = $('qz-sig'); s.hidden = false; s.textContent = iQ < QZ.length - 1 ? 'Siguiente pregunta' : 'Ver resultado'; s.focus();
  }
  function siguientePregunta(){
    var c = $('qz-cuerpo');
    if(iQ >= QZ.length){ iQ = 0; bien = 0; critico = false; pintarPregunta(); return; }
    iQ++;
    var hacer = function(){
      if(iQ < QZ.length){ pintarPregunta(); }
      else {
        $('qz-n').textContent = 'Resultado de la demo';
        c.innerHTML = '<p class="qz-q">Respondiste bien ' + bien + ' de ' + QZ.length + '.</p>';
        var fb = $('qz-fb');
        fb.className = 'qz-fb' + (critico ? ' crit' : '');
        fb.innerHTML = critico ? '<b>No aprueba.</b> Hubo un error crítico de seguridad: aunque la nota alcance, no se aprueba.' : (bien === QZ.length ? '<b>Aprueba.</b> Sin errores críticos de seguridad.' : 'En la Academy, cada evaluación tiene su nota mínima y sus preguntas críticas.');
        var s = $('qz-sig'); s.hidden = false; s.textContent = 'Volver a empezar';
      }
      c.classList.remove('cambia'); var q = c.querySelector('.qz-op'); if(q) q.focus();
    };
    if(RM){ hacer(); return; }
    c.classList.add('cambia'); setTimeout(hacer, 220);
  }

  /* ---------- miniatura de la Academy: escala y ciclo de etapas ---------- */
  function miniatura(){
    var pant = PUB.querySelector('.mini-pant'), lz = PUB.querySelector('.mini-lienzo'); if(!pant || !lz) return;
    function escala(){ lz.style.setProperty('--k', (pant.clientWidth / 1000).toFixed(4)); }
    escala();
    if('ResizeObserver' in window) new ResizeObserver(escala).observe(pant); else window.addEventListener('resize', escala);
    var etapas = ['e1','e2','e3'];
    if(RM){ lz.classList.add.apply(lz.classList, etapas); return; }
    var n = 0, t = null, visible = true;
    function paso(){
      if(!visible || document.hidden) return;
      n = (n + 1) % 5;                     // 0 vacío · 1 a 3 etapas · 4 pausa al final
      if(n === 0) etapas.forEach(function(e){ lz.classList.remove(e); });
      else if(n <= 3) lz.classList.add(etapas[n - 1]);
    }
    setTimeout(function(){ paso(); t = setInterval(paso, 1500); }, 700);
    if('IntersectionObserver' in window) new IntersectionObserver(function(es){ visible = es[0].isIntersecting; }).observe(pant);
  }

  /* ---------- equipo: la franja aparece solo si hay personas ---------- */
  function equipo(){ var s = $('equipo'); if(s && s.querySelector('.eq-lista li')) s.hidden = false; }

  /* ---------- modos ---------- */
  var armada = false;
  function armar(){
    if(armada) return; armada = true;
    iconos(); pestanas(); pintarPregunta(); equipo(); miniatura();
    $('fc-voltear').addEventListener('click', voltear);
    $('fc-sig').addEventListener('click', siguienteTarjeta);
    $('qz-sig').addEventListener('click', siguientePregunta);
    $('pub-pais').addEventListener('click', function(e){ e.preventDefault(); if(window.HA_PAIS) HA_PAIS.cambiar(); pintarPais(); });
    pintarPais();
  }
  /* Sin sesión: muestra la portada. Devuelve false si la persona pidió el acceso (#ingresar o ?volver=). */
  window.HA_publica = function(){
    guardarSesion(false);
    if(pideAcceso()) return false;
    modo(true); document.title = TITULO; armar();
    if(window.VH_animar) VH_animar(PUB);
    return true;
  };
  /* Con sesión: oculta la portada y deja entrar a la Academy. */
  window.HA_conSesion = function(){
    guardarSesion(true);
    if(location.hash === '#ingresar') try{ history.replaceState(null, '', location.pathname + location.search); }catch(e){}
    if(D.classList.contains('ha-publica')){ modo(false); window.scrollTo(0, 0); }
  };
  /* Volver del acceso a la portada. */
  window.HA_volverPortada = function(){
    if(location.hash === '#ingresar') try{ history.replaceState(null, '', location.pathname); }catch(e){}
    if(window.HA_cerrarAcceso) HA_cerrarAcceso();
    window.HA_publica();
    var m = $('pub-main'); if(m) try{ m.focus({preventScroll:true}); }catch(e){}
  };

  /* "Ingresar" y el botón Atrás del navegador */
  window.addEventListener('hashchange', function(){
    if(location.hash === '#ingresar'){ if(window.HA_ingresar) HA_ingresar(); }
    else if(D.classList.contains('ha-publica') && window.HA_cerrarAcceso) HA_cerrarAcceso();
  });

  /* Primera vez después de este cambio: alguien con sesión abierta todavía no tiene la pista.
     Se mira si Firebase guardó un usuario (sin cargar nada) y, si lo hay, se pasa a la Academy sin esperar. */
  if(D.classList.contains('ha-publica') && window.indexedDB){
    try{
      var rq = indexedDB.open('firebaseLocalStorageDb');
      rq.onupgradeneeded = function(e){ e.target.transaction.abort(); };
      rq.onsuccess = function(){
        var db = rq.result;
        try{
          var g = db.transaction('firebaseLocalStorage', 'readonly').objectStore('firebaseLocalStorage').getAllKeys();
          g.onsuccess = function(){ if((g.result || []).some(function(k){ return /^firebase:authUser:/.test(k); })) window.HA_conSesion(); db.close(); };
        }catch(e){ db.close(); }
      };
    }catch(e){}
  }

  /* La portada se arma apenas carga, sin esperar a Firebase: es lo que ven los buscadores y quien llega sin sesión. */
  if(D.classList.contains('ha-publica')){
    document.title = TITULO;
    armar();
    var go = function(){ if(window.VH_animar) VH_animar(PUB); };
    if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  }
})();
