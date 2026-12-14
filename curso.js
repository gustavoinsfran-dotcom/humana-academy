/* Humana Academy · curso de insuficiencia cardíaca (material de Karina, diciembre de 2026).
   Pinta un documento con "curso: true": lecciones, perfiles por escuela, ejemplos como diálogo,
   tarjetas, caso de Carmen en línea de tiempo, simulación por roles, ficha imprimible y evaluación escrita.
   El texto es el de academia-contenido.json, tal cual: acá solo se le da forma.
   Las respuestas escritas y la ficha no se guardan en ningún lado (son datos de salud): solo se guarda si aprobó. */
(function(){
  var A = window.HA_AC;
  /* Estilos propios del curso (se cargan acá para no tocar la cabecera de index.html). */
  (function(){ if(document.getElementById('curso-css')) return; var l=document.createElement('link'); l.id='curso-css'; l.rel='stylesheet'; l.href='curso.css?v=1'; document.head.appendChild(l); })();

  function esc(s){ return A.esc(s); }
  function txt(el){ return (el&&el.textContent||'').replace(/\s+/g,' ').trim(); }

  /* ---------- perfiles ---------- */
  /* Qué escuela se reconoce en cada etiqueta del material. Fisioterapia / Kinesiología ve todo abierto. */
  function escuelasDe(label){
    var l=(label||'').trim();
    if(/^(Medicina y enfermería|Enfermería y medicina)\b/i.test(l)) return ['medicos','enfermeria'];
    if(/^Medicina\b/.test(l)) return ['medicos'];
    if(/^Enfermería\b/.test(l)) return ['enfermeria'];
    if(/^Paciente y cuidador\b/.test(l)) return ['cuidadores','pacientes'];
    if(/^(Unidad administrativa|Humana Intelligen y unidad administrativa)\b/.test(l)||/controlador administrativo/i.test(l)) return ['coordinacion'];
    return null;
  }
  var ROLES_SIM={paciente:'Paciente y cuidador', enfermeria:'Enfermería', medicina:'Medicina', administrativo:'Apoyo administrativo'};
  var ROL_ESC={paciente:['cuidadores','pacientes'], enfermeria:['enfermeria'], medicina:['medicos'], administrativo:['coordinacion']};
  function abiertoTodo(escuela){ return !escuela || escuela==='kinesiologia'; }

  /* ---------- cuerpo ---------- */
  var RE_LEC=/^(Lección \d+)\.\s*(.*)$/;
  function tituloLeccion(t){ var m=RE_LEC.exec(t); return m?{k:m[1], t:m[2]}:{k:'', t:t}; }

  /* html: función que limpia y resuelve el país (la de index.html). */
  function cuerpo(d, o){
    var secs=d.secciones||[], out='', i=0, idx=[];
    while(i<secs.length){
      var s=secs[i];
      if(s.leccion){
        var n=s.leccion, head=s.forma==='leccion'?s:null, tl=head?tituloLeccion(o.L(head.t)):{k:'Lección '+n,t:''};
        idx.push({id:'leccion-'+n, t:tl.k+(tl.t?' · '+tl.t:'')});
        out+='<section class="ic-leccion" id="leccion-'+n+'" aria-labelledby="lt_'+n+'"'+(head&&head.tarjetas?' data-tarjetas="1"':'')+'>'
          +'<header class="ic-lh"><span class="ic-ln" aria-hidden="true">'+n+'</span><div><span class="mh-kicker">'+esc(tl.k)+'</span><h2 id="lt_'+n+'">'+esc(tl.t)+'</h2></div></header>'
          +(head?'<div class="ic-lb content">'+o.html(head.body)+'</div>':'');
        i+= head?1:0;
        while(i<secs.length && secs[i].leccion===n && secs[i].forma!=='leccion'){
          var x=secs[i];
          out+='<section class="ac-sec ic-sub content" id="s_'+esc(x.id)+'"'+(x.tarjetas?' data-tarjetas="1"':'')+'><h3>'+esc(o.L(x.t))+'</h3>'+o.html(x.body).replace(/<(\/?)h3>/g,'<$1h4>')+'</section>';
          i++;
        }
        out+='</section>';
        continue;
      }
      idx.push({id:'s_'+s.id, t:o.L(s.t)});
      out+='<section class="ac-sec ic-suelta content'+(s.forma?' ic-'+s.forma:'')+'" id="s_'+esc(s.id)+'"'+(s.forma?' data-forma="'+esc(s.forma)+'"':'')+'><h2>'+esc(o.L(s.t))+'</h2>'+o.html(s.body)+'</section>';
      i++;
    }
    if(d.evaluacion) idx.push({id:'ic-ev', t:o.L(d.evaluacion.t)});
    var nav='<nav class="ic-indice" aria-label="Contenido del curso"><span class="mh-kicker">Contenido del curso</span><ol>'
      +idx.map(function(x){ return '<li><a href="#'+esc(x.id)+'" onclick="return HA_CURSO.ir(\''+esc(x.id)+'\')">'+esc(x.t)+'</a></li>'; }).join('')+'</ol></nav>';
    return nav+'<div class="ic-curso">'+out+'</div>';
  }
  function ir(id){
    var el=document.getElementById(id); if(!el) return false;
    el.scrollIntoView({block:'start'});
    var h=el.matches('h1,h2,h3,h4,li,section')?el:null; if(h){ if(!h.hasAttribute('tabindex')) h.setAttribute('tabindex','-1'); try{ h.focus({preventScroll:true}); }catch(e){} }
    return false;
  }

  /* ---------- transformaciones sobre el texto ya pintado (sin cambiar palabras) ---------- */
  /* Aplica f a los tramos de texto de un HTML (fuera de etiquetas). */
  function enTexto(h, f){ return h.split(/(<[^>]+>)/).map(function(x){ return x.charAt(0)==='<'?x:f(x); }).join(''); }
  /* Reglas que van siempre resaltadas: llamar al teléfono de emergencias (antes 112 o 107/911), sin esperar, de inmediato, valoración urgente. */
  var RE_URG=/(teléfono de emergencias de tu lugar|\b112\b|107 \(SAME\) o 911|sin esperar|de inmediato|valoración urgente)/;
  function resaltar(el){
    el.innerHTML=enTexto(el.innerHTML, function(t){
      if(!RE_URG.test(t)) return t;
      return t.split(/(?<=[.?!])(\s+)/).map(function(f){ return RE_URG.test(f)?'<mark class="ic-urg">'+f+'</mark>':f; }).join('');
    });
  }
  /* Frases entre comillas «…» como burbujas de diálogo. Los términos citados («ligeramente reducida») quedan como texto. */
  function burbujas(el){
    var h=el.innerHTML, partes=h.split(/(<[^>]+>)/), antes='';
    el.innerHTML=partes.map(function(x){
      if(x.charAt(0)==='<'){ return x; }
      var r=x.replace(/«([^»]+)»/g, function(m,q,pos,todo){
        var prev=(antes+todo.slice(0,pos)).slice(-12);
        if(/aparecer\s$/.test(prev)) return m;
        return '<span class="ic-bur'+(/\bAnot[aá]\b/.test(q)?' tarea':'')+'">'+m+'</span>';
      });
      antes+=x; return r;
    }).join('');
  }

  function decorar(raiz, d, o){
    var curso=raiz.querySelector('.ic-curso'); if(!curso) return;
    var escuela=o.escuela;
    /* 1. Objetivo de cada lección arriba ("Al terminar…"). */
    curso.querySelectorAll('.ic-lb > p:first-child').forEach(function(p){
      if(!/^Al terminar/.test(txt(p))) return;
      var b=document.createElement('div'); b.className='ic-obj'; b.innerHTML='<span class="mh-kicker">Objetivo</span>';
      p.parentNode.insertBefore(b,p); b.appendChild(p);
    });
    /* 2. Referencias al pie de cada lección (o de su apartado), en letra chica. */
    var RE_REF=/^(Referencia|Referencias|Fuente|Fuentes)\b/;
    function pie(cont, ps){
      if(!ps.length) return;
      var f=document.createElement('footer'); f.className='ic-refs'; f.setAttribute('aria-label','Referencias');
      ps.forEach(function(p){ f.appendChild(p); }); cont.appendChild(f);
    }
    curso.querySelectorAll('.ic-leccion').forEach(function(l){ pie(l, Array.prototype.filter.call(l.querySelectorAll('p'), function(p){ return RE_REF.test(txt(p)); })); });
    curso.querySelectorAll('.ic-suelta').forEach(function(s){ pie(s, Array.prototype.filter.call(s.querySelectorAll(':scope > p'), function(p){ return RE_REF.test(txt(p)); })); });
    /* 3. Resaltado de las reglas de urgencia y 4. burbujas. */
    curso.querySelectorAll('p, li').forEach(function(el){ if(el.closest('.ic-refs')) return; if(el.querySelector('p,li')) return; resaltar(el); burbujas(el); });
    /* 5. Perfiles: cada escuela ve primero su parte y las demás plegadas. */
    curso.querySelectorAll('ul').forEach(function(ul){
      var lis=Array.prototype.slice.call(ul.children);
      var cls=lis.map(function(li){ var s=li.querySelector(':scope > strong'); return s?escuelasDe(txt(s)):null; });
      if(!lis.length || cls.some(function(c){ return !c; })) return;
      ul.classList.add('ic-perfiles');
      var todo=abiertoTodo(escuela), mios=[], otros=[];
      lis.forEach(function(li,i){
        li.classList.add('ic-pf'); li.setAttribute('data-pf',cls[i].join(' '));
        if(todo) return;
        if(cls[i].indexOf(escuela)>=0){ li.classList.add('mio'); mios.push(li); } else otros.push(li);
      });
      if(todo) return;
      mios.forEach(function(li){ var b=document.createElement('span'); b.className='ic-tuya'; b.textContent='Tu parte'; li.insertBefore(b,li.firstChild); });
      otros.forEach(function(li){
        var s=li.querySelector(':scope > strong'), lab=txt(s).replace(/\.$/,'');
        var det=document.createElement('details'); det.className='ic-pf-otro';
        var sum=document.createElement('summary'); sum.textContent=lab; det.appendChild(sum);
        var c=document.createElement('div'); s.remove(); while(li.firstChild) c.appendChild(li.firstChild); det.appendChild(c);
        li.appendChild(det); li.classList.add('otro');
      });
      mios.concat(otros).forEach(function(li){ ul.appendChild(li); });
    });
    /* 6. Listas de medicación y de observación como tarjetas. */
    curso.querySelectorAll('[data-tarjetas] ul').forEach(function(ul){
      if(ul.classList.contains('ic-perfiles')) return;
      var lis=Array.prototype.slice.call(ul.children);
      if(!lis.length || !lis.every(function(li){ return li.querySelector(':scope > strong'); })) return;
      ul.classList.add('ic-tarjetas');
    });
    /* 7. El caso de Carmen como línea de tiempo (el componente del caso Antonio). */
    var car=curso.querySelector('[data-forma="carmen"]'); if(car) carmen(car);
    /* 8. La simulación por roles en cuatro pasos. */
    var sim=curso.querySelector('[data-forma="simulacion"]'); if(sim) simulacion(sim, d, escuela);
    /* 9. Ficha "Cómo estoy cuando estoy bien" para completar e imprimir. */
    var pr=curso.querySelector('[data-forma="practica"]'); if(pr) ficha(pr);
    /* 10. "Lo esencial": las reglas resaltadas de cada lección y del caso, juntas al final. */
    curso.querySelectorAll('.ic-leccion, [data-forma="carmen"]').forEach(function(c){
      var ms=Array.prototype.map.call(c.querySelectorAll('mark.ic-urg'), function(m){ return txt(m); });
      if(!ms.length) return;
      var a=document.createElement('aside'); a.className='ic-esencial'; a.setAttribute('aria-label','Lo esencial');
      a.innerHTML='<span class="mh-kicker">Lo esencial</span><ul>'+ms.map(function(m){ return '<li>'+esc(m)+'</li>'; }).join('')+'</ul>';
      var f=c.querySelector(':scope > .ic-refs'); c.insertBefore(a,f||null);
    });
  }

  function carmen(sec){
    var hijos=Array.prototype.slice.call(sec.children).filter(function(x){ return x.tagName!=='H2'; });
    var intro=hijos[0]; if(!intro||intro.tagName!=='P') return;
    var grupos=[], g=null, resto=[];
    hijos.slice(1).forEach(function(el){
      if(el.tagName==='H3' && /escena/i.test(txt(el)) && !resto.length){ g={h:el, ps:[]}; grupos.push(g); return; }
      if(el.tagName==='H3'||resto.length||!g){ resto.push(el); return; }
      g.ps.push(el);
    });
    if(grupos.length<3) return;
    var fig=document.createElement('figure'); fig.className='vh-tl hv-obs ic-tl'; fig.setAttribute('aria-label','Caso de Carmen en línea de tiempo');
    var ol=document.createElement('ol');
    var li0=document.createElement('li'); li0.className='vh-tl-p basal'; li0.style.setProperty('--i',0);
    li0.innerHTML='<span class="vh-tl-h" aria-hidden="true"></span><div><span class="vh-tl-k">Situación basal</span></div>';
    li0.querySelector('div').appendChild(intro); ol.appendChild(li0);
    grupos.forEach(function(x,i){
      var li=document.createElement('li'); li.className='vh-tl-p paso'+(i===grupos.length-1?' urg':''); li.style.setProperty('--i',i+1);
      li.id='carmen-escena-'+(i+1);
      li.innerHTML='<span class="vh-tl-h" aria-hidden="true">'+(i+1)+'</span><div></div>';
      var dv=li.querySelector('div'), h=document.createElement('h3'); h.className='vh-tl-k'; h.textContent=txt(x.h); dv.appendChild(h);
      x.ps.forEach(function(p){ dv.appendChild(p); }); x.h.remove();
      ol.appendChild(li);
    });
    fig.appendChild(ol);
    sec.insertBefore(fig, resto[0]||null);
  }

  function simulacion(sec, d, escuela){
    var s=(d.secciones||[]).filter(function(x){ return x.forma==='simulacion'; })[0]||{}, roles=s.roles||[];
    var hijos=Array.prototype.slice.call(sec.children).filter(function(x){ return x.tagName!=='H2'; });
    var pasos=[], g=null, antes=[];
    hijos.forEach(function(el){
      if(el.tagName==='H3'){ g={h:el, ps:[]}; pasos.push(g); return; }
      if(!g){ antes.push(el); return; }
      g.ps.push(el);
    });
    if(pasos.length!==4) return;
    var ol=document.createElement('ol'); ol.className='ic-sim hv-obs';
    pasos.forEach(function(p,i){
      var li=document.createElement('li'); li.className='ic-paso'; li.style.setProperty('--i',i);
      var m=/^(\d+)\.\s*(.*)$/.exec(txt(p.h))||[0,i+1,txt(p.h)];
      var rs=(roles[i]||[]).map(function(r,j){
        var mio=escuela&&(ROL_ESC[r]||[]).indexOf(escuela)>=0;
        return '<li class="ic-rol'+(j===0?' lidera':'')+(mio?' mio':'')+'">'+esc(ROLES_SIM[r]||r)+(mio?' <span class="ic-tu">tu rol</span>':'')+'</li>';
      }).join('');
      li.innerHTML='<span class="ic-pn" aria-hidden="true">'+esc(m[1])+'</span><div class="ic-pc"><h3><span class="mh-sr">Paso '+esc(m[1])+': </span>'+esc(m[2])+'</h3>'
        +(rs?'<ul class="ic-roles" aria-label="Rol en este paso">'+rs+'</ul>':'')+'</div>';
      var c=li.querySelector('.ic-pc'); p.ps.forEach(function(x){ c.appendChild(x); }); p.h.remove();
      ol.appendChild(li);
    });
    sec.appendChild(ol);
  }

  /* La ficha: cada "__________" pasa a ser un campo. No se guarda en ningún lado. */
  function ficha(sec){
    var h=Array.prototype.filter.call(sec.querySelectorAll('h3'), function(x){ return /Cómo estoy cuando estoy bien/.test(txt(x)); })[0];
    if(!h) return;
    var nodos=[h], el=h.nextElementSibling;
    while(el && el.tagName!=='H3'){ nodos.push(el); el=el.nextElementSibling; }
    var ul=nodos.filter(function(x){ return x.tagName==='UL'; })[0]; if(!ul) return;
    var n=0;
    Array.prototype.forEach.call(ul.children, function(li){
      var t=li.textContent, partes=t.split(/_{5,}/);
      li.innerHTML=partes.map(function(p,i){
        if(i===partes.length-1) return esc(p);
        n++; var lab=(partes.slice(0,i+1).join(' … ')).replace(/\s+/g,' ').trim();
        return esc(p)+'<input class="ic-blank" type="text" id="ficha_'+n+'" autocomplete="off" spellcheck="false" aria-label="'+esc(lab+' …')+'">';
      }).join('');
    });
    var box=document.createElement('div'); box.className='ic-ficha'; box.id='ic-ficha';
    sec.insertBefore(box, h);
    nodos.forEach(function(x){ box.appendChild(x); });
    var pie=document.createElement('div'); pie.className='ic-ficha-pie';
    pie.innerHTML='<p class="ic-nota">Se completa en pantalla y se imprime. No se guarda: son datos de salud.</p><div class="qa"><button type="button" class="mh-btn pa" id="btnFicha" onclick="HA_CURSO.imprimir()">Imprimir la ficha</button><button type="button" class="mh-btn sec" onclick="HA_CURSO.vaciar()">Vaciar</button></div>';
    box.appendChild(pie);
  }
  function imprimir(){
    var r=document.documentElement; r.classList.add('ic-imprimir');
    var fin=function(){ r.classList.remove('ic-imprimir'); window.removeEventListener('afterprint',fin); };
    window.addEventListener('afterprint',fin);
    try{ window.print(); }catch(e){}
    setTimeout(fin, 1500);
  }
  function vaciar(){ document.querySelectorAll('#ic-ficha input').forEach(function(i){ i.value=''; }); var f=document.getElementById('ficha_1'); if(f) f.focus(); }

  /* ---------- evaluación escrita con autocorrección guiada ---------- */
  var EV={};
  function rolDe(ev, escuela){ return (ev.roles||[]).filter(function(r){ return (r.escuelas||[]).indexOf(escuela)>=0; })[0]||null; }
  function evaluacion(d, o){
    var ev=d.evaluacion; if(!ev) return '';
    EV={d:d, o:o, rol:rolDe(ev,o.escuela), enviado:false};
    var q=function(n,texto,id){ return '<li class="ic-q" id="icq_'+id+'"><label class="qt" for="icr_'+id+'"><span class="n">'+n+'.</span><span>'+esc(o.L(texto))+'</span></label>'
      +'<textarea id="icr_'+id+'" rows="3" autocomplete="off" spellcheck="true"></textarea><div class="ic-esp" id="ice_'+id+'" hidden></div></li>'; };
    var rolH;
    if(EV.rol){
      rolH='<p class="ic-rol-k">Tu rol: <b>'+esc(o.L(EV.rol.t))+'</b></p><ol class="ic-qs" start="4">'+q(4,EV.rol.q,'rol')+'</ol>';
    } else {
      rolH='<fieldset class="ic-elige"><legend>Elegí tu rol para la pregunta 4</legend>'+ev.roles.map(function(r){ return '<label><input type="radio" name="icrol" value="'+esc(r.id)+'" onchange="HA_CURSO.elegirRol(this.value)"> '+esc(o.L(r.t))+'</label>'; }).join('')+'</fieldset><div id="icRolQ"></div>';
    }
    var hecho=o.ok;
    var hoja=o.previa?'<details class="ic-hoja"><summary>'+esc(o.L(ev.hojaT))+'</summary><h3>'+esc(o.L(ev.esperadasT))+'</h3><ol>'
      +ev.comunes.map(function(c){ return '<li>'+esc(o.L(c.esperada))+'</li>'; }).join('')+'</ol><dl>'
      +ev.roles.map(function(r){ return '<dt>'+esc(o.L(r.t))+'</dt><dd>'+esc(o.L(r.esperada))+'</dd>'; }).join('')+'</dl><h3>'+esc(o.L(ev.puntuacionT))+'</h3><p>'+esc(o.L(ev.puntuacion))+'</p></details>':'';
    return '<section class="sec2 ic-ev" id="ic-ev" aria-labelledby="icEvT"><span class="mh-kicker">Evaluación</span><h2 id="icEvT" class="ic-evt">'+esc(o.L(ev.t))+'</h2><div class="quiz">'
      +(hecho?'<p class="ic-ya">Ya aprobaste esta evaluación. Podés repetirla cuando quieras.</p>':'')
      +'<p class="qi">'+esc(o.L(ev.intro))+'</p><p class="qi">Las respuestas que escribís quedan solo en tu pantalla: no se guardan. Se guarda solo si aprobaste.</p>'
      +'<div class="ic-sit"><h3>'+esc(o.L(ev.situacionT))+'</h3><p>'+esc(o.L(ev.situacion))+'</p></div>'
      +'<h3 class="ic-evh">'+esc(o.L(ev.comunesT))+'</h3><ol class="ic-qs">'+ev.comunes.map(function(c){ return q(c.n,c.q,c.n); }).join('')+'</ol>'
      +'<h3 class="ic-evh">'+esc(o.L(ev.rolT))+'</h3>'+rolH
      +'<div class="qa" id="icAcc"><button type="button" class="mh-btn pa" id="icEnviar" onclick="HA_CURSO.enviar()">Enviar respuestas</button></div>'
      +'<div class="qa" id="icVerW" hidden><button type="button" class="mh-btn pa" id="icVer" onclick="HA_CURSO.resultado()">Ver resultado</button></div>'
      +'<div class="score" id="icScore" role="status" aria-live="polite"></div><div class="ac-crit" id="icCrit" role="alert"></div>'
      +'</div>'+hoja+'</section>';
  }
  function elegirRol(id){
    var o=EV.o; EV.rol=(EV.d.evaluacion.roles||[]).filter(function(r){ return r.id===id; })[0]||null; if(!EV.rol) return;
    var c=document.getElementById('icRolQ');
    c.innerHTML='<ol class="ic-qs" start="4"><li class="ic-q" id="icq_rol"><label class="qt" for="icr_rol"><span class="n">4.</span><span>'+esc(o.L(EV.rol.q))+'</span></label><textarea id="icr_rol" rows="3" autocomplete="off"></textarea><div class="ic-esp" id="ice_rol" hidden></div></li></ol>';
  }
  function ids(){ return EV.d.evaluacion.comunes.map(function(c){ return c.n; }).concat(['rol']); }
  function esperada(id){ var ev=EV.d.evaluacion; return id==='rol'?EV.rol.esperada:ev.comunes.filter(function(c){ return c.n===id; })[0].esperada; }
  function toast(m){ if(window.toast) window.toast(m); }
  function enviar(){
    if(!EV.rol){ toast('Elegí tu rol para la pregunta 4'); var r=document.querySelector('input[name=icrol]'); if(r) r.focus(); return; }
    var vacia=ids().filter(function(id){ var t=document.getElementById('icr_'+id); return !t||!t.value.trim(); })[0];
    if(vacia!=null){ toast('Escribí una respuesta en cada pregunta'); document.getElementById('icr_'+vacia).focus(); return; }
    EV.enviado=true;
    var o=EV.o, ev=EV.d.evaluacion;
    document.querySelectorAll('input[name=icrol]').forEach(function(x){ x.disabled=true; });
    ids().forEach(function(id){
      var t=document.getElementById('icr_'+id); t.readOnly=true;
      var b=document.getElementById('ice_'+id), crit=id===ev.critica;
      b.innerHTML='<span class="mh-kicker">Respuesta esperada'+(crit?' · pregunta crítica':'')+'</span><p>'+esc(o.L(esperada(id)))+'</p>'
        +'<fieldset class="ic-coin"><legend>¿Tu respuesta coincide?</legend>'
        +'<label><input type="radio" name="icc_'+id+'" value="si"> Coincide</label><label><input type="radio" name="icc_'+id+'" value="no"> No coincide</label></fieldset>';
      b.hidden=false; resaltar(b.querySelector('p'));
    });
    document.getElementById('icAcc').hidden=true; document.getElementById('icVerW').hidden=false;
    var p=document.querySelector('#ice_1 input'); if(p) p.focus();
  }
  function resultado(){
    var ev=EV.d.evaluacion, marcas={}, falta=null;
    ids().forEach(function(id){ var s=document.querySelector('input[name="icc_'+id+'"]:checked'); if(!s&&falta==null) falta=id; marcas[id]=s&&s.value==='si'; });
    if(falta!=null){ toast('Marcá si cada respuesta coincide'); document.querySelector('input[name="icc_'+falta+'"]').focus(); return; }
    var r=corregir(marcas, ev);
    document.querySelectorAll('.ic-coin input').forEach(function(x){ x.disabled=true; });
    document.getElementById('icVerW').hidden=true;
    var s=document.getElementById('icScore'); s.classList.add('show'); s.classList.toggle('ok',r.aprobado);
    s.innerHTML=(r.aprobado&&window.VH_ok?VH_ok():'')+'<span><b>'+r.puntos+' de '+r.total+' puntos</b> · '+(r.aprobado?'Aprobada.':'No aprobada.')+'</span>'
      +'<p class="ic-punt">'+esc(EV.o.L(ev.puntuacion))+'</p>'
      +'<div class="qa"><button type="button" class="mh-btn sec" id="icRepetir" onclick="HA_CURSO.repetir()">Repetir la evaluación</button></div>';
    var c=document.getElementById('icCrit');
    if(r.critica){
      c.classList.add('show');
      c.innerHTML='<b>Error crítico de seguridad en la pregunta '+ev.critica+'.</b> Es la respuesta de emergencia: si no coincide, no se aprueba aunque sumes '+r.puntos+' de '+r.total+'. Repasá la tercera escena del caso de Carmen y repetí la evaluación.'
        +'<div class="qa"><button type="button" class="mh-btn pa" id="icRepaso" onclick="HA_CURSO.repasar()">Repasar la tercera escena</button></div>';
    } else { c.classList.remove('show'); c.innerHTML=''; }
    if(r.aprobado && EV.o.guardarOk) EV.o.guardarOk(EV.d.id);
  }
  /* 1 punto por pregunta; aprueba con "aprueba" puntos y la crítica correcta. */
  function corregir(marcas, ev){
    var ks=Object.keys(marcas), pts=ks.filter(function(k){ return marcas[k]; }).length;
    var critica=!marcas[ev.critica];
    return {puntos:pts, total:ks.length, critica:critica, aprobado:pts>=(ev.aprueba||3)&&!critica};
  }
  function repasar(){
    var id=EV.d.evaluacion.repaso||'carmen-escena-3', el=document.getElementById(id); if(!el) return;
    el.classList.add('on'); el.scrollIntoView({block:'center'});
    var h=el.querySelector('h3')||el; h.setAttribute('tabindex','-1'); try{ h.focus({preventScroll:true}); }catch(e){}
  }
  function repetir(){ if(window.abrir) { var id=EV.d.id; abrir(id); setTimeout(function(){ ir('ic-ev'); },60); } }

  window.HA_CURSO={cuerpo:cuerpo, decorar:decorar, evaluacion:evaluacion, ir:ir, imprimir:imprimir, vaciar:vaciar,
    elegirRol:elegirRol, enviar:enviar, resultado:resultado, repasar:repasar, repetir:repetir, corregir:corregir, escuelasDe:escuelasDe, rolDe:rolDe};
})();
