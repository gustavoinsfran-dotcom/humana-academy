/* =====================================================================
   Humana Academy — portada pública, rediseño (diciembre de 2026).
   - Dispositivo: se escala para entrar en su caja (notebook en escritorio, teléfono en celular).
   - Hero: el recorrido avanza, los anillos se llenan y la pregunta responde "Correcto", en bucle.
   - Cómo se aprende: en escritorio la sección queda fija y el scroll cambia el paso.
     En el celular no se fija (parecía trabada): los pasos avanzan solos y se eligen con un toque.
   - Cifras: 6 escuelas, 9 troncos comunes, 40 unidades (datos del material de Karina).
   Las demos corren solo mientras se ven. Con "reducir movimiento", cada demo queda en su estado final.
   ===================================================================== */
(function(){
  var PUB = document.getElementById('publica'); if(!PUB) return;
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $$ = function(s, r){ return Array.prototype.slice.call((r || PUB).querySelectorAll(s)); };

  /* ---------- escala del dispositivo ---------- */
  function escalar(caja){
    var d = caja.querySelector('.disp'); if(!d) return;
    var f = function(){
      var cw = caja.clientWidth, ch = caja.clientHeight, dw = d.offsetWidth, dh = d.offsetHeight;
      if(!cw || !ch || !dw || !dh) return;
      d.style.setProperty('--k', Math.min(cw / dw, ch / dh, 1.2).toFixed(4));
    };
    f();
    if('ResizeObserver' in window) new ResizeObserver(f).observe(caja); else window.addEventListener('resize', f);
  }

  /* ---------- guion: pasos en orden, con pausa (mouse encima) y salto (clic o toque) ---------- */
  function Guion(pasos, total){ this.p = pasos; this.total = total; this.i = 0; this.tm = null; this.on = false; this.pausa = false; this.reinicio = null; }
  Guion.prototype.programar = function(d){ var g = this; clearTimeout(g.tm); if(!g.on || g.pausa) return; g.tm = setTimeout(function(){ g.sig(); }, d); };
  Guion.prototype.correr = function(){ this.parar(); this.on = true; this.i = 0; this.programar(this.p.length ? this.p[0][0] : 0); };
  Guion.prototype.sig = function(){
    var g = this;
    if(g.i < g.p.length){
      var x = g.p[g.i++]; x[1]();
      if(g.i < g.p.length) g.programar(Math.max(0, g.p[g.i][0] - x[0]));
      else if(g.total) g.programar(Math.max(400, g.total - x[0]));
    } else if(g.total){ if(g.reinicio) g.reinicio(); g.i = 0; g.programar(g.p.length ? g.p[0][0] : 0); }
  };
  Guion.prototype.parar = function(){ clearTimeout(this.tm); this.tm = null; this.on = false; };
  Guion.prototype.pausar = function(){ this.pausa = true; clearTimeout(this.tm); };
  Guion.prototype.seguir = function(){ this.pausa = false; this.programar(900); };
  Guion.prototype.saltar = function(){ if(!this.on) return; clearTimeout(this.tm); var p = this.pausa; this.pausa = false; this.sig(); this.pausa = p; if(p) clearTimeout(this.tm); };

  /* el mouse encima pausa; un clic o un toque adelanta la demo */
  function manejar(caja, actual){
    var pant = caja.querySelector('.pant'); if(!pant || RM) return;
    caja.classList.add('tocable');
    pant.addEventListener('pointerenter', function(e){ if(e.pointerType === 'mouse'){ var g = actual(); if(g) g.pausar(); } });
    pant.addEventListener('pointerleave', function(e){ if(e.pointerType === 'mouse'){ var g = actual(); if(g) g.seguir(); } });
    pant.addEventListener('click', function(){ var g = actual(); if(g) g.saltar(); });
  }

  function cls(el, quita, pone){ if(!el) return; (quita || []).forEach(function(c){ el.classList.remove(c); }); (pone || []).forEach(function(c){ el.classList.add(c); }); }
  var S = ['s1','s2','s3','s4','s5'];

  /* ---------- escenas ---------- */
  function escIni(e){
    var lis = $$('.app-cam li', e), cam = e.querySelector('.app-cam');
    function reset(){ cls(e, S); lis.forEach(function(l){ cls(l, ['ll','act']); }); cam.style.setProperty('--pr', 0); }
    function marcar(n){ lis.forEach(function(l, i){ l.classList.toggle('ll', i < n); l.classList.toggle('act', i === n); }); cam.style.setProperty('--pr', (Math.min(n, 5) / 5).toFixed(3)); }
    return { reset: reset, fin: function(){ cls(e, [], ['s1']); marcar(2); },
      pasos: [[200, function(){ cls(e, [], ['s1']); }], [1100, function(){ marcar(1); }], [2300, function(){ marcar(2); }], [3500, function(){ marcar(3); }]] };
  }
  function escQz(e){
    function reset(){ cls(e, S); }
    return { reset: reset, fin: function(){ cls(e, [], ['s2','s3']); },
      pasos: [[400, function(){ cls(e, [], ['s1']); }], [1500, function(){ cls(e, [], ['s2']); }], [2000, function(){ cls(e, [], ['s3']); }]] };
  }
  function escFc(e){
    var fc = e.querySelector('.fc2'), n = e.querySelector('#fc2-n'), t = e.querySelector('#fc2-t'), d = e.querySelector('#fc2-d'), i = 0;
    function tarj(){ return window.HA_TARJ || [[t.textContent, d.textContent]]; }
    function poner(){ var T = tarj(); i = i % T.length; n.textContent = i + 1; t.textContent = T[i][0]; d.textContent = T[i][1]; }
    document.addEventListener('ha-pais', poner);
    function reset(){ fc.classList.remove('vuelta'); }
    return { reset: reset, fin: function(){ poner(); fc.classList.add('vuelta'); },
      pasos: [[1600, function(){ fc.classList.add('vuelta'); }], [5200, function(){ fc.classList.remove('vuelta'); }],
              [5700, function(){ fc.classList.add('cambia'); }], [6000, function(){ i++; poner(); fc.classList.remove('cambia'); }]] };
  }
  function escTl(e){
    var ps = $$('.tl2-pasos li', e);
    function hasta(n){ ps.forEach(function(p, j){ p.classList.toggle('ya', j < n); }); }
    function reset(){ cls(e, S); hasta(0); }
    var pasos = [[300, function(){ cls(e, [], ['s1']); }], [800, function(){ cls(e, [], ['s2']); }], [1300, function(){ cls(e, [], ['s3']); }]];
    ps.forEach(function(p, j){ pasos.push([1900 + j * 550, function(){ hasta(j + 1); }]); });
    return { reset: reset, fin: function(){ cls(e, [], ['s3']); hasta(ps.length); }, pasos: pasos };
  }
  function escAp(e){
    var es = $$('.ap2-escs li', e), pp = $$('.ap2-pans p', e);
    function elegir(n){ es.forEach(function(x, j){ x.classList.toggle('on', j === n); }); pp.forEach(function(x, j){ x.classList.toggle('on', j === n); }); }
    var pasos = es.map(function(x, j){ return [j * 2600, function(){ elegir(j); }]; });
    return { reset: function(){ elegir(0); }, fin: function(){ elegir(0); }, pasos: pasos };
  }
  function escReg(e){
    var cs = $$('.rg2-circ li', e), hs = $$('.rg2-herr li', e);
    function hasta(n){ cs.forEach(function(c, j){ c.classList.toggle('ya', j < n); }); hs.forEach(function(h, j){ h.classList.toggle('ya', j < Math.ceil(n * hs.length / cs.length)); }); }
    var pasos = cs.map(function(c, j){ return [300 + j * 700, function(){ hasta(j + 1); }]; });
    return { reset: function(){ hasta(0); }, fin: function(){ hasta(cs.length); }, pasos: pasos };
  }
  function escCb(e){
    function reset(){ cls(e, S); }
    return { reset: reset, fin: function(){ cls(e, [], ['s2','s3','s4']); },
      pasos: [[400, function(){ cls(e, [], ['s1']); }], [1400, function(){ cls(e, [], ['s2']); }], [1900, function(){ cls(e, [], ['s3']); }], [3300, function(){ cls(e, [], ['s4']); }]] };
  }

  function preparar(e, esc, total){
    esc.g = new Guion(esc.pasos, total); esc.g.reinicio = esc.reset;
    esc.mostrar = function(){ e.classList.add('vis'); esc.g.parar(); esc.reset(); if(RM){ esc.fin(); return; } esc.g.correr(); };
    esc.ocultar = function(){ e.classList.remove('vis'); esc.g.parar(); };
    return esc;
  }

  /* ---------- se ve / no se ve ---------- */
  function alVer(el, si, no){
    if(!('IntersectionObserver' in window)){ si(); return; }
    new IntersectionObserver(function(es){ if(es[0].isIntersecting) si(); else no(); }).observe(el);
  }

  /* ---------- 1 · hero: recorrido y pregunta, en bucle ---------- */
  function hero(){
    var caja = PUB.querySelector('.hero-disp'); if(!caja) return;
    escalar(caja);
    var eI = caja.querySelector('.esc-ini'), eQ = caja.querySelector('.esc-qz');
    var ini = escIni(eI), qz = escQz(eQ);
    function inicio(){ eQ.classList.remove('vis'); qz.reset(); ini.reset(); eI.classList.add('vis'); }
    if(RM){ inicio(); ini.fin(); return; }
    var CAMBIO = 5400;
    var pasos = ini.pasos.concat([[CAMBIO, function(){ eI.classList.remove('vis'); eQ.classList.add('vis'); }]])
      .concat(qz.pasos.map(function(x){ return [CAMBIO + x[0], x[1]]; }));
    var g = new Guion(pasos, 9800); g.reinicio = inicio;
    manejar(caja, function(){ return g; });
    alVer(caja, function(){ if(!g.on){ inicio(); g.correr(); } }, function(){ g.parar(); });
    document.addEventListener('visibilitychange', function(){ if(document.hidden) g.parar(); else if(!g.on){ inicio(); g.correr(); } });
  }

  /* ---------- 5 · cómo se aprende: fija, cinco pasos ---------- */
  function pasos(){
    var sec = document.getElementById('como-se-aprende'); if(!sec) return;
    var pista = sec.querySelector('.p2-pista'), fijo = sec.querySelector('.p2-fijo'), lista = sec.querySelector('.p2-lista');
    var lis = $$('.p2-lista > li', sec), bs = $$('.p2-b', sec), caja = sec.querySelector('.p2-disp');
    escalar(caja);
    var F = { 'esc-fc': escFc, 'esc-tl': escTl, 'esc-ap': escAp, 'esc-reg': escReg, 'esc-cb': escCb };
    var TOT = { 'esc-fc': 6400, 'esc-tl': 6200, 'esc-ap': 15600, 'esc-reg': 5200, 'esc-cb': 7600 };
    var escs = $$('.esc', caja).map(function(e){ var k = e.className.split(' ')[1]; var x = preparar(e, F[k](e), TOT[k]); x.k = k; return x; });
    var act = -1, enVista = false;
    /* celular: sin fijar; cada paso dura lo que su demo y pasa al siguiente, hasta que la persona elige uno */
    var CEL = window.matchMedia ? matchMedia('(max-width: 860px)') : { matches: false };
    var reloj = sec.querySelector('.p2-reloj i'), auto = null, manual = false;
    function cel(){ return CEL.matches; }
    function programar(){
      clearTimeout(auto); auto = null;
      if(reloj){ reloj.style.transition = 'none'; reloj.style.transform = 'scaleX(0)'; }
      if(!cel() || RM || manual || !enVista || act < 0) return;
      var k = escs[act].k, d = TOT[k];
      if(reloj){ void reloj.offsetWidth; reloj.style.transition = 'transform ' + d + 'ms linear'; reloj.style.transform = 'scaleX(1)'; }
      auto = setTimeout(function(){ ir((act + 1) % 5); }, d);
    }
    function ir(n){
      if(n === act) return;
      escs.forEach(function(x, j){ if(j !== n) x.ocultar(); });
      lis.forEach(function(l, j){ l.classList.toggle('on', j === n); });
      bs.forEach(function(b, j){ if(j === n) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
      act = n; if(enVista) escs[n].mostrar();
      programar();
    }
    function rango(){ return Math.max(1, pista.offsetHeight - fijo.offsetHeight); }
    function medir(){
      if(cel()) return;
      var top = pista.getBoundingClientRect().top - parseFloat(getComputedStyle(fijo).top || 0);
      var p = Math.min(1, Math.max(0, -top / rango()));
      lista.style.setProperty('--p2', p.toFixed(3));
      ir(Math.min(4, Math.floor(p * 5)));
    }
    var pend = false;
    window.addEventListener('scroll', function(){ if(pend) return; pend = true; requestAnimationFrame(function(){ pend = false; medir(); }); }, {passive: true});
    window.addEventListener('resize', medir);
    bs.forEach(function(b, j){
      b.addEventListener('click', function(){
        if(cel()){ manual = true; sec.classList.add('p2-manual'); ir(j); programar(); return; }
        var y = window.scrollY + pista.getBoundingClientRect().top - parseFloat(getComputedStyle(fijo).top || 0) + rango() * (j + .5) / 5;
        try{ window.scrollTo({top: y, behavior: RM ? 'auto' : 'smooth'}); }catch(e){ window.scrollTo(0, y); }
      });
    });
    manejar(caja, function(){ return act >= 0 ? escs[act].g : null; });
    alVer(fijo, function(){ enVista = true; if(act >= 0) escs[act].mostrar(); programar(); }, function(){ enVista = false; escs.forEach(function(x){ x.g.parar(); }); programar(); });
    if(CEL.addEventListener) CEL.addEventListener('change', function(){ medir(); programar(); });
    medir(); if(act < 0) ir(0);
  }

  /* ---------- cifras: cuentan una vez al verse ---------- */
  function cifras(){
    var bs = $$('.pub-cifras .cnt'); if(!bs.length || RM) return;
    var hecho = false;
    alVer(bs[0], function(){
      if(hecho) return; hecho = true;
      bs.forEach(function(b){
        var n = +b.getAttribute('data-n'), t0 = null;
        b.textContent = '0';
        function paso(t){ if(!t0) t0 = t; var x = Math.min(1, (t - t0) / 1200); b.textContent = Math.round(n * (1 - Math.pow(1 - x, 3))); if(x < 1) requestAnimationFrame(paso); }
        requestAnimationFrame(paso);
      });
    }, function(){});
  }

  /* ---------- seis escuelas: se revela el detalle (mouse encima, o el botón) ---------- */
  function escuelas(){
    var sec = document.getElementById('escuelas'); if(!sec) return;
    alVer(sec, function(){ sec.classList.add('visto'); }, function(){});
    $$('.esc3', sec).forEach(function(c){
      var b = c.querySelector('.esc3-b'), d = c.querySelector('.esc3-d');
      /* "Para quién" solo cuando dice algo más que el nombre de la escuela (menos texto repetido) */
      var pq = d.querySelector('.esc3-para'), h = c.querySelector('h3');
      if(pq && h){ var q = pq.textContent.replace(/^\s*Para quién\s*/i, '').trim().toLowerCase(); if(q === h.textContent.trim().toLowerCase()) pq.hidden = true; }
      var x = document.createElement('button'); x.type = 'button'; x.className = 'mh-btn sm esc3-cerrar'; x.textContent = 'Volver'; d.appendChild(x);
      function abrir(v){ c.classList.toggle('abierta', v); b.setAttribute('aria-expanded', v ? 'true' : 'false'); try{ (v ? x : b).focus({preventScroll: true}); }catch(e){} }
      b.addEventListener('click', function(){ abrir(true); });
      x.addEventListener('click', function(){ abrir(false); });
      c.addEventListener('keydown', function(e){ if(e.key === 'Escape' && c.classList.contains('abierta')) abrir(false); });
    });
  }

  /* ---------- bloques de color: cada sección aparece desde el color de la anterior ---------- */
  function bloques(){
    if(RM || !('IntersectionObserver' in window)) return;
    var main = document.getElementById('pub-main'); if(!main) return;
    var secs = Array.prototype.filter.call(main.children, function(n){ return n.tagName === 'SECTION' || n.classList.contains('troncos-f'); });
    var prev = null;
    secs.forEach(function(sct){
      var bg = getComputedStyle(sct).backgroundColor;
      var lleno = bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent';
      if(prev && lleno && sct.tagName === 'SECTION' && !sct.hidden && prev !== bg && sct.getBoundingClientRect().top > innerHeight){
        sct.style.setProperty('--prev', prev); sct.classList.add('blq', 'pre');
        new IntersectionObserver(function(es, o){ if(es[0].isIntersecting){ sct.classList.remove('pre'); o.disconnect(); } }, {rootMargin: '0px 0px -30% 0px'}).observe(sct);
      }
      if(!sct.hidden && lleno) prev = bg;
    });
  }

  /* ---------- cursor: un anillo que sigue al mouse y se agranda sobre lo que se puede tocar ---------- */
  function cursor(){
    if(RM || !window.matchMedia || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    var c = document.createElement('span'); c.className = 'ha-cursor'; c.setAttribute('aria-hidden', 'true'); document.body.appendChild(c);
    var x = -100, y = -100, cx = -100, cy = -100, s = .35, ts = .35, pend = false;
    var SEL = 'a, button, summary, [role=tab], .tocable .pant';
    function mover(){
      pend = false; cx += (x - cx) * .22; cy += (y - cy) * .22; s += (ts - s) * .2;
      c.style.transform = 'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0) scale(' + s.toFixed(3) + ')';
      if(Math.abs(x - cx) > .3 || Math.abs(y - cy) > .3 || Math.abs(ts - s) > .01){ pend = true; requestAnimationFrame(mover); }
    }
    document.addEventListener('pointermove', function(e){
      if(e.pointerType !== 'mouse' || !document.documentElement.classList.contains('ha-publica')) return;
      x = e.clientX; y = e.clientY; c.classList.add('vivo');
      var t = e.target.closest ? e.target.closest(SEL) : null; ts = t ? 1 : .35; c.classList.toggle('sobre', !!t);
      if(!pend){ pend = true; requestAnimationFrame(mover); }
    }, {passive: true});
    document.documentElement.addEventListener('mouseleave', function(){ c.classList.remove('vivo'); });
  }

  /* bloques(): desde el 16/12/2026 la portada usa un solo fondo claro (feedback de diseño), así que ya no hay
     cambios de color entre secciones. Queda la función por si se vuelve a alternar. */
  function iniciar(){ hero(); pasos(); cifras(); escuelas(); cursor(); }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
