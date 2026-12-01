/* =====================================================================
   Humana Academy — portada pública, rediseño (diciembre de 2026).
   - Dispositivo: se escala para entrar en su caja (notebook en escritorio, teléfono en celular).
   - Hero: el recorrido avanza, los anillos se llenan y la pregunta responde "Correcto", en bucle.
   - Cómo se aprende: la sección queda fija; cada paso cambia la demo del dispositivo.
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

  /* ---------- guion: pasos con demora, en bucle mientras se ve ---------- */
  function Guion(pasos, total){ this.p = pasos; this.total = total; this.t = []; this.on = false; }
  Guion.prototype.correr = function(){
    var g = this; g.parar(); g.on = true;
    g.p.forEach(function(x){ g.t.push(setTimeout(x[1], x[0])); });
    if(g.total) g.t.push(setTimeout(function(){ if(g.on) g.correr(); }, g.total));
  };
  Guion.prototype.parar = function(){ this.t.forEach(clearTimeout); this.t = []; this.on = false; };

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
    esc.g = new Guion(esc.pasos, total);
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
    var ini = preparar(eI, escIni(eI), 0), qz = preparar(eQ, escQz(eQ), 0);
    if(RM){ ini.mostrar(); return; }
    var t = [], vivo = false;
    function ciclo(){
      qz.ocultar(); ini.mostrar();
      t.push(setTimeout(function(){ ini.ocultar(); qz.mostrar(); }, 5400));
      t.push(setTimeout(ciclo, 9800));
    }
    function parar(){ t.forEach(clearTimeout); t = []; ini.g.parar(); qz.g.parar(); vivo = false; }
    alVer(caja, function(){ if(!vivo){ vivo = true; ciclo(); } }, parar);
    document.addEventListener('visibilitychange', function(){ if(document.hidden) parar(); });
  }

  /* ---------- 5 · cómo se aprende: fija, cinco pasos ---------- */
  function pasos(){
    var sec = document.getElementById('como-se-aprende'); if(!sec) return;
    var pista = sec.querySelector('.p2-pista'), fijo = sec.querySelector('.p2-fijo'), lista = sec.querySelector('.p2-lista');
    var lis = $$('.p2-lista > li', sec), bs = $$('.p2-b', sec), caja = sec.querySelector('.p2-disp');
    escalar(caja);
    var F = { 'esc-fc': escFc, 'esc-tl': escTl, 'esc-ap': escAp, 'esc-reg': escReg, 'esc-cb': escCb };
    var TOT = { 'esc-fc': 6400, 'esc-tl': 6200, 'esc-ap': 15600, 'esc-reg': 5200, 'esc-cb': 7600 };
    var escs = $$('.esc', caja).map(function(e){ var k = e.className.split(' ')[1]; return preparar(e, F[k](e), TOT[k]); });
    var act = -1, enVista = false;
    function ir(n){
      if(n === act) return;
      escs.forEach(function(x, j){ if(j !== n) x.ocultar(); });
      lis.forEach(function(l, j){ l.classList.toggle('on', j === n); });
      bs.forEach(function(b, j){ if(j === n) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
      act = n; if(enVista) escs[n].mostrar();
    }
    function rango(){ return Math.max(1, pista.offsetHeight - fijo.offsetHeight); }
    function medir(){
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
        var y = window.scrollY + pista.getBoundingClientRect().top - parseFloat(getComputedStyle(fijo).top || 0) + rango() * (j + .5) / 5;
        try{ window.scrollTo({top: y, behavior: RM ? 'auto' : 'smooth'}); }catch(e){ window.scrollTo(0, y); }
      });
    });
    alVer(fijo, function(){ enVista = true; if(act >= 0) escs[act].mostrar(); }, function(){ enVista = false; escs.forEach(function(x){ x.g.parar(); }); });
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

  function iniciar(){ hero(); pasos(); cifras(); }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
