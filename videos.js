/* Humana Academy · videos de la Academy (diciembre de 2026).
   Grabados por el equipo de Humana. Van en videos/, en 720p (H.264, inicio rápido), con su portada .jpg.
   Cada clave es un lugar del sitio: portada, inicio, cada escuela y el curso de insuficiencia cardíaca.
   El video que se carga desde el Estudio (campo video de la unidad) tiene prioridad sobre este. */
(function(){
  var V={
    'portada':                     {f:'v01-que-es-humana',       t:'Qué es Humana',                         d:'4:38'},
    'bienvenida':                  {f:'v02-bienvenida',          t:'Bienvenida a Humana Academy',           d:'1:31'},
    'escuela-medicos':             {f:'v03-escuela-medicos',     t:'Escuela de Médicos',                    d:'1:26'},
    'escuela-enfermeria':          {f:'v04-escuela-enfermeria',  t:'Escuela de Enfermería',                 d:'1:18'},
    'escuela-kinesiologia':        {f:'v05-escuela-kinesiologia',t:'Escuela de Fisioterapia / Kinesiología',d:'1:06'},
    'escuela-cuidadores':          {f:'v06-escuela-cuidadores',  t:'Escuela de Cuidadores',                 d:'1:09'},
    'escuela-pacientes':           {f:'v07-escuela-pacientes',   t:'Escuela de Pacientes y familiares',     d:'1:08'},
    'escuela-coordinacion':        {f:'v08-escuela-coordinacion',t:'Escuela de Coordinación asistencial',   d:'1:12'},
    'ic-leccion-1':                {f:'v09-ic-leccion-1',        t:'Insuficiencia cardíaca · Lección 1',    d:'2:42'},
    'ic-leccion-2':                {f:'v10-ic-leccion-2',        t:'Insuficiencia cardíaca · Lección 2',    d:'2:41'},
    'ic-leccion-3':                {f:'v11-ic-leccion-3',        t:'Insuficiencia cardíaca · Lección 3',    d:'2:38'},
    'ic-leccion-4':                {f:'v12-ic-leccion-4',        t:'Insuficiencia cardíaca · Lección 4',    d:'2:35'},
    'ic-leccion-5':                {f:'v13-ic-leccion-5',        t:'Insuficiencia cardíaca · Lección 5',    d:'2:25'},
    'ic-carmen':                   {f:'v14-caso-carmen',         t:'Caso práctico: Carmen',                 d:'2:49'}
  };
  function esc(s){ return String(s).replace(/[&<>"]/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
  /* Reproductor simple: el nativo del navegador (en el celular abre a pantalla completa), con portada y sin descarga automática. */
  function html(k, clase){
    var v=V[k]; if(!v) return '';
    return '<figure class="ha-video'+(clase?' '+clase:'')+'" data-video="'+esc(k)+'">'
      +'<div class="ha-video-fr"><video controls preload="none" playsinline controlslist="nodownload" poster="videos/'+v.f+'.jpg" aria-label="Video: '+esc(v.t)+'">'
      +'<source src="videos/'+v.f+'.mp4" type="video/mp4"></video></div>'
      +'<figcaption><span class="ha-video-k">Video</span><b>'+esc(v.t)+'</b><span class="ha-video-d">'+v.d+'</span></figcaption></figure>';
  }
  /* Un solo video sonando a la vez. */
  document.addEventListener('play', function(e){
    if(!e.target.closest || !e.target.closest('.ha-video')) return;
    document.querySelectorAll('.ha-video video').forEach(function(x){ if(x!==e.target && !x.paused) x.pause(); });
  }, true);
  /* Curso de insuficiencia cardíaca: al principio de cada lección (después del título) y del caso de Carmen. */
  function curso(raiz){
    raiz.querySelectorAll('.ic-leccion').forEach(function(l){
      var n=(l.id||'').replace('leccion-',''), h=l.querySelector(':scope > .ic-lh');
      if(h && V['ic-leccion-'+n] && !l.querySelector(':scope > .ha-video')) h.insertAdjacentHTML('afterend', html('ic-leccion-'+n));
    });
    var c=raiz.querySelector('[data-forma="carmen"]'), h2=c&&c.querySelector(':scope > h2');
    if(h2 && !c.querySelector(':scope > .ha-video')) h2.insertAdjacentHTML('afterend', html('ic-carmen'));
  }
  window.HA_VIDEOS=V; window.HA_video=html; window.HA_videosCurso=curso;
})();
