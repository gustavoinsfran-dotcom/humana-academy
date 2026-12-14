/* =====================================================================
   Humana Academy — portada pública (sin sesión), diciembre de 2026.
   - Sin sesión se ve la portada (#publica). Con sesión entra la Academy, como siempre.
     index.html marca <html> con ha-publica o ha-sesion antes de pintar (pista "ha_sesion" en localStorage).
     firebase-auth.js llama a HA_publica() cuando no hay usuario y a HA_conSesion() cuando lo hay.
   - "Ingresar" (#ingresar) abre el acceso de siempre. Con ?volver= (enlaces de otras páginas) va directo al acceso.
   - Capa por país: el HTML trae la versión Argentina; data-es guarda la de España.
   - Conceptos clave de la Doctrina (TARJ) para la demo de "Aprender". Las demos están en portada-vivo.js.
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
    TARJ = p === 'es' ? TARJ_ES : TARJ_AR; window.HA_TARJ = TARJ;
    try{ document.dispatchEvent(new Event('ha-pais')); }catch(e){}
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
  var TARJ = TARJ_AR;
  /* ---------- equipo: la franja aparece solo si hay personas ---------- */
  function equipo(){ var s = $('equipo'); if(s && s.querySelector('.eq-lista li')) s.hidden = false; }

  /* ---------- modos ---------- */
  var armada = false;
  function armar(){
    if(armada) return; armada = true;
    iconos(); equipo();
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
