/* Humana Academy · índice lateral de lectura (idea de Eduardo, diciembre de 2026).
   Se arma solo con los títulos (h2) que ya tiene el contenido pintado: no agrega ni cambia texto.
   Escritorio: índice fijo a la derecha, barra de avance, sección actual resaltada y leídas marcadas.
   Celular y tableta: botón "Índice" fijo abajo que abre la lista en un panel.
   Uso: HA_INDICE.armar(contenedor) después de pintar una lección, unidad, curso o la Doctrina. */
(function(){
  var MIN = 3;            /* con menos títulos no hace falta índice */
  var ESCRITORIO = '(min-width: 1100px)';
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)');
  var est = null;         /* estado del índice armado */

  function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
  function limpio(t){ return (t||'').replace(/\s+/g,' ').trim(); }

  /* Texto del título tal cual, sin etiquetas de estado ni ayudas para lectores de pantalla. */
  function rotulo(h){
    var c = h.cloneNode(true);
    c.querySelectorAll('.ac-tag, .mh-sr, [aria-hidden="true"]').forEach(function(x){ x.remove(); });
    var t = limpio(c.textContent);
    var lh = h.closest('.ic-lh'), k = lh && lh.querySelector('.mh-kicker');   /* lecciones del curso: "Lección 1 · título" */
    if(k && limpio(k.textContent)) t = limpio(k.textContent) + (t ? ' · ' + t : '');
    return t;
  }
  function visible(h){
    if(h.closest('.ic-indice, [hidden], details:not([open]), .ix')) return false;
    return !!(h.offsetWidth || h.offsetHeight || h.getClientRects().length);
  }
  function titulos(raiz){
    var lectura = raiz.querySelector('.reading'); if(!lectura) return { lectura:null, hs:[] };
    var hs = Array.prototype.filter.call(lectura.querySelectorAll('h2'), function(h){ return visible(h) && rotulo(h); });
    return { lectura:lectura, hs:hs };
  }

  function lista(hs, pre){
    return '<ol class="ix-l">' + hs.map(function(h, i){
      return '<li class="ix-i"><a href="#' + esc(h.id) + '" data-ix="' + i + '"><span class="ix-p" aria-hidden="true"></span>'
        + '<span class="ix-t">' + esc(rotulo(h)) + '</span><span class="mh-sr ix-sr"></span></a></li>';
    }).join('') + '</ol>';
  }
  function barra(id){
    return '<div class="ix-barra" id="' + id + '" role="progressbar" aria-label="Avance de lectura de la página" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" aria-valuetext="0 % leído"><i></i></div>';
  }

  function desarmar(){
    if(!est) return;
    window.removeEventListener('scroll', est.pedir);
    window.removeEventListener('resize', est.pedir);
    if(est.mo) est.mo.disconnect();
    [est.btn, est.hoja].forEach(function(x){ if(x && x.parentNode) x.parentNode.removeChild(x); });
    if(est.hoja && est.hoja.open) try{ est.hoja.close(); }catch(e){}
    document.body.classList.remove('ix-on');
    est = null;
  }

  function armar(raiz){
    desarmar();
    raiz = raiz || document.getElementById('app');
    var r = titulos(raiz);
    if(!r.lectura || r.hs.length < MIN) return null;
    r.hs.forEach(function(h, i){ if(!h.id) h.id = 'ix-' + (i+1); h.classList.add('ix-dest'); });

    /* Escritorio: columna a la derecha de la lectura. */
    var cont = r.lectura.parentElement; cont.classList.add('ix-con');
    var nav = document.createElement('nav');
    nav.className = 'ix'; nav.setAttribute('aria-label', 'Índice de la página');
    nav.innerHTML = '<span class="ix-k" aria-hidden="true">Índice</span>' + barra('ix-barra') + lista(r.hs);
    cont.appendChild(nav);

    /* Celular y tableta: botón fijo y panel. Van en el body para que no los mueva la animación de entrada. */
    var btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'ix-btn'; btn.id = 'ix-btn';
    btn.setAttribute('aria-haspopup', 'dialog'); btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'ix-hoja');
    btn.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true" focusable="false"><circle cx="4" cy="5" r="1.6"/><circle cx="4" cy="10" r="1.6"/><circle cx="4" cy="15" r="1.6"/><rect x="8" y="4.2" width="9" height="1.6" rx=".8"/><rect x="8" y="9.2" width="9" height="1.6" rx=".8"/><rect x="8" y="14.2" width="9" height="1.6" rx=".8"/></svg><span>Índice</span><i class="ix-btn-av" aria-hidden="true"><b></b></i>';
    var hoja = document.createElement('dialog');
    hoja.className = 'ix-hoja'; hoja.id = 'ix-hoja'; hoja.setAttribute('aria-labelledby', 'ix-hoja-t');
    hoja.innerHTML = '<div class="ix-hoja-in"><div class="ix-hoja-cab"><h2 id="ix-hoja-t" class="ix-hoja-t">Índice</h2>'
      + '<button type="button" class="ix-cerrar" aria-label="Cerrar el índice"><svg viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M5 5l10 10M15 5L5 15"/></svg></button></div>'
      + barra('ix-barra-hoja') + lista(r.hs) + '</div>';
    document.body.appendChild(btn); document.body.appendChild(hoja);
    document.body.classList.add('ix-on');

    est = { raiz:raiz, lectura:r.lectura, hs:r.hs, nav:nav, btn:btn, hoja:hoja, actual:-2, max:-1, pct:-1, tic:0 };
    est.items = [nav, hoja].map(function(n){ return Array.prototype.slice.call(n.querySelectorAll('.ix-i')); });
    est.pedir = function(){ if(est && !est.tic) est.tic = requestAnimationFrame(function(){ if(est){ est.tic = 0; medir(); } }); };

    [nav, hoja].forEach(function(n){
      n.addEventListener('click', function(e){
        var a = e.target.closest('a[data-ix]'); if(!a) return;
        e.preventDefault(); ir(+a.getAttribute('data-ix'));
      });
    });
    btn.addEventListener('click', abrirHoja);
    hoja.querySelector('.ix-cerrar').addEventListener('click', function(){ cerrarHoja(true); });
    hoja.addEventListener('click', function(e){ if(e.target === hoja) cerrarHoja(true); });   /* toque fuera del panel */
    hoja.addEventListener('close', function(){ btn.setAttribute('aria-expanded', 'false'); document.body.classList.remove('ix-abierto'); });

    window.addEventListener('scroll', est.pedir, { passive:true });
    window.addEventListener('resize', est.pedir);
    /* Si se pinta otra vista, el índice se va con ella. */
    if(window.MutationObserver){ est.mo = new MutationObserver(function(){ if(est && !est.nav.isConnected) desarmar(); }); est.mo.observe(raiz, { childList:true }); }
    medir();
    return est;
  }

  function cabecera(){ var h = document.querySelector('header.top'); return h ? h.getBoundingClientRect().height : 0; }

  /* Sección actual: el último título que ya pasó la línea de lectura, debajo de la cabecera fija. */
  function medir(){
    if(!est) return;
    if(!est.nav.isConnected){ desarmar(); return; }
    var top = cabecera(), linea = top + 56, vh = window.innerHeight;
    var doc = document.documentElement, fin = window.scrollY + vh >= doc.scrollHeight - 2;
    var actual = -1;
    for(var i = 0; i < est.hs.length; i++){ if(est.hs[i].getBoundingClientRect().top <= linea) actual = i; else break; }
    if(fin) actual = est.hs.length - 1;
    est.max = Math.max(est.max, fin ? est.hs.length : actual);
    if(actual !== est.actual) marcar(actual);
    else pintarLeidas();

    /* Avance de lectura del contenido (no de la página entera). */
    var rl = est.lectura.getBoundingClientRect();
    var ini = window.scrollY + rl.top - top, finL = window.scrollY + rl.bottom - vh;
    var p = finL <= ini ? 1 : (window.scrollY - ini) / (finL - ini);
    if(fin) p = 1;
    p = Math.max(0, Math.min(1, p));
    var pct = Math.round(p * 100);
    est.raiz.ownerDocument.querySelectorAll('.ix-barra').forEach(function(b){ b.firstChild.style.transform = 'scaleX(' + p + ')'; });
    var bb = est.btn.querySelector('.ix-btn-av b'); if(bb) bb.style.transform = 'scaleX(' + p + ')';
    if(pct !== est.pct){
      est.pct = pct;
      est.raiz.ownerDocument.querySelectorAll('.ix-barra').forEach(function(b){ b.setAttribute('aria-valuenow', pct); b.setAttribute('aria-valuetext', pct + ' % leído'); });
    }
  }
  function pintarLeidas(){
    est.items.forEach(function(lis){
      lis.forEach(function(li, i){
        var leida = i < est.max && i !== est.actual;
        if(li.classList.contains('leida') === leida) return;
        li.classList.toggle('leida', leida);
        li.querySelector('.ix-sr').textContent = leida ? ' (leída)' : (i === est.actual ? ' (sección actual)' : '');
      });
    });
  }
  function marcar(actual){
    est.actual = actual;
    est.items.forEach(function(lis, k){
      lis.forEach(function(li, i){
        var a = li.querySelector('a'), on = i === actual;
        li.classList.toggle('actual', on);
        if(on) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
        li.querySelector('.ix-sr').textContent = on ? ' (sección actual)' : '';
      });
      /* En el índice de escritorio, la actual siempre a la vista (se mueve la lista, no la página). */
      if(k === 0 && actual >= 0){
        var ol = est.nav.querySelector('.ix-l'), li = lis[actual];
        if(ol.scrollHeight > ol.clientHeight){
          var y = li.offsetTop - ol.offsetTop;
          if(y < ol.scrollTop || y + li.offsetHeight > ol.scrollTop + ol.clientHeight) ol.scrollTop = Math.max(0, y - ol.clientHeight / 3);
        }
      }
    });
    pintarLeidas();
  }

  /* Un toque en un título: desplazamiento suave hasta la sección (inmediato con "reducir movimiento"). */
  function ir(i){
    if(!est || !est.hs[i]) return;
    var h = est.hs[i], abierta = est.hoja.open;
    if(abierta) cerrarHoja(false);
    var suave = !(RM && RM.matches);
    h.scrollIntoView({ behavior: suave ? 'smooth' : 'auto', block: 'start' });
    if(!h.hasAttribute('tabindex')) h.setAttribute('tabindex', '-1');
    try{ h.focus({ preventScroll:true }); }catch(e){}
  }

  function abrirHoja(){
    if(!est) return;
    medir();
    try{ est.hoja.showModal(); }catch(e){ est.hoja.setAttribute('open', ''); }
    est.btn.setAttribute('aria-expanded', 'true');
    document.body.classList.add('ix-abierto');
    var lis = est.items[1], li = lis[Math.max(0, est.actual)];
    if(li){
      var a = li.querySelector('a'); try{ a.focus({ preventScroll:true }); }catch(e){}
      var ol = est.hoja.querySelector('.ix-l'); ol.scrollTop = Math.max(0, li.offsetTop - ol.offsetTop - ol.clientHeight / 3);
    }
  }
  function cerrarHoja(volver){
    if(!est || !est.hoja.open) return;
    try{ est.hoja.close(); }catch(e){ est.hoja.removeAttribute('open'); }
    if(volver) try{ est.btn.focus({ preventScroll:true }); }catch(e){}
  }

  window.HA_INDICE = { armar:armar, desarmar:desarmar, ir:ir, abrir:abrirHoja, cerrar:function(){ cerrarHoja(true); },
    estado:function(){ return est ? { actual:est.actual, leidas:est.items[0].filter(function(li){ return li.classList.contains('leida'); }).length, total:est.hs.length, avance:est.pct } : null; },
    escritorio:function(){ return !!(window.matchMedia && matchMedia(ESCRITORIO).matches); } };
})();
