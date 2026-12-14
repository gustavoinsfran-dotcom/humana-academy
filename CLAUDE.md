# Humana Academy · Guía del proyecto

Leela entera antes de tocar nada.
Versión 2 · 26 de noviembre de 2026 · Responsable: Gus (Gustavo Insfran).

## 1. Qué es

Humana Academy es la plataforma de formación de Humana Health & Care.
Sitio: https://academy.humanahc.com.ar
La pensó, la estructuró y la construyó Gus desde cero. Humana España está por replicarla.

Costo cero, y la idea es mantenerla así.

## 2. Quiénes

| Persona | Rol en la Academy |
|---|---|
| Gus · gustavo.insfran@infinitypharma.com.ar | Dueño del proyecto. Administrador. Aprueba todo lo que se publica. |
| Karina Ojanguren · k.ojanguren@humanahc.com | Dirección Médica. Define y valida todo el contenido clínico. Administradora y editora en el Estudio. |
| David Gonzalez · d.gonzalez@humanahc.com | Responsable tecnológico de Humana España. |
| Alejandro Salz · alejandro.salz@humanahc.com.ar | Equipo comercial, Argentina. |
| Eduardo e Iñaki Carretero | Humana España. Iñaki administra la web humanahc.com. |

Regla: el contenido clínico lo define Karina. Claude no agrega, quita ni reinterpreta contenido clínico.

## 3. Decisiones tomadas

- **Repositorio público.** Confirmado por Gus. Todo el proyecto vive acá: código, guía, material de Karina y pruebas.
- **Material de Karina, al pie de la letra.** Se carga completo, tal cual: seis escuelas, nueve troncos, catálogo entero de patologías (incluida oncología y paliativos), evaluación y gobernanza. No se recorta nada.
- **Las seis escuelas se construyen todas**, incluidas Cuidadores y Pacientes.
- **Acceso de cuidadores y pacientes: más adelante.** Hoy el login es solo con correo del grupo. Más adelante se habilita una "llave" para cuidadores y pacientes (nueva ruta de usuario). La plataforma se arma preparada para eso, sin bloquear el resto.

## 4. Cómo está hecha

**Hosting.** Sitio estático en GitHub Pages.
- Repo: github.com/gustavoinsfran-dotcom/humana-academy.
- Rama main = lo publicado. Cada cambio en main sale en vivo en unos minutos.
- Dominio propio por el archivo CNAME.

**Acceso y datos.** Firebase, proyecto humana-academy, plan gratuito Spark.
- Login con correo y contraseña. Cada persona crea su cuenta.
- Hoy solo correos del grupo: @humanahc.com, @humanahc.com.ar, @infinitypharma.com.ar.
- Correos de fuera del grupo (cuidadores, pacientes, externos): solo con invitación. Administración → Personas → Invitar (nombre, correo y escuela). Colección `invitaciones`, id = correo en minúsculas, estados pendiente, usada y desactivada (no se borran). Al crear la cuenta, la escuela sale de la invitación, el rol queda "invitado" y la invitación pasa a usada. Sin invitación ven "Pedí tu acceso a tu referente de Humana". Antes de entrar confirman su mail con el enlace de verificación de Firebase (pantalla "Confirmá tu mail" con "Reenviar mail"); las reglas exigen mail verificado para el alta y para leer la Academy. En Personas se ve si cada invitado verificó (`mailVerificado` en su usuario). Las personas invitadas ven solo la Academy: Nexo, Cutaquig, comercial y el archivo son del equipo.
- Firestore, colección `users`: nombre, correo, puntajes por ruta (`scores`, `nexo.scores`, `cutaquig.scores`, `comercial.scores`).
- Firestore, colección `modulos`: el contenido que Karina edita en el Estudio, con historial en `versiones`.
- Reglas en `firestore.rules`. Los administradores están en `firebase-auth.js` (ADMINS) y en las reglas: tienen que coincidir. Las reglas se publican desde la consola de Firebase.

**Archivos.** index.html (sin sesión, la portada pública; con sesión, la Academy: recorrido de Karina del Módulo 0 al 5, Mi escuela, Certificados, Administración y formaciones específicas) · portada.css y portada.js (portada pública: secciones, capa por país y cambio a la Academy al entrar) · portada-vivo.css y portada-vivo.js (portada: dispositivo animado del hero, "Cómo se aprende" fija con cinco demos, escuelas, franja de troncos, bloques de color, cursor y cifras 6/9/40; las demos se pausan con el mouse encima y avanzan con un clic o un toque) · certificado.css (certificado de Humana Academy: vista previa en la portada y Certificados adentro; se habilita con el Módulo 0 y lleva los módulos completados) · img/equipo/ (fotos de personas, ver abajo) · og-academy.png (imagen para compartir) · robots.txt y sitemap.xml (solo se indexa la portada) · academia-estructura.js y academia-contenido.json (estructura y material de Karina) · estudio-academia.html (el Estudio: solo Karina y Gus) · firebase-auth.js (login, progreso, panel de personas) · entornos.css y entornos.js (color, ícono y etiqueta de cada entorno; íconos de escuela) · visuales.css y visuales.js (capa visual y movimiento: sello de la Doctrina, camino del recorrido, rueda de troncos, caso Antonio; solo opacidad y transform, quieto con reducir movimiento) · curso.js y curso.css (cursos completos de patologías, hoy insuficiencia cardíaca: lecciones, perfiles por escuela, Carmen, simulación, ficha imprimible y evaluación escrita) · indice.css e indice.js (índice lateral de lectura en lecciones, unidades, cursos y la Doctrina: se arma solo con los h2 del contenido cuando hay 3 o más; escritorio desde 1100 px, índice fijo a la derecha con barra de avance, sección actual y leídas; debajo, botón "Índice" fijo abajo que abre un panel; respeta reducir movimiento) · nexo.html · cutaquig.html y calculadora.html · comercial.html (con capa por país; todavía no está en la portada) · metodo.css y metodo-pistas.css (identidad) · videos.js y videos.css (videos de la Academy: dónde va cada uno y el reproductor) · videos/ (los videos en 720p, con su portada .jpg) · sw.js (subir ha-vN en cada cambio) · fonts/ · pruebas/ · docs/karina/ (material de Karina).

**Archivado (no se borra).** archivo.html (programa anterior: diez módulos de Medicina de Continuidad, caso Doña Elena y mapa; conserva sus certificados) · estudio.html, modulos-base.js, contenido.js y extras.js (su Estudio, contenido y mensajes) · academia.html (redirige al inicio) · estratificador.html (fuera del menú y de la portada).

**Portada pública.** academy.humanahc.com.ar sin sesión muestra la portada; con sesión entra directo a la Academy. Se decide antes de pintar con la pista `ha_sesion` en localStorage (la pone firebase-auth.js al entrar y la borra al salir). "Ingresar" lleva a `#ingresar` (el acceso de siempre). Las páginas internas siguen pidiendo sesión y con noindex; sin sesión mandan a `index.html?volver=…`, que abre el acceso directo. "Hablemos" abre un correo a Gus con el asunto "Humana Academy para instituciones": sin formularios. Textos solo de la Doctrina y del material de Karina; sin testimonios, cifras de alumnos, precios ni promesas de resultado.

**Fotos de personas** (portada pública: "Quién está detrás", firma en "Contenido validado" y franja "El equipo").
- Solo fotos reales del equipo de Humana, con autorización de la persona. Nada de bancos de imágenes ni fotos generadas con IA. Ningún paciente identificable.
- Van en `img/equipo/`, con el nombre en minúsculas y guiones: `nombre-128.webp`, `nombre-256.webp` y lo mismo en `.jpg` (cuadradas; la de 256 es la versión para retina). Karina tiene además 64, 200 y 400. Calidad 80, menos de 40 KB cada una.
- Recorte cuadrado con la cara centrada y fondo oscuro o limpio. El marco (círculo de la Doctrina) lo pone el CSS: no se edita la foto.
- La franja "El equipo" (de 4 a 8 personas) está en index.html, sección `#equipo`, con un modelo de tarjeta en el comentario. Se muestra sola cuando hay al menos una persona en la lista; vacía, no se ve. Cada foto lleva texto alternativo "Nombre Apellido, rol en Humana".

**Videos** (diciembre de 2026). Los graba el equipo de Humana. Hoy son 14: "Qué es Humana" en la portada pública, la bienvenida en el inicio (debajo del recorrido, para que la vista de carga no salte), uno arriba de cada escuela (también en "Mi escuela" mientras está bloqueada) y uno por lección del curso de insuficiencia cardíaca más el caso de Carmen.
- Se alojan en el repo, en `videos/`, para mantener el costo cero. Nunca el original en 4K: GitHub admite hasta 100 MB por archivo y recomienda menos de 1 GB por repo. Los originales quedan en la compu de Gus.
- Se comprimen a 720p, unos 3 MB por minuto: `ffmpeg -i original.mp4 -vf scale=-2:720 -c:v libx264 -preset slow -crf 26 -pix_fmt yuv420p -c:a aac -b:a 96k -ac 2 -movflags +faststart videos/nombre.mp4`. Portada: `ffmpeg -ss 20 -i videos/nombre.mp4 -frames:v 1 -q:v 4 videos/nombre.jpg`.
- Nombre en minúsculas y con guiones (`v15-tema.mp4`). Se suma en el mapa de videos.js; el video que se carga desde el Estudio en una unidad tiene prioridad.
- Reproductor nativo del navegador, con portada, `playsinline` y `preload="none"`. Suena uno a la vez. sw.js no guarda los .mp4 en caché.

**Menú.** Para todos: Inicio, Mi escuela, Certificados, Salir. Para administradores, además, Administración: Estudio, Personas, vista previa (Ver borradores / Ver como alumna) y Archivo.

**Entornos.** Academy #D43380, Nexo #170F1E, Cutaquig #28449B, cada uno con su ícono y etiqueta (Formación, Programa, Producto).

**Identidad.** Toda la Academy usa la identidad método Humana. Paleta: #170F1E, #D43380, #28449B, #CACACA, blanco. No se modifica.

**Capa por país** (hoy en comercial.html; pasa a toda la Academy).
- Marcas `[[España|Argentina]]` en el contenido. Se resuelven según el correo.
- @humanahc.com ve España: el texto de Karina tal cual. Los demás ven Argentina.
- Un botón al pie permite ver la otra versión. Se guarda en localStorage `ha_pais`.
- La versión Argentina cambia solo el léxico y los datos locales, nunca el contenido clínico:
  - tuteo → voseo
  - fisioterapia → kinesiología (la escuela se llama "Fisioterapia / Kinesiología" en ambas)
  - ingreso → internación
  - aseguradoras → prepagas, obras sociales e instituciones
  - hospitalización a domicilio → internación domiciliaria
  - emergencias: "teléfono de emergencias de tu lugar" en las dos versiones, como en los videos (decisión de Gus, 14 de diciembre de 2026). La marca 112 → 107 (SAME) o 911 de pais.js queda para textos nuevos que digan 112.

## 5. Cómo se trabaja

1. Los cambios del sitio van en una rama, con un pull request que Gus aprueba. Nunca directo a main.
2. Antes de proponer un cambio, correr la regresión completa (sección 6). Cero fallas nuevas.
3. Todo lo que Gus comparte de Karina ya está revisado y validado con ella. Se carga tal cual y se publica. No se le pide revisión a Karina.
4. Nada se borra: se archiva.
5. No inventar herramientas ni procesos que el equipo no usa.

**Pendiente hoy.** La rama `formacion-comercial` espera el OK de Karina. Suma la tarjeta en el inicio, el avance comercial en el panel, sw ha-v14 y metodo-pistas.css?v=2 en todas las páginas.

**Revisión automática.** Una tarea programada corre la regresión todos los días a las 7:43 (hora de Argentina). Si encuentra errores, redacta las instrucciones del arreglo para Claude Code y avisa a Gus.

## 6. Pruebas

Playwright con Firebase simulado (`pruebas/mockfb.js`).

```
(python3 -m http.server 8765 >/dev/null 2>&1 &) && sleep 1 && NODE_PATH=$(npm root -g) node pruebas/regresion.js
```

Correr desde la raíz del repo. El servidor y la prueba van en el mismo comando. Capturas en /tmp/humana-regresion.
Cada función nueva suma sus pruebas.

## 7. Cómo escribir

- Frases cortas. En positivo. Sin relleno ni lenguaje corporativo.
- Nunca guion bajo en textos, títulos ni nombres de archivo visibles.
- Casos siempre ficticios o anonimizados (como Antonio, el caso de Karina).

**Vocabulario de la Doctrina Humana**

| Usar | Evitar |
|---|---|
| Dirección clínica domiciliaria | Humanización |
| Trayectoria, continuidad asistencial | Acompañamiento |
| Paciente complejo, post-alta | Cercanía |
| Gasto gestionado, trazabilidad | Ahorro garantizado |
| método Humana | Método CASA (retirado en septiembre de 2026) |
| Humana, desde 2011 | Más de 15 años |
| Internación domiciliaria (Argentina) | Hospitalización a domicilio (Argentina) |

**Herramientas Humana.** Humana Uno (historia clínica), Humana Intelligen (reglas, alertas, tareas y planes), app paciente, app cuidador, Impacto Humana. Se escribe "Humana Intelligen" en toda la Academy, como lo escribe Karina en la Doctrina y en el curso de insuficiencia cardíaca (decisión de Gus, diciembre de 2026).

**Regulatorio Argentina.** Ley 17.132, Ley 25.326, Res. 704/2000. Sin promesas de resultado ni claims terapéuticos.

## 8. La reestructuración (material de Karina, noviembre de 2026)

Archivos originales en `docs/karina/`:
- Doctrina Humana, nueva edición, borrador v2 (PDF, 14 páginas)
- Programa Integral Visual (nueve troncos y seis escuelas, con la tabla completa por perfil)
- Programa por Enfermedades
- Módulo 01 Insuficiencia cardíaca (piloto anterior, con el caso Antonio: archivado)
- Humana Academy Insuficiencia Cardiaca.docx (curso completo, diciembre de 2026)
- Índice de formación (ocho unidades por escuela)
- material-karina.md: el texto de todo lo anterior, para consulta rápida

Los documentos originales mandan. Este resumen es un mapa; ante cualquier diferencia, vale el original.

### 8.1 Principio rector

Una misma doctrina, nueve troncos comunes y seis escuelas.
Cambian el lenguaje, la profundidad y las competencias de cada perfil. Compartir el itinerario no significa compartir atribuciones clínicas.

### 8.2 Estructura de la nueva Academy

| Módulo | Contenido | Para quién |
|---|---|---|
| 0 · Doctrina Humana | Principios, líneas firmes, test de coherencia, conceptos clave, cómo se organiza el conocimiento, arquitectura de la Academy, vocabulario y Carta Magna. Obligatorio. El núcleo se lee en 15 minutos; el resto es de consulta | Todos |
| 1 · Tronco metodológico común | Los nueve troncos | Todos, adaptado a cada perfil |
| 2 · Formación por perfil | Las seis escuelas | Cada perfil, su escuela |
| 3 · Patologías | Fichas por enfermedad | Todos, cada uno desde su responsabilidad |
| 4 · Herramientas tecnológicas | Humana Uno, Humana Intelligen, app paciente, app cuidador, comunicación, alertas y coordinación, Impacto Humana | Según permisos de cada rol |
| 5 · Aplicación práctica y evaluación | Casos clínicos, microcambios, simulación, uso de herramientas, competencias | Todos |

Tres niveles: 1) nueve troncos comunes, 2) enfermedades, 3) casos y práctica.

### 8.3 Los nueve troncos

| # | Tronco | Subtítulo | Objetivo común |
|---|---|---|---|
| 01 | Comprender | Persona y contexto | Comprender a la persona y su contexto |
| 02 | Valorar | Situación inicial | Identificar la situación basal y las necesidades |
| 03 | Clasificar | Complejidad y riesgo | Interpretar estabilidad, complejidad y riesgo |
| 04 | Planificar | Objetivos y tareas | Definir y organizar un plan individualizado |
| 05 | Observar | Microcambios | Reconocer cambios respecto a la situación habitual |
| 06 | Actuar | Respuesta adecuada | Responder dentro de las competencias y activar ayuda |
| 07 | Comunicar | Continuidad asistencial | Transmitir información útil y a tiempo |
| 08 | Comprobar | Evolución y resultados | Verificar resultados y actualizar el plan |
| 09 | Tecnología | Registro y coordinación | Utilizar las herramientas con seguridad y trazabilidad |

Cada tronco tiene una versión por escuela (tabla completa en el Programa Integral Visual). Se carga tal cual.

### 8.4 Las seis escuelas

| Escuela | Eje |
|---|---|
| Médicos | Decisiones clínicas |
| Enfermería | Cuidados y seguimiento |
| Fisioterapia / Kinesiología | Funcionalidad |
| Cuidadores | Observación cotidiana |
| Pacientes y familiares | Autocuidado |
| Coordinación asistencial (coordinadores y responsables de unidades asistenciales) | Circuitos y recursos |

Unidades de cada escuela:
- Médicos, Enfermería, Fisioterapia, Cuidadores y Pacientes: las ocho unidades del Índice de formación, tal cual.
- Coordinación asistencial: se construye con lo que el material ya define para ese perfil (sus nueve troncos del Programa Integral Visual, su adaptación en el Programa por Enfermedades y en el Módulo 01). Cuando Karina mande su índice de ocho unidades, se reemplaza.

### 8.5 Patologías

Plantilla única de 10 apartados por enfermedad:
1. Definición y alcance
2. Causas y evolución habitual
3. Manifestaciones clínicas y síntomas
4. Valoración y diagnóstico (según competencias)
5. Tratamientos y cuidados habituales
6. Criterios de estabilidad individual
7. Microcambios y signos de deterioro
8. Actuaciones por perfil y límites competenciales
9. Comunicación, escalado y criterios de urgencia
10. Registro, evolución, resultados y reevaluación

De cada ficha clínica maestra salen seis versiones, una por escuela.

Catálogo completo (Programa por Enfermedades):

| Área | Módulos |
|---|---|
| Cardiovascular | Insuficiencia cardíaca; hipertensión arterial; fibrilación auricular; cardiopatía isquémica |
| Respiratoria | EPOC; asma; insuficiencia respiratoria; neumonía |
| Neurológica | Demencias; enfermedad de Parkinson; ictus y secuelas |
| Endocrina y metabólica | Diabetes mellitus; trastornos tiroideos; desnutrición; obesidad |
| Renal y urinaria | Enfermedad renal crónica; infección urinaria; incontinencia; retención urinaria |
| Digestiva y deglución | Estreñimiento; disfagia; reflujo; trastornos digestivos frecuentes |
| Musculoesquelética y funcional | Artrosis; osteoporosis; sarcopenia; caídas |
| Piel y heridas | Lesiones por presión; heridas crónicas; lesiones vasculares; pie diabético |
| Salud mental y cognición | Depresión; ansiedad; insomnio; delirium |
| Oncología y paliativos | Enfermedad oncológica avanzada; dolor; control de síntomas; final de vida |
| Síndromes transversales | Fragilidad; pluripatología; polifarmacia; dependencia |

Orden de desarrollo: insuficiencia cardíaca (piloto), EPOC, demencias, diabetes y fragilidad. Las demás aparecen en el catálogo como "próximamente" hasta que Karina mande su ficha.

**Curso de insuficiencia cardíaca (diciembre de 2026).** Reemplaza al piloto. Propósito, "Humana es un equipo vivo", lecciones 1 a 5, la tos, el caso de Carmen (tres escenas), práctica final con la ficha "Cómo estoy cuando estoy bien", simulación por roles en cuatro pasos y evaluación escrita (tres preguntas comunes y una de rol; aprueba con 3 de 4 y la pregunta 2, de emergencia, es crítica). Se genera con `docs/karina/contenido.py` desde el .docx original y se pinta con curso.js y curso.css. Cada escuela ve primero su parte y las demás plegadas; Fisioterapia / Kinesiología ve todo abierto. Las respuestas escritas y la ficha no se guardan (datos de salud): solo se guarda si aprobó. El 112 del original dice "teléfono de emergencias de tu lugar" en los dos países, como en los videos (única diferencia con el original, aprobada por Gus). Capa por país: patata → papa, tripa → panza, tumbarse → acostarse y voseo en las instrucciones.

**Piloto anterior (archivado): Módulo 01 Insuficiencia cardíaca.** Ficha clínica maestra, circuito de trabajo (paciente/cuidador → observación y registro → valoración profesional → decisión y plan → resultado y revisión), caso longitudinal ficticio de Antonio (82 años) y seis adaptaciones. Cada adaptación trae competencia esperada, contenidos, ejercicio con Antonio, preguntas de evaluación y herramienta tecnológica. Evaluación común con cinco criterios de superación.

### 8.6 Cómo se enseña y cómo se evalúa

Cada unidad sigue cinco pasos: aprender (explicación breve), comprender (un caso común contado con el lenguaje de cada perfil), aplicar (ejercicio dentro de las competencias), registrar y comunicar (con las herramientas reales), comprobar (evaluación).

Cada unidad incluye objetivos medibles y conocimientos previos, explicación adaptada al perfil, caso con línea basal y microcambios, actividad práctica y uso de herramientas, evaluación con criterios de superación, y bibliografía con fecha de revisión y responsable clínico.

Evaluación: cinco preguntas de conocimiento y una simulación del caso.
**Error crítico de seguridad = no aprueba**, aunque la nota alcance. Por ejemplo, omitir una emergencia o recomendar un cambio de medicación sin habilitación.

### 8.7 Gobernanza

- Cada contenido muestra autor, revisor clínico, versión, fecha y referencias.
- Los umbrales de alerta y las recomendaciones terapéuticas van en protocolos, no en la formación.
- Cuidadores y pacientes no se forman para diagnosticar ni para modificar medicación.
- H1–H4 lo asigna el equipo clínico. Pacientes y cuidadores conocen sus implicaciones, no lo asignan.
- La respuesta favorable a un tratamiento no confirma por sí sola un diagnóstico.
- La tecnología no sustituye el juicio clínico. El acceso y las acciones se delimitan por rol.
- La doctrina revisa sus criterios cada seis meses (primera revisión: mayo de 2027). El núcleo cambia solo con aprobación de Dirección Médica y Dirección General. Cada versión lleva número y fecha; la anterior se archiva.
- El material que comparte Gus ya está validado con la Dirección Médica: se carga y se publica. Lo que falta (por ejemplo, preguntas de evaluación) se le pide a Karina como contenido nuevo, no como revisión.

### 8.8 Fases de implantación (Karina)

1. Validar el índice maestro y las competencias de cada escuela.
2. Desarrollar las nueve unidades maestras.
3. Adaptar materiales, videos y casos a cada perfil.
4. Sumar módulos clínicos o técnicos especializados.
5. Pilotar, evaluar y revisar.

### 8.9 Qué cambia en la plataforma

| Necesidad | Hoy | Cambio |
|---|---|---|
| Perfil por usuario (escuela) | No existe | Campo `escuela` en el usuario. Lo asignan los administradores desde el panel; mientras no tenga, ve el Módulo 0 y el tronco común |
| Acceso de cuidadores y pacientes | Solo correo del grupo | Se deja preparado el rol. La "llave" de acceso se habilita más adelante |
| Contenido por perfil | Una ruta igual para todos | Cada unidad con sus seis versiones |
| Módulo 0 obligatorio | No existe | Se completa antes del resto |
| Error crítico en la evaluación | Solo nota | Preguntas marcadas como críticas: si se fallan, no aprueba |
| Simulación del caso | Solo preguntas | Formato nuevo de ejercicio |
| Ficha de gobernanza | No existe | Autor, revisor, versión, fecha y referencias, editables en el Estudio |
| Plantilla de patologías | No existe | Plantilla de 10 apartados en el Estudio |
| España / Argentina | Solo comercial | Capa por país en toda la Academy |
| Videos | Sacados con el rebranding | Cada unidad con lugar para video. Los graba el equipo de Humana (tiene estudio de grabación). Los primeros 14 ya están (ver Videos, sección 4) |

Las rutas actuales (Nexo, Cutaquig, Formación comercial) siguen. Los módulos actuales del método Humana se archivan cuando la nueva estructura esté publicada; no se borran.

## 9. Orden de trabajo

1. Rama `reestructuracion`.
2. Estructura nueva: módulos 0 a 5, nueve troncos, seis escuelas, campo escuela por usuario, catálogo de patologías.
3. Carga del Módulo 0 Doctrina Humana completo y del piloto Insuficiencia cardíaca con sus seis versiones.
4. Estudio: plantillas de unidad y de patología, ficha de gobernanza, preguntas críticas.
5. Capa por país en toda la Academy.
6. Regresión completa con pruebas nuevas.
7. Pull request para Gus. Gus aprueba y se publica.
