/* =====================================================================
   Humana Academy — capa visual y movimiento (rediseño, noviembre de 2026).
   Sello de círculos concéntricos (portada de la Doctrina), camino del recorrido,
   rueda de los nueve troncos, anillos de avance, línea de tiempo del caso Antonio.
   Reglas: solo CSS, SVG y JS propio. Se anima opacidad y transform. Con "reducir
   movimiento" todo queda quieto en su estado final.
   Animación: la clase hv-obs marca una pieza; IntersectionObserver le agrega .on
   al entrar en pantalla. hv-a = aparece subiendo (retraso con --i).
   Las figuras solo usan palabras que ya están en el material: las toman del texto.
   ===================================================================== */
(function(){
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function e(s){ return String(s==null?'':s).replace(/[&<>"]/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
  function dos(n){ return (n<10?'0':'')+n; }

  /* ---------- Sello: círculos concéntricos ---------- */
  window.VH_sello = function(clase, n){
    n = n || 6; var c = '';
    for(var i=0;i<n;i++) c += '<circle cx="0" cy="0" r="'+(40+i*52)+'" style="--i:'+(n-1-i)+'" class="vh-r"/>';
    return '<svg class="vh-sello '+(clase||'')+'" viewBox="-330 -330 660 660" aria-hidden="true" focusable="false">'+c+'</svg>';
  };

  /* ---------- Anillo de avance: dos mitades que giran (solo transform) ---------- */
  window.VH_anillo = function(pct, clase){
    pct = Math.max(0, Math.min(100, Math.round(pct||0)));
    var g = Math.round(pct*3.6), g1 = Math.min(g,180), g2 = Math.max(0,g-180);
    return '<span class="vh-anillo'+(clase?' '+clase:'')+'" style="--g1:'+g1+'deg;--g2:'+g2+'deg" aria-hidden="true"><span class="h der"><i></i></span><span class="h izq"><i></i></span></span>';
  };

  /* ---------- Rueda de los nueve troncos ----------
     troncos: [{n,id,t,sub}]; ok(id) → completado; abre(id) → string onclick o '' si no hay contenido. */
  window.VH_rueda = function(troncos, ok, abre){
    var arcos = '', nodos = '', R = 150;
    troncos.forEach(function(t,i){
      var a0 = (-90 + i*40 + 4) * Math.PI/180, a1 = (-90 + (i+1)*40 - 4) * Math.PI/180;
      var hecho = ok(t.id);
      arcos += '<path class="vh-arco'+(hecho?' ok':'')+'" style="--i:'+i+'" d="M'+(R*Math.cos(a0)).toFixed(1)+' '+(R*Math.sin(a0)).toFixed(1)+' A'+R+' '+R+' 0 0 1 '+(R*Math.cos(a1)).toFixed(1)+' '+(R*Math.sin(a1)).toFixed(1)+'"/>';
      var am = (-90 + i*40) * Math.PI/180, x = 50 + 50*Math.cos(am), y = 50 + 50*Math.sin(am);
      var lado = Math.cos(am) > .3 ? 'der' : Math.cos(am) < -.3 ? 'izq' : 'cen';
      var on = abre(t.id);
      nodos += '<li class="vh-nodo '+lado+(hecho?' ok':'')+'" style="--i:'+i+';left:'+x.toFixed(2)+'%;top:'+y.toFixed(2)+'%">'
        + (on ? '<button type="button" onclick="'+on+'">' : '<span class="vh-nodo-in">')
        + '<span class="pt" aria-hidden="true">'+dos(t.n)+'</span><span class="tx"><b>'+e(t.t)+'</b><small>'+e(t.sub)+'</small>'+(hecho?'<span class="mh-sr"> · completado</span>':'')+'</span>'
        + (on ? '</button>' : '</span>') + '</li>';
    });
    return '<div class="vh-rueda hv-obs"><svg class="vh-rueda-svg" viewBox="-200 -200 400 400" aria-hidden="true" focusable="false">'
      + '<circle r="150" class="vh-guia"/>'+arcos+'<path class="vh-flecha" d="M-14 -158 l10 8 -10 8"/></svg>'
      + '<div class="vh-centro" aria-hidden="true"><span class="vh-serif">Nueve</span><span>troncos comunes</span></div>'
      + '<ol class="vh-nodos" aria-label="Los nueve troncos, en orden">'+nodos+'</ol></div>';
  };

  /* ---------- Pregunta central de la Doctrina (se toma del texto, tal cual) ---------- */
  window.VH_pregunta = function(body){
    var m = /<strong>\s*Pregunta central:\s*<\/strong>\s*([^<]+)/.exec(body||'');
    return m ? m[1].trim() : '';
  };
  window.VH_cita = function(texto, pie, clase){
    if(!texto) return '';
    return '<figure class="vh-cita hv-obs '+(clase||'')+'"><blockquote><span class="vh-cita-k">Pregunta central:</span> <span class="vh-serif">'+texto+'</span></blockquote>'+(pie?'<figcaption>'+e(pie)+'</figcaption>':'')+'</figure>';
  };

  /* ---------- Caso Antonio como línea de tiempo ----------
     Se arma con las frases del caso (sección "Caso docente longitudinal: Antonio").
     Si el texto cambia y no se encuentran, no se dibuja nada. */
  function txt(h){ var d=document.createElement('div'); d.innerHTML=h; return d.textContent.replace(/\s+/g,' ').trim(); }
  window.VH_antonio = function(body){
    var t = txt(body||'');
    var basal = /Situación basal ficticia: ([^.]+)\./.exec(t);
    var obs = /Durante tres días, su cuidadora observa ([^.]+)\./.exec(t);
    var sec = /Secuencia docente: (.+?)\.(\s|$)/.exec(t);
    var nota = /(Estos datos requieren [^.]+\.)/.exec(t);
    if(!basal || !obs || !sec) return '';
    var cambios = obs[1].split(/, | y (?=necesidad|aumento|mayor)/).map(function(s){ return s.trim(); }).filter(Boolean);
    var pasos = sec[1].split(/;\s*/).map(function(s){ return s.replace(/^\d\)\s*/,'').trim(); }).filter(Boolean);
    var li = '<li class="vh-tl-p basal" style="--i:0"><span class="vh-tl-h" aria-hidden="true"></span><div><span class="vh-tl-k">Situación basal</span><p>'+e(basal[1])+'.</p></div></li>'
      + '<li class="vh-tl-p cambio" style="--i:1"><span class="vh-tl-h" aria-hidden="true"></span><div><span class="vh-tl-k">Durante tres días, su cuidadora observa</span><ul class="vh-tl-ch">'
      + cambios.map(function(c,i){ return '<li style="--j:'+i+'">'+e(c)+'</li>'; }).join('') + '</ul></div></li>'
      + pasos.map(function(p,i){ return '<li class="vh-tl-p paso" style="--i:'+(i+2)+'"><span class="vh-tl-h" aria-hidden="true">'+(i+1)+'</span><div><p>'+e(p)+'</p></div></li>'; }).join('');
    return '<figure class="vh-tl hv-obs" aria-label="Caso Antonio en línea de tiempo"><ol>'+li+'</ol>'
      + (nota?'<figcaption>'+e(nota[1])+'</figcaption>':'') + '</figure>';
  };

  /* ---------- Confirmación al aprobar ---------- */
  window.VH_ok = function(){
    return '<span class="vh-okm" aria-hidden="true"><svg viewBox="0 0 48 48"><circle class="c3" cx="24" cy="24" r="22"/><circle class="c2" cx="24" cy="24" r="15"/><circle class="c1" cx="24" cy="24" r="9"/><path class="t" d="M19.5 24.2l3.2 3.2 6-6.4"/></svg></span>';
  };

  /* ---------- Movimiento ---------- */
  var io = null, fijo = false;
  window.VH_animar = function(raiz){
    raiz = raiz || document;
    document.body.classList.add('vh-listo');
    var obs = raiz.querySelectorAll('.hv-obs:not(.on)');
    if(RM || !('IntersectionObserver' in window)){ for(var i=0;i<obs.length;i++) obs[i].classList.add('on'); fijo = true; rieles(); return; }
    if(!io) io = new IntersectionObserver(function(es){ es.forEach(function(en){ if(en.isIntersecting){ en.target.classList.add('on'); io.unobserve(en.target); } }); }, {threshold:.15, rootMargin:'0px 0px -6% 0px'});
    for(var j=0;j<obs.length;j++) io.observe(obs[j]);
    rieles();
  };
  /* Rieles que se dibujan con el scroll (camino y caso Antonio): scaleY de 0 a 1. */
  function rieles(){
    var vh = window.innerHeight;
    var cs = document.querySelectorAll('.vh-camino, .vh-tl');
    for(var i=0;i<cs.length;i++){
      var c = cs[i], r = c.getBoundingClientRect();
      if(c.classList.contains('vh-sigue')){ seguir(c, r, vh); continue; }
      var p = fijo ? 1 :Math.max(0, Math.min(1, (vh*0.75 - r.top) / Math.max(1, r.height)));
      c.style.setProperty('--dib', p.toFixed(3));
      var items = c.querySelectorAll('.vh-paso, .vh-tl-p');
      for(var k=0;k<items.length;k++){ if(fijo || items[k].getBoundingClientRect().top < vh*0.85) items[k].classList.add('on'); }
      if(c.classList.contains('vh-camino')){
        var riel = c.querySelector('.vh-riel'), act = c.querySelector('.vh-paso.actual .vh-hito');
        if(!act){ var oks = c.querySelectorAll('.vh-paso.fin .vh-hito'); act = oks[oks.length-1]; }
        if(riel){ var h = act ? (act.getBoundingClientRect().top + act.offsetHeight/2 - r.top - riel.offsetTop) : 0; riel.style.setProperty('--hecho', Math.max(0,h)+'px'); }
      }
    }
  }
  /* Camino que acompaña el scroll (portada): la línea magenta llega hasta la mitad de la pantalla
     y marca cada paso que pasa; el paso donde está queda resaltado. Solo transform (scaleY). */
  function seguir(c, r, vh){
    var riel = c.querySelector('.vh-riel'); if(!riel) return;
    var pasos = c.querySelectorAll('.vh-paso');
    var top = r.top + riel.offsetTop, alto = Math.max(1, riel.offsetHeight);
    var h = fijo ? alto : Math.max(0, Math.min(alto, vh * 0.55 - top));
    c.style.setProperty('--dib', '1');
    c.style.setProperty('--avance', (h / alto).toFixed(4));
    var ult = -1;
    for(var k=0;k<pasos.length;k++){
      var p = pasos[k], hi = p.querySelector('.vh-hito');
      if(fijo || p.getBoundingClientRect().top < vh*0.85) p.classList.add('on');
      var hr = hi ? hi.getBoundingClientRect() : p.getBoundingClientRect();
      var ya = fijo || (hr.top + hr.height/2) <= top + h + 1;
      p.classList.toggle('ya', ya);
      if(ya) ult = k;
    }
    if(fijo) ult = 0;
    for(var j=0;j<pasos.length;j++) pasos[j].classList.toggle('act', j === ult);
  }
  window.VH_fijar = function(){ fijo = true; rieles(); };
  var tick = false;
  window.addEventListener('scroll', function(){ if(fijo||tick) return; tick = true; requestAnimationFrame(function(){ rieles(); tick = false; }); }, {passive:true});
  window.addEventListener('resize', function(){ rieles(); });

  /* ---------- Transición suave entre pantallas ---------- */
  window.VH_entrar = function(el){
    if(!el || RM) return;
    el.classList.remove('vh-entra'); void el.offsetWidth; el.classList.add('vh-entra');
  };
})();
