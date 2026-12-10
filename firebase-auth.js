/* Humana Academy — Cuenta propia (mail + contraseña) + progreso en la nube + panel admin */
(function(){
  var firebaseConfig = {
    apiKey: "AIzaSyAuFD2_AQOhOJDp92GFEreOc_8Si39ki2o",
    authDomain: "humana-academy.firebaseapp.com",
    projectId: "humana-academy",
    storageBucket: "humana-academy.firebasestorage.app",
    messagingSenderId: "516938011921",
    appId: "1:516938011921:web:09feb7c8677faf7c77a8b0",
    measurementId: "G-94WNB5E0FK"
  };
  var ADMINS = ["gustavo.insfran@infinitypharma.com.ar","k.ojanguren@humanahc.com"];
  var DOMINIOS = ["humanahc.com","humanahc.com.ar","infinitypharma.com.ar"];
  /* Personas de fuera del grupo (cuidadores, pacientes, externos): entran solo con una invitación activa. */
  var SIN_INVITACION = 'Pedí tu acceso a tu referente de Humana.';
  var ENLACE_ALTA = 'https://academy.humanahc.com.ar/?crear=1#ingresar';
  var MK='<span class="mh-logo" role="img" aria-label="método Humana"><i>m</i>étodo<b>Humana</b></span>';
  function SIDE(){ return '<div class="side"><div><span class="mh-word" style="font-size:18px"><b>Humana</b> <span>Academy</span></span></div><div>'+MK+'<p>La formación en Medicina de Continuidad del equipo de Humana Health &amp; Care Argentina.</p><div class="steps" aria-hidden="true"><div><i>01</i>Evaluamos la situación</div><div><i>02</i>Ordenamos el caso</div><div><i>03</i>Activamos el seguimiento</div></div></div><div class="foot">Acceso para el equipo de Humana Health &amp; Care · Argentina</div></div>'; }

  if(typeof firebase==='undefined'){console.warn('Firebase SDK no cargó');return;}
  try{ firebase.initializeApp(firebaseConfig); }catch(e){}
  var auth=firebase.auth(), db=firebase.firestore(), curUser=null;
  try{ auth.languageCode='es'; }catch(e){}
  try{ auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL); }catch(e){}
  try{ STORE.set('ha_seen', true); }catch(e){}

  var st=document.createElement('style');
  st.textContent=".fbgate{position:fixed;inset:0;z-index:400;background:var(--mh-bg,#FBF9FA);display:none;overflow-y:auto;font-family:var(--mh-sans,Arial,sans-serif)}"
   +".fbgate.on{display:flex}"
   +".fbgate .lay{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);width:100%;min-height:100%}"
   +".fbgate .side{background:#fff;border-right:1px solid var(--mh-line,#E8E2E6);display:flex;flex-direction:column;justify-content:space-between;padding:56px}"
   +".fbgate .side .mh-logo{font-size:clamp(40px,5vw,60px)}"
   +".fbgate .side p{max-width:34ch;color:var(--mh-mut,#686070);font-size:16px;line-height:1.6;margin:18px 0 0}"
   +".fbgate .steps{display:grid;grid-template-columns:repeat(3,1fr);margin-top:40px}"
   +".fbgate .steps div{position:relative;padding:62px 16px 0 0;color:var(--mh-ink,#170F1E);font-size:15px;line-height:1.35}"
   +".fbgate .steps div:before{content:'';position:absolute;left:0;top:0;width:1px;height:48px;background:linear-gradient(#CFA9BC,rgba(207,169,188,.12))}"
   +".fbgate .steps i{display:block;font-family:var(--mh-serif,Georgia,serif);font-style:italic;color:var(--mh-accent,#B8407A);font-size:22px;margin-bottom:6px}"
   +".fbgate .foot{color:var(--mh-mut,#686070);font-size:13px;line-height:1.5}"
   +".fbgate .main{display:flex;align-items:center;justify-content:center;padding:40px 24px}"
   +".fbgate .box{width:100%;max-width:400px;animation:fbin .5s cubic-bezier(.22,1,.36,1)}"
   +"@keyframes fbin{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}"
   +".fbgate h1{font-size:34px;font-weight:400;letter-spacing:-.03em;color:var(--mh-ink,#170F1E);margin:12px 0 8px;line-height:1.1}"
   +".fbgate h1 b{font-weight:700}"
   +".fbgate .sub{color:var(--mh-mut,#686070);font-size:15.5px;line-height:1.55;margin:0 0 26px}"
   +".fbtabs{display:grid;grid-template-columns:1fr 1fr;background:var(--mh-surface-2,#F6F2F4);border-radius:999px;padding:4px;margin:0 0 24px}"
   +".fbtabs button{min-height:44px;background:transparent;border:0;border-radius:999px;color:var(--mh-ink-2,#433B48);font:700 14.5px/1 var(--mh-sans,Arial);cursor:pointer;transition:.2s}"
   +".fbtabs button[aria-selected=true]{background:#fff;color:var(--mh-ink,#170F1E);box-shadow:0 1px 3px rgba(23,15,30,.12)}"
   +".fbf{margin:0 0 16px}"
   +".pwrap{position:relative}.pwrap .mh-input{padding-right:84px}"
   +".pwrap .eye{position:absolute;right:4px;top:50%;transform:translateY(-50%);min-height:40px;min-width:44px;background:none;border:0;border-radius:999px;color:var(--mh-accent-ink,#9A2F63);font:700 13px/1 var(--mh-sans,Arial);cursor:pointer;padding:0 12px}"
   +".pwrap .eye:hover{background:var(--mh-accent-tint,#F8ECF2)}"
   +".fbgate .mh-btn.pri{width:100%;margin-top:6px}"
   +".fbgate .msg{min-height:20px;color:var(--mh-err,#AF2318);font-size:14px;margin:12px 2px 0;line-height:1.5}"
   +".fbgate .msg.ok{color:var(--mh-ok,#1C7550)}"
   +".fbgate .lnk{display:block;min-height:44px;margin:14px auto 0;background:none;border:0;color:var(--mh-accent-ink,#9A2F63);font:700 14.5px/1 var(--mh-sans,Arial);cursor:pointer;padding:12px 16px;border-radius:999px}"
   +".fbgate .lnk:hover{background:var(--mh-accent-tint,#F8ECF2)}"
   +".fbgate .small{margin-top:28px;color:var(--mh-mut,#686070);font-size:13px;text-align:center;line-height:1.5}"
   +".fbgate .load{display:flex;flex-direction:column;align-items:center;gap:18px;color:var(--mh-mut,#686070);font-size:15px}"
   +".fbgate .load .mh-logo{font-size:34px}"
   +".fbgate .dots{display:flex;gap:6px}.fbgate .dots i{width:6px;height:6px;border-radius:50%;background:#CFA9BC;animation:fbd 1.2s infinite}.fbgate .dots i:nth-child(2){animation-delay:.2s}.fbgate .dots i:nth-child(3){animation-delay:.4s}"
   +"@keyframes fbd{0%,100%{opacity:.3}50%{opacity:1}}"
   +"@media(max-width:860px){.fbgate .lay{grid-template-columns:1fr}.fbgate .side{border-right:0;border-bottom:1px solid var(--mh-line,#E8E2E6);padding:28px 22px}.fbgate .side .steps,.fbgate .side .foot{display:none}.fbgate .side p{display:none}.fbgate .side .mh-logo{font-size:34px}.fbgate .main{align-items:flex-start;padding:28px 20px 40px}}";
  document.head.appendChild(st);

  var gate=document.createElement('div'); gate.className='fbgate'; gate.id='fbgate'; gate.setAttribute('role','region'); gate.setAttribute('aria-label','Acceso a Humana Academy');
  document.body.appendChild(gate);
  /* Con la pantalla de acceso adelante, lo de atrás queda inerte (no se puede tabular a lo que no se ve). */
  var _detras=[];
  function bloquear(){ Array.prototype.forEach.call(document.body.children,function(el){ if(el!==gate && !/^(SCRIPT|STYLE|LINK)$/.test(el.tagName) && !el.inert){ el.inert=true; _detras.push(el); } }); }
  function soltar(){ _detras.forEach(function(el){ el.inert=false; }); _detras=[]; }
  function esc(s){return (''+s).replace(/[<>&"]/g,function(c){return c==='<'?'&lt;':c==='>'?'&gt;':c==='&'?'&amp;':'&quot;';});}
  function showGate(){gate.classList.add('on'); soltar(); bloquear();}
  function hideGate(){gate.classList.remove('on'); soltar();}
  function suppressOnb(){var o=document.getElementById('onb');if(o)o.classList.remove('show');}
  /* Si la página trae su propia vista de carga (la portada de la Academy), no se tapa con la compuerta:
     se ve la estructura hasta que llega el contenido. Mientras tanto, la cabecera no responde. */
  function renderLoading(){ var sk=document.getElementById('vh-carga'), hd=document.querySelector('header.top'); if(sk){ if(hd && !hd.inert){ hd.inert=true; _detras.push(hd); } return; } gate.innerHTML='<div class="main" style="width:100%"><div class="load" role="status">'+MK+'<span class="dots" aria-hidden="true"><i></i><i></i><i></i></span><span>Cargando tu sesión</span></div></div>'; showGate(); }
  function dominioOK(em){ var d=(em.split('@')[1]||'').toLowerCase(); return DOMINIOS.indexOf(d)>=0; }
  function emailOK(em){ return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em); }

  function traducir(e){
    var c=(e&&e.code)||'';
    if(c==='auth/email-already-in-use') return 'Ese correo ya tiene una cuenta. Entrá desde la pestaña «Entrar».<br>Si nunca creaste una contraseña, usá <b>«Olvidé mi contraseña»</b> para crearla ahora.';
    if(c==='auth/invalid-email') return 'El correo no es válido.';
    if(c==='auth/weak-password') return 'La contraseña necesita al menos 6 caracteres.';
    if(c==='auth/user-not-found'||c==='auth/wrong-password'||c==='auth/invalid-credential'||c==='auth/invalid-login-credentials') return 'Correo o contraseña incorrectos.<br><b>¿Entrabas con el enlace por correo?</b> Ahora se usa contraseña: tocá «Olvidé mi contraseña» acá abajo y creá la tuya. Tu progreso se mantiene.';
    if(c==='auth/too-many-requests') return 'Demasiados intentos. Esperá unos minutos y probá de nuevo.';
    if(c==='auth/network-request-failed') return 'Sin conexión. Revisá tu internet.';
    if(c==='auth/operation-not-allowed') return 'El acceso con contraseña todavía no está habilitado en Firebase.';
    return (e&&e.message)||'No se pudo completar. Probá de nuevo.';
  }
  function setMsg(t,ok){ var m=document.getElementById('fbMsg'); if(!m)return; m.className='msg'+(ok?' ok':''); m.innerHTML=t; }
  /* Marca el campo con error para lectores de pantalla y lleva el foco ahí. */
  function marcar(id){ var el=document.getElementById(id); if(!el)return; el.classList.add('bad'); el.setAttribute('aria-invalid','true'); el.setAttribute('aria-describedby','fbMsg'); el.focus(); }

  var modo='login'; // login | signup
  window.__fbTab=function(m,foco){ modo=m; renderAuth(true); if(foco!==false){ var t=document.getElementById(m==='login'?'tbIn':'tbUp'); if(t)t.focus(); } };
  /* Pestañas con flechas (patrón ARIA de tabs). */
  window.__fbTabKey=function(e){ if(['ArrowLeft','ArrowRight','Home','End'].indexOf(e.key)<0)return; e.preventDefault(); var sig=(e.key==='Home')?'login':(e.key==='End')?'signup':(modo==='login'?'signup':'login'); __fbTab(sig); };

  function renderAuth(sinFoco){
    var esLogin = modo==='login';
    document.title=(esLogin?'Entrar':'Crear cuenta')+' · Humana Academy';
    var h='<div class="lay">'+SIDE()+'<div class="main"><div class="box">'
      +'<span class="mh-kicker">Humana Academy</span>'
      +'<h1>'+(esLogin?'Hola de <b>nuevo</b>':'Creá tu <b>cuenta</b>')+'</h1>'
      +'<p class="sub">'+(esLogin?'Entrá con tu correo y tu contraseña.':'Te lleva menos de un minuto. Usá tu correo de trabajo o el correo de tu invitación.')+'</p>'
      +'<div class="fbtabs" role="tablist" aria-label="Modo de acceso" onkeydown="__fbTabKey(event)"><button type="button" role="tab" id="tbIn" aria-controls="fbPanel" tabindex="'+(esLogin?0:-1)+'" aria-selected="'+esLogin+'" onclick="__fbTab(\'login\')">Entrar</button>'
      +'<button type="button" role="tab" id="tbUp" aria-controls="fbPanel" tabindex="'+(esLogin?-1:0)+'" aria-selected="'+(!esLogin)+'" onclick="__fbTab(\'signup\')">Crear cuenta</button></div>'
      +'<div id="fbPanel" role="tabpanel" aria-labelledby="'+(esLogin?'tbIn':'tbUp')+'"><form id="fbForm" novalidate>';
    if(!esLogin){
      h+='<div class="fbf"><label class="mh-label" for="fbName">Nombre y apellido</label><input class="mh-input" id="fbName" type="text" autocomplete="name" placeholder="Ana García" required></div>';
    }
    h+='<div class="fbf"><label class="mh-label" for="fbEmail">Correo</label><input class="mh-input" id="fbEmail" type="email" inputmode="email" autocomplete="'+(esLogin?'username':'email')+'" placeholder="nombre@humanahc.com.ar" required></div>'
      +'<div class="fbf"><label class="mh-label" for="fbPass">Contraseña</label><div class="pwrap"><input class="mh-input" id="fbPass" type="password" autocomplete="'+(esLogin?'current-password':'new-password')+'" placeholder="'+(esLogin?'Tu contraseña':'Mínimo 6 caracteres')+'" required><button type="button" class="eye" onclick="__fbEye()" aria-label="Ver contraseña" aria-pressed="false">Ver</button></div></div>';
    h+='<button type="submit" class="mh-btn pri" id="fbBtn">'+(esLogin?'Entrar':'Crear mi cuenta')+'</button>'
      +'<div class="msg" id="fbMsg" role="alert" aria-live="assertive"></div></form></div>';
    h+='<button type="button" class="lnk" onclick="__fbReset()">'+(esLogin?'Olvidé mi contraseña':'Ya tengo cuenta pero no tengo contraseña')+'</button>';
    h+='<p class="small">Sirven los correos @humanahc.com, @humanahc.com.ar e @infinitypharma.com.ar, y los correos con invitación de Humana.</p>';
    if(window.HA_volverPortada) h+='<button type="button" class="lnk" id="fbPortada" onclick="HA_volverPortada()">Volver a la portada</button>';
    h+='</div></div></div>';
    gate.innerHTML=h; showGate();

    var f=document.getElementById(esLogin?'fbEmail':'fbName'); if(f && !sinFoco && matchMedia('(min-width: 861px)').matches)setTimeout(function(){f.focus();},80);
    document.getElementById('fbForm').onsubmit=function(ev){ ev.preventDefault(); (esLogin?doLogin:doSignup)(); };
    ['fbName','fbEmail','fbPass'].forEach(function(id){ var el=document.getElementById(id); if(el)el.addEventListener('input',function(){ el.classList.remove('bad'); el.removeAttribute('aria-invalid'); }); });
  }

  window.__fbEye=function(){ var p=document.getElementById('fbPass'); if(!p)return;
    var v=p.type==='password'; p.type=v?'text':'password'; var b=p.parentNode.querySelector('.eye'); b.textContent=v?'Ocultar':'Ver'; b.setAttribute('aria-label',v?'Ocultar contraseña':'Ver contraseña'); b.setAttribute('aria-pressed',v?'true':'false'); };

  function doLogin(){
    var em=(document.getElementById('fbEmail').value||'').trim().toLowerCase();
    var pw=document.getElementById('fbPass').value||'';
    var btn=document.getElementById('fbBtn');
    if(!emailOK(em)){ setMsg('Ingresá un correo válido.'); marcar('fbEmail'); return; }
    if(!pw){ setMsg('Ingresá tu contraseña.'); marcar('fbPass'); return; }
    btn.disabled=true; setMsg('Entrando…',true);
    auth.signInWithEmailAndPassword(em,pw).catch(function(e){ btn.disabled=false; setMsg(traducir(e)); });
  }

  function doSignup(){
    var nm=(document.getElementById('fbName').value||'').trim();
    var em=(document.getElementById('fbEmail').value||'').trim().toLowerCase();
    var pw=document.getElementById('fbPass').value||'';
    var btn=document.getElementById('fbBtn');
    if(nm.length<3||nm.indexOf(' ')<0){ setMsg('Escribí tu nombre y apellido.'); marcar('fbName'); return; }
    if(!emailOK(em)){ setMsg('Ingresá un correo válido.'); marcar('fbEmail'); return; }
    if(pw.length<6){ setMsg('La contraseña necesita al menos 6 caracteres.'); marcar('fbPass'); return; }
    btn.disabled=true; setMsg('Creando tu cuenta…',true);
    var equipo=dominioOK(em); _ultimoMail=em;
    /* Mientras dura el alta, el ingreso espera (onAuthStateChanged): así no entra nadie a medio registrar. */
    var p=auth.createUserWithEmailAndPassword(em,pw).then(function(cred){
      try{ uname=nm; STORE.set('ha_name',nm); }catch(e){}
      if(equipo) return db.collection('users').doc(cred.user.uid).set({
        name:nm, email:em,
        createdAt:firebase.firestore.FieldValue.serverTimestamp(),
        updatedAt:firebase.firestore.FieldValue.serverTimestamp()
      },{merge:true}).then(function(){ return true; });
      /* Correo de fuera del grupo: solo con invitación activa. Sin invitación, la cuenta recién creada se descarta.
         Con invitación, primero confirma su mail: el alta (escuela e invitación usada) se hace después. */
      try{ STORE.set('ha_alta_nombre',nm); }catch(e){}
      return db.collection('invitaciones').doc(em).get().then(function(s){
        var inv=s.exists?s.data():null;
        if(inv && inv.estado==='pendiente') return _enviarVerificacion(cred.user).then(function(){ return true; }, function(){ return true; });
        _aviso=SIN_INVITACION;
        return _descartar(cred.user).then(function(){ return false; });
      }, function(){ _aviso=SIN_INVITACION; return _descartar(cred.user).then(function(){ return false; }); });
    }).catch(function(e){ btn.disabled=false; setMsg(traducir(e)); return false; });
    _alta=p; p.then(function(){ if(_alta===p) _alta=null; });
  }

  var _alta=null, _aviso=null, _ultimoMail='';
  /* Crea el usuario con la escuela de su invitación y marca la invitación como usada, en un solo paso. */
  function _altaInvitado(user, em, nm){
    var ref=db.collection('invitaciones').doc(em);
    return ref.get().then(function(s){
      var inv=s.exists?s.data():null;
      if(!inv || inv.estado!=='pendiente') return false;
      var ts=firebase.firestore.FieldValue.serverTimestamp(), b=db.batch();
      b.set(db.collection('users').doc(user.uid), {name:nm||inv.nombre||'', email:em, escuela:inv.escuela, escuelaPor:'invitacion', rol:'invitado', mailVerificado:true, createdAt:ts, updatedAt:ts});
      b.update(ref, {estado:'usada', usadaPor:user.uid, usadaEl:ts});
      return b.commit().then(function(){ try{ uname=nm||inv.nombre||''; STORE.set('ha_name',uname); }catch(e){} return true; });
    }).catch(function(){ return false; });
  }
  function _descartar(user){ return user.delete().catch(function(){ return auth.signOut(); }); }
  /* Mail de verificación de Firebase. El enlace vuelve a la Academy; si ese destino no está autorizado en Firebase, va sin él. */
  function _enviarVerificacion(user){
    var vuelta={url:'https://academy.humanahc.com.ar/?verificado=1#ingresar'};
    try{ localStorage.setItem('ha_verif_'+user.uid, String(Date.now())); }catch(e){}
    return user.sendEmailVerification(vuelta).catch(function(e){
      if(/continue-uri|domain/i.test((e&&e.code)||'')) return user.sendEmailVerification();
      throw e;
    });
  }
  /* Un correo de fuera del grupo entra solo con el mail verificado y su invitación usada por esta misma cuenta.
     Devuelve true, false o "verificar" (tiene invitación, falta confirmar el mail).
     Si la cuenta ya verificó pero el alta quedó a medias (invitación pendiente), se completa ahora. */
  function _acceso(user){
    var em=(user.email||'').toLowerCase();
    if(isAdmin(user) || dominioOK(em)) return Promise.resolve(true);
    var antes=user.emailVerified ? Promise.resolve() : user.reload().catch(function(){});
    return antes.then(function(){
      var u=auth.currentUser||user, ok=!!u.emailVerified;
      /* El permiso de las reglas sale del token: se renueva para que diga "mail verificado". */
      return (ok ? u.getIdToken(true).catch(function(){}) : Promise.resolve()).then(function(){
        return db.collection('invitaciones').doc(em).get();
      }).then(function(s){
        var inv=s.exists?s.data():null;
        var mia=inv && inv.estado==='usada' && inv.usadaPor===u.uid;
        if(!mia && !(inv && inv.estado==='pendiente')) return false;
        if(!ok) return 'verificar';
        if(mia){ db.collection('users').doc(u.uid).set({mailVerificado:true},{merge:true}).catch(function(){}); return true; }
        var nm=''; try{ nm=STORE.get('ha_alta_nombre','')||''; }catch(e){}
        return _altaInvitado(u, em, nm||inv.nombre||'');
      });
    }).catch(function(){ return false; });
  }

  /* Pantalla "Confirmá tu mail": hasta verificar, la persona invitada no entra a la Academy. */
  var _esperaMail=false;
  function renderVerificar(user){
    _esperaMail=true;
    /* Quien creó la cuenta antes de este paso no recibió el mail: se manda solo, como mucho una vez por hora. */
    var ult=0; try{ ult=+localStorage.getItem('ha_verif_'+user.uid)||0; }catch(e){}
    if(Date.now()-ult>3600000) _enviarVerificacion(user).catch(function(){});
    var em=esc((user.email||'').toLowerCase());
    document.title='Confirmá tu mail · Humana Academy';
    gate.innerHTML='<div class="lay">'+SIDE()+'<div class="main"><div class="box" id="fbVerif"><span class="mh-kicker">Un paso más</span><h1>Confirmá tu <b>mail</b></h1>'
      +'<p class="sub">Te mandamos un mail a <b>'+em+'</b>. Abrí el enlace para activar tu acceso.</p>'
      +'<p class="sub" style="font-size:14px">Fijate en spam: llega desde noreply@humana-academy.firebaseapp.com.</p>'
      +'<button type="button" class="mh-btn pri" id="fbYaVerif" onclick="__fbYaVerif()">Ya abrí el enlace</button>'
      +'<div class="msg" id="fbMsg" role="alert" aria-live="assertive"></div>'
      +'<button type="button" class="lnk" id="fbReenviar" onclick="__fbReenviar()">Reenviar mail</button>'
      +'<button type="button" class="lnk" id="fbSalirVerif" onclick="__fbSalirVerif()">Salir</button>'
      +'</div></div></div>';
    showGate();
    setTimeout(function(){ var b=document.getElementById('fbYaVerif'); if(b && matchMedia('(min-width: 861px)').matches) b.focus(); },80);
  }
  window.__fbReenviar=function(){
    var u=auth.currentUser; if(!u) return;
    var b=document.getElementById('fbReenviar'); if(b) b.disabled=true;
    setMsg('Enviando…',true);
    _enviarVerificacion(u).then(function(){ setMsg('Listo. Te reenviamos el mail a <b>'+esc(u.email)+'</b>.',true); }, function(e){ setMsg(traducir(e)); })
      .then(function(){ if(b) b.disabled=false; });
  };
  window.__fbYaVerif=function(silencio){
    var u=auth.currentUser; if(!u) return;
    if(!silencio) setMsg('Revisando…',true);
    u.reload().then(function(){
      var v=auth.currentUser;
      if(v && v.emailVerified){ _esperaMail=false; setMsg('Mail confirmado. Entrando…',true); _verificar(v); }
      else if(!silencio) setMsg('Todavía no figura confirmado. Abrí el enlace del mail y volvé a tocar este botón.');
    }).catch(function(e){ if(!silencio) setMsg(traducir(e)); });
  };
  window.__fbSalirVerif=function(){ _esperaMail=false; try{ localStorage.removeItem('ha_sesion'); }catch(e){} auth.signOut(); };
  /* Si confirma el mail en otra pestaña y vuelve, entra solo. */
  document.addEventListener('visibilitychange',function(){ if(_esperaMail && document.visibilityState==='visible') __fbYaVerif(true); });

  window.__fbReset=function(){
    var em=(document.getElementById('fbEmail').value||'').trim().toLowerCase();
    if(!emailOK(em)){ setMsg('Escribí tu correo arriba y volvé a tocar «Olvidé mi contraseña».'); marcar('fbEmail'); return; }
    setMsg('Enviando…',true);
    auth.sendPasswordResetEmail(em).then(function(){
      setMsg('Te enviamos un correo a <b>'+esc(em)+'</b> para crear una contraseña nueva.<br><b>Fijate en spam</b>: llega desde noreply@humana-academy.firebaseapp.com.',true);
    }).catch(function(e){ setMsg(traducir(e)); });
  };

  /* Si un admin reinició esta cuenta, se borra también el progreso guardado en este equipo. */
  function _aplicarReinicio(d){
    try{
      var r=(d&&d.resetAt&&d.resetAt.toMillis)?d.resetAt.toMillis():0;
      if(r && r>(STORE.get('ha_reset',0)||0)){
        STORE.set('ha_s',{}); STORE.set('hn_s',{}); STORE.set('cq_s',{}); STORE.set('ha_reset',r);
      }
    }catch(e){}
  }

  function loadProgress(user){
    return db.collection('users').doc(user.uid).get().then(function(doc){
      var d=doc.exists?doc.data():null, cloud=(d&&d.scores)||{}, local={};
      _aplicarReinicio(d);
      try{ local=STORE.get('ha_s',{})||{}; }catch(e){}
      var merged={}, claves={};
      Object.keys(local).concat(Object.keys(cloud)).forEach(function(k){ claves[k]=1; });
      Object.keys(claves).forEach(function(n){ var v=Math.max(local[n]==null?-1:local[n], cloud[n]==null?-1:cloud[n]); if(v>=0)merged[n]=v; });
      try{ scores=merged; STORE.set('ha_s',merged); }catch(e){}
      if(d&&d.name){ try{ uname=d.name; STORE.set('ha_name',d.name); }catch(e){} }
      window.HA_isAdmin=isAdmin(user);
      /* Acceso abierto: todo el equipo ve todos los recorridos. */
      window.HA_clinicoOK = true; window.HA_pendiente = false;
      /* Nexo y Cutaquig: mezclar nube + local para que el panel funcione en cualquier equipo */
      function mezcla(nube, clave, ids){ var loc={}; try{ loc=STORE.get(clave,{})||{}; }catch(e){}
        var out={}; ids.forEach(function(n){ var v=Math.max(loc[n]==null?-1:loc[n], nube[n]==null?-1:nube[n]); if(v>=0)out[n]=v; });
        try{ STORE.set(clave,out); }catch(e){} return out; }
      window.HA_nexo     = mezcla((d&&d.nexo&&d.nexo.scores)||{}, 'hn_s', [1,2,3,4,5]);
      window.HA_cutaquig = mezcla((d&&d.cutaquig&&d.cutaquig.scores)||{}, 'cq_s', [1,2,3,4,5,6,7,8,9]);
      try{ uemail=user.email||''; STORE.set('ha_email',uemail); }catch(e){}
      return db.collection('users').doc(user.uid).set({email:user.email, scores:merged, name:(uname||(d&&d.name)||''), updatedAt:firebase.firestore.FieldValue.serverTimestamp()},{merge:true}).catch(function(){});
    }).catch(function(){});
  }

  function renderNamePrompt(user){
    document.title='Un último paso · Humana Academy';
    gate.innerHTML='<div class="lay">'+SIDE()+'<div class="main"><div class="box"><span class="mh-kicker">Bienvenida</span><h1>Un último <b>paso</b></h1>'
      +'<p class="sub">Contanos tu nombre y apellido. Así aparece en tu certificado.</p>'
      +'<form id="fbNameForm" novalidate><div class="fbf"><label class="mh-label" for="fbName">Nombre y apellido</label><input class="mh-input" id="fbName" type="text" placeholder="Ana García" autocomplete="name" required></div>'
      +'<button type="submit" class="mh-btn pri" id="fbNameBtn">Continuar</button><div class="msg" id="fbMsg" role="alert"></div></form></div></div></div>';
    showGate(); setTimeout(function(){var f=document.getElementById('fbName');if(f)f.focus();},80);
    document.getElementById('fbNameForm').onsubmit=function(ev){ ev.preventDefault(); var btn=document.getElementById('fbNameBtn');
      var nm=(document.getElementById('fbName').value||'').trim();
      if(nm.length<3||nm.indexOf(' ')<0){ setMsg('Escribí tu nombre y apellido.'); marcar('fbName'); return; }
      btn.disabled=true;
      try{ uname=nm; STORE.set('ha_name',nm); }catch(e){}
      db.collection('users').doc(user.uid).set({name:nm, email:user.email, updatedAt:firebase.firestore.FieldValue.serverTimestamp()},{merge:true}).finally(function(){ enter(user); });
    };
  }

  function enter(user){
    /* Si vino de un enlace directo a otra pagina, lo devolvemos ahi. */
    try{
      var v=new URLSearchParams(location.search).get('volver');
      if(v && /^[a-z0-9_-]+\.html$/i.test(v)){ location.replace(v); return; }
    }catch(e){}
    hideGate(); suppressOnb();
    if(typeof home==='function')home();
    if(typeof renderUserbox==='function')renderUserbox();
    addAdminUI(user);
    if(window.motivWelcome){ setTimeout(window.motivWelcome,600); } else { window.HA_pendingWelcome=true; }
  }

  auth.onAuthStateChanged(function(user){
    curUser=user;
    if(user){
      if(_alta){ var a=_alta; a.then(function(ok){ if(ok && auth.currentUser) _verificar(auth.currentUser); }); return; }
      _verificar(user);
    } else {
      try{ localStorage.removeItem('ha_sesion'); }catch(e){}
      /* Correo sin invitación: se queda en el acceso con el aviso. */
      if(_aviso){ renderAuth(true); setMsg(_aviso); _aviso=null; var fe=document.getElementById('fbEmail'); if(fe&&_ultimoMail) fe.value=_ultimoMail; return; }
      /* En el inicio, sin sesión se ve la portada pública (portada.js). El acceso se abre con "Ingresar". */
      if(window.HA_publica && window.HA_publica()){ hideGate(); return; }
      modo=_modoInicial(); renderAuth();
    }
  });
  function _modoInicial(){ return /[?&]crear=/.test(location.search)?'signup':'login'; }
  function _verificar(user){
    _acceso(user).then(function(ok){
      if(ok==='verificar'){ renderVerificar(user); return; }
      if(!ok){ _aviso=SIN_INVITACION; auth.signOut(); return; }
      /* Las páginas internas (Nexo, Cutaquig, archivo) son del equipo: una persona invitada va a la Academy. */
      if(!isAdmin(user) && !dominioOK((user.email||'').toLowerCase()) && !window.HA_menu){ location.replace('index.html'); return; }
      _entrar(user);
    });
  }
  function _entrar(user){
      try{ localStorage.setItem('ha_sesion','1'); }catch(e){}
      if(window.HA_conSesion) window.HA_conSesion();
      suppressOnb();
      var contenido = (window.HA_cargarContenido ? HA_cargarContenido(db) : Promise.resolve(null))
        .then(function(c){ if(c && window.HA_aplicarContenido) HA_aplicarContenido(c); });
      Promise.all([loadProgress(user), contenido]).then(function(){
        if(!uname){ renderNamePrompt(user); }
        else { enter(user); }
      });
  }
  /* Portada pública: "Ingresar" abre el acceso; "Volver a la portada" lo cierra. El enlace de invitación (?crear=1) abre "Crear cuenta". */
  window.HA_ingresar=function(){ if(curUser) return; modo=_modoInicial(); renderAuth(); };
  window.HA_cerrarAcceso=function(){ if(!curUser) hideGate(); };

  renderLoading();

  window.HA_sync=function(sc){
    if(!curUser)return;
    db.collection('users').doc(curUser.uid).set({email:curUser.email, name:(uname||''), scores:sc, updatedAt:firebase.firestore.FieldValue.serverTimestamp()},{merge:true}).catch(function(){});
  };
  window.HA_saveName=function(v){
    if(!curUser||!v)return;
    db.collection('users').doc(curUser.uid).set({name:v, updatedAt:firebase.firestore.FieldValue.serverTimestamp()},{merge:true}).catch(function(){});
  };

  function isAdmin(u){ return !!(u && ADMINS.indexOf((u.email||'').toLowerCase())>=0); }

  function salir(){ if(confirm('¿Querés cerrar sesión?')){ try{ localStorage.removeItem('ha_sesion'); }catch(e){} auth.signOut().then(function(){ location.reload(); }); } }
  window.HA_salir=salir;
  /* Las páginas con menú propio (el inicio) lo arman ellas: Inicio, Mi escuela, Certificados, Administración y Salir.
     En el resto (el archivo) solo se suma Salir. */
  function addAdminUI(user){
    if(window.HA_menu){ window.HA_menu(user, isAdmin(user)); return; }
    [['nav.desk','d'],['#drawer','m']].forEach(function(par){
      var nav=document.querySelector(par[0]); if(!nav || document.getElementById('logout'+par[1])) return;
      function link(id,txt,fn,cls,boton){ var a=document.createElement('a'); a.id=id+par[1]; a.textContent=txt; a.style.cursor='pointer'; if(cls)a.className=cls;
        if(typeof fn==='string') a.href=fn; else { a.href='#'+id; if(boton)a.setAttribute('role','button'); a.onclick=function(ev){ ev.preventDefault(); if(window.closeMenu)closeMenu(); fn(); }; } nav.appendChild(a); }
      link('logout','Salir',salir,'',true);
    });
  }

  /* ====================== PANEL DE GESTIÓN DE ACCESOS ====================== */
  var _U=[], _filtro='', _verOcultas=false, _ESC={};

  var sadm=document.createElement('style');
  sadm.textContent=".gcard{background:#fff;border:1px solid var(--mh-line);border-radius:20px;padding:6px 22px}"
   +".gstats{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px;margin:0 0 20px}"
   +".gstat{background:#fff;border:1px solid var(--mh-line);border-radius:18px;padding:18px 20px}"
   +".gstat b{display:block;font-family:var(--mh-serif);font-style:italic;font-weight:500;font-size:34px;color:var(--mh-accent);line-height:1.1}"
   +".gstat span{font-size:13.5px;color:var(--mh-mut)}"
   +".gtools{display:flex;gap:12px;flex-wrap:wrap;align-items:center;margin:0 0 16px}"
   +"#gq{flex:1;min-width:220px}"
   +".gchk{display:flex;align-items:center;gap:8px;color:var(--mh-ink-2);font-size:14.5px;cursor:pointer;white-space:nowrap;min-height:44px}"
   +".gchk input{width:18px;height:18px;accent-color:#B8407A}"
   +".urow{display:grid;grid-template-columns:minmax(0,2.4fr) auto auto;gap:14px;align-items:center;padding:16px 2px;border-bottom:1px solid var(--mh-line)}"
   +".urow:last-child{border-bottom:0}"
   +".urow.oculta{opacity:.5}"
   +".uname{font-weight:700;color:var(--mh-ink);font-size:15.5px;margin-bottom:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}"
   +".umail{color:var(--mh-mut);font-size:13.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}"
   +".uprog{color:var(--mh-mut);font-size:13px;margin-top:4px}"
   +".uprog b{color:var(--mh-ink)}"
   +".ubtn{min-height:44px;border:1.5px solid var(--mh-line-2);background:#fff;color:var(--mh-ink);border-radius:999px;padding:0 14px;font:700 13px/1 var(--mh-sans);cursor:pointer;white-space:nowrap}"
   +".ubtn:hover{border-color:var(--mh-ink)}"
   +".ubadge{font:700 11.5px/1 var(--mh-sans);letter-spacing:.06em;text-transform:uppercase;padding:6px 10px;border-radius:999px;white-space:nowrap}"
   +".ub-ok{background:var(--mh-ok-tint);color:var(--mh-ok)}.ub-pend{background:var(--mh-accent-tint);color:var(--mh-accent-ink)}.ub-na{background:var(--mh-surface-2);color:var(--mh-mut)}.ub-adm{background:var(--mh-ink);color:#fff}"
   +".ginv{margin:0 0 24px}.ginv-cab{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin:0 0 12px}"
   +".ginv-cab h2{font-size:22px;font-weight:400;letter-spacing:-.02em;color:var(--mh-ink);margin:0}.ginv-cab h2 b{font-weight:700}"
   +".ginv-form{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;align-items:end;padding:18px 0}"
   +".ginv-form .acts,.ginv-msg .acts{grid-column:1/-1;display:flex;gap:8px;flex-wrap:wrap}"
   +".gcard.ginv-msg{padding:18px 22px}.ginv-msg textarea{width:100%;min-height:230px;font:14px/1.55 var(--mh-sans);resize:vertical;margin:8px 0 12px}"
   +".ginv-estado{min-height:20px;font-size:14px;margin:8px 0 0;color:var(--mh-err)}.ginv-estado.ok{color:var(--mh-ok)}"
   +".gverif{color:var(--mh-warn,#8A5A00);font-weight:700}.gverif.ok{color:var(--mh-ok,#1C7550)}"
   +".ub-off{background:var(--mh-surface-2);color:var(--mh-mut);text-decoration:line-through}"
   +"@media(max-width:760px){.urow{grid-template-columns:1fr!important;gap:10px}.ginv-form{grid-template-columns:1fr}}";
  document.head.appendChild(sadm);

  function _idsAcademy(){ try{ return MODULES.map(function(m){return m.n;}); }catch(e){ return [1,2,3,4,5,6,7,8,9,10]; } }
  function _tot(){ return _idsAcademy().length+5+9; }
  function _prog(d){
    var sc=d.scores||{}, a=_idsAcademy().filter(function(n){return sc[n]>=60;}).length;
    var ns=(d.nexo&&d.nexo.scores)||{}, x=[1,2,3,4,5].filter(function(n){return ns[n]>=60;}).length;
    var cs=(d.cutaquig&&d.cutaquig.scores)||{}, c=[1,2,3,4,5,6,7,8,9].filter(function(n){return cs[n]>=60;}).length;
    var ok=(d.academia&&d.academia.ok)||{}, k=Object.keys(ok).filter(function(id){return ok[id];}).length;
    return {a:a,x:x,c:c,k:k};
  }
  function _esAdminMail(m){ return ADMINS.indexOf((m||'').toLowerCase())>=0; }

  window.__ocultar=function(uid, ok){
    if(!isAdmin(curUser)) return;
    if(ok && !confirm('¿Ocultar esta cuenta del panel? No se borra nada: podés volver a mostrarla cuando quieras.')) return;
    db.collection('users').doc(uid).set({oculto:!!ok},{merge:true}).then(_recargar).catch(_errAdmin);
  };
  window.__reiniciar=function(uid, nombre){
    if(!isAdmin(curUser)) return;
    if(!confirm('¿Reiniciar el progreso de '+nombre+'?\n\nLa cuenta queda en cero en Academy, Nexo y Cutaquig. Lo que había hecho queda guardado como historial dentro del registro.')) return;
    var ref=db.collection('users').doc(uid);
    ref.get().then(function(doc){
      var d=doc.data()||{};
      var copia={name:d.name||'', scores:d.scores||{}, nexoScores:(d.nexo&&d.nexo.scores)||{}, cutaquigScores:(d.cutaquig&&d.cutaquig.scores)||{},
        archivadoEl:firebase.firestore.Timestamp.now(), archivadoPor:(curUser.email||'')};
      return ref.update({
        historial:firebase.firestore.FieldValue.arrayUnion(copia),
        scores:{}, 'nexo.scores':{}, 'cutaquig.scores':{},
        resetAt:firebase.firestore.FieldValue.serverTimestamp(),
        resetBy:(curUser.email||'')
      });
    }).then(_recargar).catch(_errAdmin);
  };
  /* Escuela de la nueva Academy: la asignan los administradores. */
  var _ESCUELAS=[['','Sin escuela'],['medicos','Médicos'],['enfermeria','Enfermería'],['kinesiologia','Fisioterapia / Kinesiología'],['cuidadores','Cuidadores'],['pacientes','Pacientes y familiares'],['coordinacion','Coordinación asistencial']];
  window.__escuela=function(uid, v){
    if(!isAdmin(curUser)) return;
    db.collection('users').doc(uid).set({escuela:v||'', escuelaPor:(curUser.email||''), updatedAt:firebase.firestore.FieldValue.serverTimestamp()},{merge:true})
      .then(function(){ _ESC[uid]=v||''; }).catch(_errAdmin);
  };
  function _selEscuela(u){
    return '<label class="mh-sr" for="esc_'+u.uid+'">Escuela de '+esc(u.name)+'</label><select class="ubtn" id="esc_'+u.uid+'" onchange="__escuela(\''+u.uid+'\',this.value)">'
      +_ESCUELAS.map(function(e){ return '<option value="'+e[0]+'"'+((_ESC[u.uid]||'')===e[0]?' selected':'')+'>'+e[1]+'</option>'; }).join('')+'</select>';
  }
  window.__renombrar=function(uid, actual){
    if(!isAdmin(curUser)) return;
    var nm=prompt('Nombre y apellido de quien usa esta cuenta (sale en su certificado):', actual||'');
    if(nm===null) return; nm=nm.trim();
    if(nm.length<3){ alert('Escribí nombre y apellido.'); return; }
    db.collection('users').doc(uid).set({name:nm, updatedAt:firebase.firestore.FieldValue.serverTimestamp()},{merge:true}).then(_recargar).catch(_errAdmin);
  };
  window.__verOcultas=function(v){ _verOcultas=v; _pintar(); var c=document.getElementById('gocu'); if(c)c.focus(); };
  window.__buscar=function(v){ _filtro=(v||'').toLowerCase(); _pintar(); };

  function _errAdmin(e){
    var falta = /permission|insufficient/i.test(e.message||'');
    var c=document.getElementById('gadm');
    if(falta && c){
      var b=document.getElementById('gwarn');
      if(!b){ b=document.createElement('div'); b.id='gwarn';
        b.style.cssText='background:var(--mh-warn-tint);border-radius:16px;padding:18px 20px;margin:0 0 16px';
        b.innerHTML='<b style="color:var(--mh-warn);font-size:15px">Falta un paso para que esto funcione</b>'
         +'<p style="color:var(--mh-ink-2);font-size:14px;margin:7px 0 0;line-height:1.6">Firestore no me deja guardar el cambio porque las reglas actuales solo permiten que cada uno escriba su propio registro. Para habilitar accesos desde acá hay que publicar las reglas nuevas:<br><br>'
         +'<b>Firebase Console → Firestore Database → Reglas</b> → borrá todo, pegá las reglas que te pasó Claude y tocá <b>Publicar</b>.<br><br>'
         +'Mientras tanto podés ver a todos, pero no cambiar nada.</p>';
        c.insertBefore(b, c.firstChild); window.scrollTo(0,0);
      }
      return;
    }
    alert('No se pudo guardar.\n\n'+e.message);
  }
  function _recargar(){ return _cargar().then(_pintar); }

  /* ---------- Invitaciones: personas de fuera del grupo (cuidadores, pacientes, externos) ----------
     Colección "invitaciones", id = correo en minúsculas. Estados: pendiente, usada, desactivada. Nada se borra. */
  var _INV=[], _invErr=false, _invForm=false, _invMsg=null;
  function _escNombre(id){ for(var i=0;i<_ESCUELAS.length;i++) if(_ESCUELAS[i][0]===id) return _ESCUELAS[i][1]; return id||'Sin escuela'; }
  function _fecha(t){ try{ return t&&t.toDate?t.toDate().toLocaleDateString('es-AR',{day:'numeric',month:'short',year:'numeric'}):''; }catch(e){ return ''; } }
  function _cargarInv(){
    return db.collection('invitaciones').get().then(function(qs){
      _INV=[]; _invErr=false;
      qs.forEach(function(doc){ var d=doc.data()||{}; _INV.push({id:doc.id, nombre:d.nombre||'', email:d.email||doc.id, escuela:d.escuela||'', estado:d.estado||'pendiente', creada:d.creada, usadaEl:d.usadaEl}); });
      var orden={pendiente:0, usada:1, desactivada:2};
      _INV.sort(function(a,b){ return (orden[a.estado]-orden[b.estado]) || ((b.creada&&b.creada.toMillis?b.creada.toMillis():0)-(a.creada&&a.creada.toMillis?a.creada.toMillis():0)); });
    }).catch(function(){ _INV=[]; _invErr=true; });
  }
  /* El texto para mandar por WhatsApp o mail: enlace, correo de acceso y los tres pasos. */
  function _mensaje(inv){
    var es=(typeof P!=='undefined' && P.actual==='es');
    var nom=(inv.nombre||'').split(' ')[0];
    return 'Hola'+(nom?', '+nom:'')+'. Te invitamos a Humana Academy, la plataforma de formación de Humana Health & Care.\n\n'
      +'Enlace: '+ENLACE_ALTA+'\n'
      +'Tu correo de acceso: '+inv.email+'\n\n'
      +'Cómo crear tu cuenta:\n'
      +(es?'1. Abre el enlace. Se abre «Crear cuenta».\n':'1. Abrí el enlace. Se abre «Crear cuenta».\n')
      +(es?'2. Escribe tu nombre y apellido, este mismo correo y una contraseña de al menos 6 caracteres.\n':'2. Escribí tu nombre y apellido, este mismo correo y una contraseña de al menos 6 caracteres.\n')
      +(es?'3. Toca «Crear mi cuenta» y abre el enlace del mail que te llega para confirmar tu correo. Tu escuela, '+_escNombre(inv.escuela)+', ya queda asignada.\n\n':'3. Tocá «Crear mi cuenta» y abrí el enlace del mail que te llega para confirmar tu correo. Tu escuela, '+_escNombre(inv.escuela)+', ya queda asignada.\n\n')
      +(es?'Si olvidas la contraseña, toca «Olvidé mi contraseña» y te llega un correo para crear una nueva.':'Si olvidás la contraseña, tocá «Olvidé mi contraseña» y te llega un correo para crear una nueva.');
  }
  function _invEstado(t,ok){ var m=document.getElementById('ginvEstado'); if(m){ m.className='ginv-estado'+(ok?' ok':''); m.textContent=t; } }
  window.__invAbrir=function(){ if(!isAdmin(curUser)) return; _invForm=true; _invMsg=null; _pintar(); var n=document.getElementById('invNombre'); if(n) n.focus(); };
  window.__invCerrar=function(){ _invForm=false; _invMsg=null; _pintar(); var b=document.getElementById('invBtn'); if(b) b.focus(); };
  window.__invGuardar=function(ev){
    if(ev) ev.preventDefault();
    if(!isAdmin(curUser)) return;
    var nm=(document.getElementById('invNombre').value||'').trim();
    var em=(document.getElementById('invMail').value||'').trim().toLowerCase();
    var es=document.getElementById('invEscuela').value||'';
    if(nm.length<3){ _invEstado('Escribí el nombre y apellido.'); document.getElementById('invNombre').focus(); return; }
    if(!emailOK(em)){ _invEstado('Escribí un correo válido.'); document.getElementById('invMail').focus(); return; }
    if(dominioOK(em)){ _invEstado('Los correos del grupo no necesitan invitación: crean su cuenta directo y la escuela se asigna desde la lista.'); document.getElementById('invMail').focus(); return; }
    if(!es){ _invEstado('Elegí la escuela.'); document.getElementById('invEscuela').focus(); return; }
    if(_U.some(function(u){ return (u.email||'').toLowerCase()===em; })){ _invEstado('Ese correo ya tiene cuenta en la Academy.'); return; }
    var ref=db.collection('invitaciones').doc(em), btn=document.getElementById('invGuardar'); btn.disabled=true;
    ref.get().then(function(s){
      if(s.exists){ btn.disabled=false; _invEstado('Ya hay una invitación para ese correo. Buscala en la lista para reenviarla o reactivarla.'); return; }
      var inv={nombre:nm, email:em, escuela:es, estado:'pendiente', creada:firebase.firestore.FieldValue.serverTimestamp(), creadaPor:(curUser.email||'')};
      return ref.set(inv).then(function(){ _invForm=false; _invMsg={nombre:nm, email:em, escuela:es, nueva:true}; return _recargar(); }).then(function(){ var t=document.getElementById('invTexto'); if(t) t.focus(); });
    }).catch(function(e){ btn.disabled=false; _errAdmin(e); });
  };
  /* Reenviar = volver a mostrar el mensaje listo para copiar. */
  window.__invReenviar=function(id){ var inv=_INV.filter(function(x){ return x.id===id; })[0]; if(!inv) return; _invForm=false; _invMsg={nombre:inv.nombre, email:inv.email, escuela:inv.escuela}; _pintar(); var t=document.getElementById('invTexto'); if(t) t.focus(); };
  window.__invCopiar=function(){
    var t=document.getElementById('invTexto'); if(!t) return;
    function viejo(){ t.select(); try{ document.execCommand('copy'); _invEstado('Mensaje copiado.',true); }catch(e){ _invEstado('Seleccioná el texto y copialo.'); } }
    if(navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t.value).then(function(){ _invEstado('Mensaje copiado.',true); }, viejo); else viejo();
  };
  /* Desactivar no borra: la invitación queda en la lista y se puede reactivar. Si ya se usó, la persona deja de poder entrar. */
  window.__invEstado=function(id, activar){
    if(!isAdmin(curUser)) return;
    var inv=_INV.filter(function(x){ return x.id===id; })[0]; if(!inv) return;
    if(!activar && !confirm('¿Desactivar la invitación de '+(inv.nombre||inv.email)+'?\n\n'+(inv.estado==='usada'?'Ya creó su cuenta: deja de poder entrar a la Academy. ':'El enlace deja de servir. ')+'No se borra nada: podés reactivarla cuando quieras.')) return;
    var ref=db.collection('invitaciones').doc(id);
    ref.get().then(function(s){
      var d=s.data()||{};
      var nuevo=activar?(d.usadaPor?'usada':'pendiente'):'desactivada';
      return ref.set({estado:nuevo, cambiadaPor:(curUser.email||''), cambiadaEl:firebase.firestore.FieldValue.serverTimestamp()},{merge:true});
    }).then(_recargar).catch(_errAdmin);
  };
  function _pintarInv(){
    var h='<section class="ginv" aria-labelledby="ginvT"><div class="ginv-cab"><h2 id="ginvT">Invitaciones <b>fuera del grupo</b></h2>'
      +(_invForm?'':'<button type="button" class="mh-btn pri sm" id="invBtn" onclick="__invAbrir()">Invitar</button>')+'</div>';
    if(_invForm){
      h+='<div class="gcard"><form class="ginv-form" id="invForm" novalidate onsubmit="__invGuardar(event)">'
        +'<div><label class="mh-label" for="invNombre">Nombre y apellido</label><input class="mh-input" id="invNombre" type="text" autocomplete="off" required></div>'
        +'<div><label class="mh-label" for="invMail">Correo</label><input class="mh-input" id="invMail" type="email" inputmode="email" autocomplete="off" placeholder="nombre@gmail.com" required></div>'
        +'<div><label class="mh-label" for="invEscuela">Escuela</label><select class="mh-input" id="invEscuela" required><option value="">Elegí una escuela</option>'
        +_ESCUELAS.filter(function(e){ return e[0]; }).map(function(e){ return '<option value="'+e[0]+'">'+e[1]+'</option>'; }).join('')+'</select></div>'
        +'<div class="acts"><button type="submit" class="mh-btn pri sm" id="invGuardar">Crear invitación</button><button type="button" class="ubtn" onclick="__invCerrar()">Cancelar</button></div>'
        +'</form><p class="ginv-estado" id="ginvEstado" role="alert"></p></div>';
    }
    if(_invMsg){
      var txt=_mensaje(_invMsg);
      h+='<div class="gcard ginv-msg" id="invMsg"><b>'+(_invMsg.nueva?'Invitación creada.':'Mensaje para '+esc(_invMsg.nombre||_invMsg.email)+'.')+'</b> Copialo y mandalo por WhatsApp o por mail.'
        +'<label class="mh-sr" for="invTexto">Mensaje para '+esc(_invMsg.email)+'</label><textarea class="mh-input" id="invTexto" readonly>'+esc(txt)+'</textarea>'
        +'<div class="acts"><button type="button" class="mh-btn pri sm" onclick="__invCopiar()">Copiar mensaje</button>'
        +'<a class="ubtn" style="display:inline-flex;align-items:center;text-decoration:none" href="https://wa.me/?text='+encodeURIComponent(txt)+'" target="_blank" rel="noopener">Abrir WhatsApp</a>'
        +'<a class="ubtn" style="display:inline-flex;align-items:center;text-decoration:none" href="mailto:'+encodeURIComponent(_invMsg.email)+'?subject='+encodeURIComponent('Tu acceso a Humana Academy')+'&amp;body='+encodeURIComponent(txt)+'">Abrir correo</a>'
        +'<button type="button" class="ubtn" onclick="__invCerrar()">Listo</button></div><p class="ginv-estado" id="ginvEstado" role="status"></p></div>';
    }
    if(_invErr){
      h+='<div class="gcard" style="padding:18px 22px;color:var(--mh-ink-2);font-size:14px;line-height:1.6"><b style="color:var(--mh-warn)">Las invitaciones necesitan las reglas nuevas.</b> Publicá firestore.rules en Firebase Console → Firestore Database → Reglas.</div>';
    } else if(!_INV.length){
      h+='<div class="gcard" style="padding:18px 22px;color:var(--mh-mut);font-size:14.5px">Todavía no hay invitaciones. Con «Invitar» sumás a alguien de fuera del grupo con su escuela.</div>';
    } else {
      h+='<div class="gcard" id="invLista">';
      _INV.forEach(function(i){
        var badge=i.estado==='usada'?'<span class="ubadge ub-ok">Usada</span>':i.estado==='desactivada'?'<span class="ubadge ub-off">Desactivada</span>':'<span class="ubadge ub-pend">Pendiente</span>';
        var cuando=i.estado==='usada'&&i.usadaEl?'Cuenta creada el '+_fecha(i.usadaEl):(i.creada?'Invitación del '+_fecha(i.creada):'');
        var cta=_U.filter(function(u){ return (u.email||'').toLowerCase()===i.id; })[0];
        var verif=cta&&cta.mailVerificado ? '<span class="gverif ok">Mail verificado</span>' : '<span class="gverif">Mail sin verificar</span>';
        var idq=esc(i.id).replace(/'/g,'').replace(/\\/g,'');
        h+='<div class="urow inv-row" data-inv="'+esc(i.id)+'"><div><div class="uname">'+esc(i.nombre||i.email)+'</div><div class="umail">'+esc(i.email)+'</div>'
          +'<div class="uprog"><b>'+esc(_escNombre(i.escuela))+'</b>'+(cuando?' · '+esc(cuando):'')+' · '+verif+'</div></div><div>'+badge+'</div><div style="display:flex;gap:6px;flex-wrap:wrap">'
          +(i.estado==='pendiente'?'<button class="ubtn" onclick="__invReenviar(\''+idq+'\')">Reenviar</button>':'')
          +(i.estado==='desactivada'?'<button class="ubtn" onclick="__invEstado(\''+idq+'\',true)">Reactivar</button>':'<button class="ubtn" onclick="__invEstado(\''+idq+'\',false)">Desactivar</button>')
          +'</div></div>';
      });
      h+='</div>';
    }
    return h+'</section>';
  }

  function _cargar(){
    var inv=_cargarInv();
    return Promise.all([inv, db.collection('users').get()]).then(function(r){ var qs=r[1];
      _U=[]; qs.forEach(function(doc){
        var d=doc.data()||{}; var p=_prog(d);
        _ESC[doc.id]=d.escuela||''; /* nueva Academy */
        _U.push({uid:doc.id, name:d.name||'(sin nombre)', email:d.email||'—', invitado:d.rol==='invitado', mailVerificado:!!d.mailVerificado,
          oculto:!!d.oculto || !!d.deleted, esAdmin:_esAdminMail(d.email),
          a:p.a, x:p.x, c:p.c, k:p.k, escuela:d.escuela||'', total:p.a+p.x+p.c+p.k});
      });
    });
  }

  function _pintar(){
    var cont=document.getElementById('gadm'); if(!cont)return;
    var vis=_U.filter(function(u){ return _verOcultas || !u.oculto; });
    var TOT=_tot(), NA=_idsAcademy().length;
    var conEscuela=vis.filter(function(u){ return !!u.escuela; });
    var activos=vis.filter(function(u){ return u.total>0; });
    var sinEmpezar=vis.filter(function(u){ return u.total===0; });

    var h='<div class="gstats">'
     +'<div class="gstat"><b>'+vis.length+'</b><span>usuarios</span></div>'
     +'<div class="gstat"><b>'+activos.length+'</b><span>empezaron</span></div>'
     +'<div class="gstat"><b>'+conEscuela.length+'</b><span>con escuela asignada</span></div>'
     +'<div class="gstat"><b>'+sinEmpezar.length+'</b><span>sin empezar</span></div>'
     +'</div>';

    h+=_pintarInv();

    h+='<div class="gtools"><label class="mh-sr" for="gq">Buscar personas</label><input id="gq" class="mh-input" type="search" placeholder="Buscar por nombre o correo…" value="'+esc(_filtro)+'" oninput="__buscar(this.value)">'
     +'<label class="gchk"><input type="checkbox" id="gocu" '+(_verOcultas?'checked':'')+' onchange="__verOcultas(this.checked)"> Ver ocultas</label></div>';

    var lista=vis.filter(function(u){
      if(!_filtro) return true;
      return (u.name+' '+u.email).toLowerCase().indexOf(_filtro)>=0;
    });
    lista.sort(function(a,b){
      if(a.total!==b.total) return b.total-a.total;
      return (a.name||'').localeCompare(b.name||'');
    });

    if(!lista.length){ h+='<div class="gcard" style="text-align:center;color:var(--mh-mut);padding:28px">Nadie coincide con la búsqueda.</div>'; cont.innerHTML=h; return; }

    h+='<div class="gcard">';
    lista.forEach(function(u){
      var badge = u.esAdmin ? '<span class="ubadge ub-adm">Admin</span>'
        : u.invitado ? '<span class="ubadge ub-na">Por invitación</span>'
        : ((u.total>0 ? '<span class="ubadge ub-pend">En curso</span>'
        : '<span class="ubadge ub-na">Sin empezar</span>'));
      h+='<div class="urow'+(u.oculto?' oculta':'')+'" style="grid-template-columns:minmax(0,2.4fr) auto auto">';
      h+='<div><div class="uname">'+esc(u.name)+(u.oculto?' <span style="color:var(--mh-mut);font-size:12px;font-weight:400">(oculta)</span>':'')+'</div>'
        +'<div class="umail">'+esc(u.email)+'</div>'
        +'<div class="uprog">Academy <b>'+u.k+'</b> completados · Nexo '+u.x+'/5 · Cutaquig '+u.c+'/9'+(u.a?' · Programa anterior '+u.a+'/'+NA:'')+'</div></div>';
      h+='<div>'+badge+'</div>';
      var nmq=esc(u.name).replace(/'/g,'').replace(/\\/g,'');
      h+='<div style="display:flex;gap:6px;flex-wrap:wrap">'+_selEscuela(u)+(u.esAdmin?'':'<button class="ubtn gh" onclick="__renombrar(\''+u.uid+'\',\''+nmq+'\')">Nombre</button>'+(u.total>0?'<button class="ubtn gh" onclick="__reiniciar(\''+u.uid+'\',\''+esc(u.name).replace(/'/g,'')+'\')">Reiniciar</button>':'')+'<button class="ubtn gh" onclick="__ocultar(\''+u.uid+'\','+(u.oculto?'false':'true')+')">'+(u.oculto?'Mostrar':'Ocultar')+'</button>')+'</div>';
      h+='</div>';
    });
    h+='</div>';
    h+='<p style="color:var(--mh-mut);font-size:13px;margin-top:16px;line-height:1.6">Todo el equipo ve los tres recorridos. Crean su cuenta los correos del grupo y los correos con invitación activa. Las personas invitadas ven solo la Academy: Nexo, Cutaquig y la formación comercial quedan para el equipo. Cutaquig® es un medicamento de venta bajo receta: su capacitación es de uso interno y no debe difundirse fuera de Humana.</p>';
    cont.innerHTML=h;
    var q=document.getElementById('gq'); if(q && _filtro){ q.focus(); q.setSelectionRange(q.value.length,q.value.length); }
  }

  window.showAdmin=function(){
    if(!isAdmin(curUser)) return;
    var app=document.getElementById('app'); if(!app)return;
    try{ vista='admin'; }catch(e){}
    app.innerHTML='<section class="blk"><div class="wrap"><button class="back" onclick="'+(window.verAdministracion?'verAdministracion()':'home()')+'"><span aria-hidden="true">←</span> '+(window.verAdministracion?'Administración':'Inicio')+'</button>'
      +'<div class="sh"><div><span class="mh-kicker">Administración · Personas</span><h1 tabindex="-1">Quién está <b>aprendiendo</b></h1></div><p>Todas las personas que entraron a la plataforma y cuánto avanzaron.</p></div>'
      +'<div id="gadm" aria-busy="true"><p class="sub">Cargando…</p></div></div></section>';
    document.title='Administración · Humana Academy'; window.scrollTo(0,0); try{ app.querySelector('h1').focus({preventScroll:true}); }catch(e){}
    _cargar().then(_pintar).then(function(){ var g=document.getElementById('gadm'); if(g)g.removeAttribute('aria-busy'); }).catch(function(e){
      document.getElementById('gadm').innerHTML='<div class="gcard" style="padding:22px"><b style="color:var(--mh-err)">No se pudo cargar</b><p style="color:var(--mh-mut);font-size:14px;margin-top:6px">'+esc(e.message)+'</p></div>';
    });
  };
})();
