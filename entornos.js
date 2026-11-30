/* Humana Academy — entornos e íconos.
   Cada entorno (Academy, Nexo, Cutaquig) se reconoce por el color de su cabecera, su ícono y su etiqueta.
   La página declara su entorno en <body data-entorno="academy|nexo|cutaquig">.
   Colores, siempre dentro de la paleta: #170F1E, #D43380, #28449B, #CACACA y blanco (ver entornos.css). */
(function(){
  var T='<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">';
  var P={
    /* entornos */
    academy:'<path d="M2.5 9 12 4.5 21.5 9 12 13.5z"/><path d="M6.5 11v4.6c0 1.6 2.5 3 5.5 3s5.5-1.4 5.5-3V11"/><path d="M21.5 9v5.5"/>',
    nexo:'<circle cx="5.5" cy="12" r="2.6"/><circle cx="18.5" cy="5.5" r="2.6"/><circle cx="18.5" cy="18.5" r="2.6"/><path d="M7.9 10.8l8.2-4.1M7.9 13.2l8.2 4.1"/>',
    cutaquig:'<path d="M9 2.8h6"/><path d="M10 2.8v3h4v-3"/><path d="M8.3 5.8h7.4V19a2.2 2.2 0 0 1-2.2 2.2h-3A2.2 2.2 0 0 1 8.3 19z"/><path d="M8.3 11.5h7.4"/><path d="M11 15h2"/>',
    /* escuelas: íconos propios, dibujados desde el eje de cada una (rediseño visual, 30/11/2026).
       Médicos: un camino que se bifurca (decisiones clínicas). Enfermería: un arco que cubre y visitas regulares (cuidados y seguimiento).
       Kinesiología: articulación y rango de movimiento (funcionalidad). Cuidadores: ojo con pupila en anillos (observación cotidiana).
       Pacientes: la casa con la persona en el centro (autocuidado). Coordinación: tres nodos en circuito (circuitos y recursos). */
    medicos:'<g transform="scale(.5)" stroke-width="3.2"><path d="M8 24h12"/><path d="M20 24c6 0 8-10 16-10"/><path d="M20 24c6 0 8 10 16 10" stroke-dasharray="2 5"/><rect x="16.5" y="20.5" width="7" height="7" rx="1.5" transform="rotate(45 20 24)"/><circle cx="38" cy="14" r="3" fill="currentColor"/></g>',
    enfermeria:'<g transform="scale(.5)" stroke-width="3.2"><path d="M9 22a15 15 0 0 1 30 0"/><path d="M7 32h34"/><circle cx="12" cy="32" r="2.4" fill="currentColor"/><circle cx="20" cy="32" r="2.4" fill="currentColor"/><circle cx="28" cy="32" r="2.4" fill="currentColor"/><circle cx="36" cy="32" r="2.4"/></g>',
    kinesiologia:'<g transform="scale(.5)" stroke-width="3.2"><path d="M10 38l12-12"/><path d="M22 26l14-6"/><circle cx="22" cy="26" r="3.4"/><path d="M33 33a14 14 0 0 0 4-10" stroke-dasharray="2 5"/><path d="M34.5 19.5 37 21l-1.2 2.6"/></g>',
    cuidadores:'<g transform="scale(.5)" stroke-width="3.2"><path d="M6 24s7-10 18-10 18 10 18 10-7 10-18 10S6 24 6 24z"/><circle cx="24" cy="24" r="6"/><circle cx="24" cy="24" r="2" fill="currentColor"/></g>',
    pacientes:'<g transform="scale(.5)" stroke-width="3.2"><path d="M8 22 24 9l16 13"/><path d="M12 19v19h24V19"/><circle cx="24" cy="25" r="3.2"/><path d="M18.5 38a5.5 5.5 0 0 1 11 0"/></g>',
    coordinacion:'<g transform="scale(.5)" stroke-width="3.2"><circle cx="24" cy="10" r="4"/><circle cx="10" cy="35" r="4"/><circle cx="38" cy="35" r="4"/><path d="M21.8 13.6 12.2 31.4M26.2 13.6l9.6 17.8M14 35h20"/><path d="M30 31.5 34 35l-4 3.5"/></g>',
    /* menú */
    inicio:'<path d="M3.5 11 12 4l8.5 7"/><path d="M5.8 9.4V20h12.4V9.4"/><path d="M10 20v-5.2h4V20"/>',
    certificado:'<rect x="3.5" y="4" width="17" height="12.5" rx="1.8"/><path d="M7.5 8.3h9M7.5 11.6h5.5"/><path d="M15.5 14.5l-1 6 2.5-1.4 2.5 1.4-1-6"/><circle cx="17" cy="13.2" r="1.9"/>',
    administracion:'<circle cx="12" cy="12" r="3"/><path d="M12 2.8v2.6M12 18.6v2.6M21.2 12h-2.6M5.4 12H2.8M18.5 5.5l-1.8 1.8M7.3 16.7l-1.8 1.8M18.5 18.5l-1.8-1.8M7.3 7.3 5.5 5.5"/>',
    salir:'<path d="M14.5 4.5H18a1.5 1.5 0 0 1 1.5 1.5v12a1.5 1.5 0 0 1-1.5 1.5h-3.5"/><path d="M10 8l-4 4 4 4M6 12h9.5"/>'
  };
  window.HA_icono=function(nombre, clase){
    var p=P[nombre]; if(!p) return '';
    return clase ? '<span class="'+clase+'">'+T+p+'</svg></span>' : T+p+'</svg>';
  };
  window.HA_ENTORNOS={
    academy:{t:'Humana Academy', etiqueta:'Formación'},
    nexo:{t:'Humana Nexo', etiqueta:'Programa'},
    cutaquig:{t:'Cutaquig®', etiqueta:'Producto'}
  };
  /* Ícono y etiqueta en la marca de la cabecera. */
  function marcar(){
    var b=document.body, ent=b && b.getAttribute('data-entorno'), e=window.HA_ENTORNOS[ent];
    if(!e) return;
    var brand=document.querySelector('header.top .brand');
    if(!brand || brand.querySelector('.ent-ico')) return;
    brand.insertAdjacentHTML('afterbegin', window.HA_icono(ent,'ent-ico'));
    var w=brand.querySelector('.mh-word');
    if(w) w.insertAdjacentHTML('afterend','<span class="ent-tag">'+e.etiqueta+'</span>');
  }
  /* Se marca apenas existe la cabecera (el script va después de ella), sin esperar a que terminen de bajar los demás
     scripts: así la vista de carga ya muestra la cabecera completa y nada se corre cuando llega el contenido. */
  marcar();
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', marcar);
})();
