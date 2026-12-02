# Custodia: buscador de envíos

Copia de respaldo del artifact publicado en claude.ai
(https://claude.ai/artifact/4DfAbYsxbJmyQFXj6wdyJW), versión 1796055868-25a8.

App para la bodega de custodia de una transportadora en Colombia: búsqueda de
envíos por descripción, registro con video, reclamos, inventario, conciliación
de guías, disposición final (rezago y donación) y tablero.

Funciona dentro de claude.ai: usa `window.claude` (base de datos compartida,
archivos, IA y perfil de usuario). Abierta como archivo local se ve la
interfaz, pero sin datos.

## Clientes y privacidad

- Los clientes reportan su envío en un formulario aparte
  (`formulario_cliente.html`, publicado en
  https://claude.ai/artifact/BAiMtJfmiKdPprtB8fpiB5). El formulario no lee
  ningún dato: arma el reporte y lo envía por WhatsApp a la empresa.
- Si alguien sin acceso de personal abre la app interna (lector, visitante de
  fuera de la organización o sin sesión), ve solo una pantalla para reportar
  su envío. Las reglas de la base de datos le impiden leer paquetes,
  reclamos, fotos y configuración. Solo `publico/portal` (nombre, logo, color
  y WhatsApp de la empresa) es legible para todos.
- El personal puede eliminar fotos, videos y reclamos (si la subida está
  restringida, solo el personal autorizado y los administradores). Cada
  eliminación pide un motivo y queda en el Tablero (quién, cuándo, por qué,
  sin guardar los datos borrados). Los archivos que la cuenta no pudo borrar
  quedan ocultos y un administrador termina de borrarlos desde el Tablero.

## Sitio de subastas aparte

**Separada de C.A.G (diciembre de 2026):** Custodia ya no nombra ni enlaza a C.A.G (antes Martillo, `apps/subastas`), para que venderle Custodia a una transportadora no se vea como conflicto de interés con la página de subastas. El enlace de lotes (`config/subasta.url`) quedó vacío; la transportadora pone el de la página de subastas que elija.

La transportadora no subasta directamente. Los lotes listos se exportan desde
Subastas con el botón «Publicar en la página» (uno por lote, o «Publicar
listos en la página» para todos): Custodia copia los lotes con sus fotos
(formato `custodia-lotes`, o el .zip) para el sitio de subastas que use la
transportadora, donde se publican. Solo se publican los
que cumplen el rezago, con precio aprobado y foto del objeto; si falta algo,
el botón dice qué y ofrece corregir la fecha de llegada, registrar el acta o
agregar la foto (con un reclamo abierto solo avisa que no se subaste).
Copiar no cuenta como publicar: el lote queda "copiado, falta pegarlo en la
página" hasta que el personal toca «Ya quedó en la página»; solo entonces
aparece el enlace al lote. El .zip queda registrado aparte como "en catálogo
.zip".
El .zip de Catálogo web sigue sirviendo para otros sistemas. Allí se hacen la inscripción con aprobación, las
ofertas en sobre cerrado y la adjudicación. El enlace de cada lote se
configura en Custodia como `https://<sitio>/#lote-{lote}`. Ver
`../subastas/README.md`.

## Del rezago a la subasta, cobro y clientes

- **Apertura en lote** (aviso del Inventario o botón en Subastas): toma los
  paquetes con más de 3 meses o en rezago, sin reclamo abierto, en orden de
  sede y estante. Testigo, acta, fondo de la foto de venta y "aprobar el
  precio sugerido" se piden una sola vez. Por paquete: una foto del objeto;
  en paralelo la IA declara estado, descripción y precio, y el recorte arma
  la foto de venta. "Guardar y siguiente" (o Enter) lo deja fuera de caja en
  OB/OD, con lote y precio base aprobado si está bueno, o en Averías si está
  dañado, y pasa al siguiente. Al final, un resumen.
- **Atribución al entregar**: cada entrega guarda cómo se encontró el envío
  (sugerido desde el historial); "tenía guía legible" no cuenta para el cobro.
- **Liquidación mensual** (Tablero): envíos recuperados que cuentan (10 % del
  valor declarado, mínimo $8.000, tope $150.000) y ventas en subasta del mes
  (10 % del neto, con el mismo tope de $150.000 por objeto), más IVA. Todo es
  configurable en `config/cobro`; descarga en CSV.
  - El neto es el precio de martillo, sin el cargo que paga el comprador,
    menos la comisión que cobra la página de subastas; al registrar la venta
    se escriben los dos valores. Antes el cobro era el 15 % del valor bruto y
    sin tope, y rematar podía pagarle a Custodia más que devolver el envío.
  - Los artículos en consignación de clientes (`consignacion`) no entran en
    este cobro.
- **Estado del reclamo para el cliente**: el personal publica solo el estado
  de cada reclamo con número REC (en `publico/estados/reclamos`, sin nombres
  ni guías) y el cliente lo consulta en su pantalla con ese número.
- **Comprobante de entrega en PDF** (jsPDF 2.5.1 desde cdnjs): encabezado con
  la marca de la empresa, datos del envío y de la entrega, cómo se encontró,
  hasta 3 fotos, QR a la ficha y líneas de firma. Se ofrece al entregar y en
  la ficha de cada envío entregado.
- **Precio de MercadoLibre**: la app no puede entrar a internet, así que el
  personal abre la búsqueda, copia la página y la pega; la app saca los
  precios, descarta los raros (rango intercuartílico y 0,35 a 3 veces la
  mediana) y, si hay IA, deja solo los del mismo producto (prefiere usados).
  La mediana queda como precio de referencia del lote.
- **Aviso de lotes de rezago** en Inventario, Rezago y Subastas: lotes que
  cumplieron el plazo (recuperación y respuesta del ICBF) con paquetes por
  abrir, lotes a los que les falta el ofrecimiento al ICBF, a entidades sin
  ánimo de lucro o algún paso del procedimiento, y plazos que vencen en 7
  días o menos; botón "Abrir en lote" y aviso por WhatsApp.
- **Procedimiento completo antes de subastar** (Ley 1369 de 2009, art. 52;
  Resoluciones MinTIC 1822 de 2018 y 2615 de 2022): un lote de rezago solo se
  subasta con comité, acta, publicación en la web y aviso a la Procuraduría
  registrados; con el plazo de recuperación vencido (3 meses completos desde
  la publicación, antes 2 meses + 30 días); con los 15 días hábiles del ICBF
  vencidos, contados sin festivos de Colombia; y con el paso nuevo "Ofrecido a
  entidades sin ánimo de lucro, sin que ninguna lo pidiera". La interpretación
  de los plazos hay que confirmarla con el abogado.
- **Apertura en lote de todas las sedes a la vez**: se elige una sede o todas;
  cada sede puede trabajar al mismo tiempo y la app salta lo que otra sede ya
  abrió; resumen por sede.
- **A subasta con un clic** (Inventario): botón por fila y casillas para varios,
  solo desde los 3 meses de ley o en rezago (antes muestra "subasta en N d").
  Los 3 meses son de calendario desde la llegada (1 de marzo → 1 de junio),
  no 90 días redondeados, y se exigen siempre, aunque ya haya acta de rezago
  (si se corrige la fecha de llegada, el lote vuelve a quedar bloqueado).
  «Subastar de una vez» registra el acta de un envío sin foto, pero no lo pasa
  a subasta hasta que tenga foto.
  Un objeto ya abierto queda listo con el precio sugerido; uno cerrado queda
  en Subastas como "por abrir y fotografiar", con el botón "Abrir y
  fotografiar" (usa el testigo y el acta guardados). Un reclamo parecido pide
  un segundo clic.
- **Inventario antiguo**: al registrar se puede poner la fecha real de llegada
  a la bodega (y corregirla en la ficha, con soporte); los días cuentan desde
  ahí. Los envíos de 3 meses o más sin rezago en la app se pueden subastar de
  una vez registrando el acta del rezago ya cumplido por fuera
  (`rezagoExterno`). Se exigen la fecha del acta, que debe ser posterior a los
  3 meses de cada envío, y su soporte (foto o PDF); el enlace a la publicación
  en la web es opcional. Un acta registrada antes sin soporte bloquea la venta
  hasta que se adjunte (el envío vuelve a aparecer en esta lista).
- La admisión exige peso y medidas y marca si va en vinipel.
- **Todo envío con foto**: el registro no se guarda si el video no deja
  ninguna foto. El Inventario avisa cuántos envíos no tienen foto y los lista
  para agregarla. Sin foto un envío no pasa a subasta, no se aprueba su precio
  base y no se publica en la página.
- El 3D no se carga en celulares básicos ni con ahorro de datos.
- Portada de la galería: `portada.png`.

## Fotos y peso junto a cada envío

- Cada envío muestra su foto junto a la descripción en Buscar, Inventario,
  Rezago y disposición, Averías y Subastas, con una tira de las fotos sacadas
  del video (hasta 4 cuadros por video) y el peso.
- La foto de la báscula se guarda con el paquete (origen `bascula`): la que
  toma el personal con "Foto de la báscula", o el cuadro del video donde la IA
  leyó la pantalla. La ficha muestra el peso guardado y, si el personal lo
  corrigió, el peso que se leyó. La foto de la báscula no se usa en las
  comparaciones visuales.

## Paquetes en vinipel negro (no se pueden destapar)

- Casilla "Envuelto en vinipel negro" al registrar (la IA la marca sola si lo
  ve). Exige peso y medidas (largo x ancho x alto), muestra el protocolo de
  fotos y cambia los pasos de la grabación guiada: vuelta completa, vista de
  arriba con cinta métrica, linterna pegada al plástico para ver lo que se
  transparenta y de cerca lo que hay sobre el plástico.
- Comparación: si ambos paquetes están en vinipel, color, empaque y logos
  iguales no suman; si solo uno lo está, sus diferencias de caja no restan.
  Se agregó el rasgo "envoltura". Peso (±12 %) y medidas (±12 % o 3 cm)
  suman puntos; si no cuadran (más de 35 % de peso o 30 % / 6 cm de medida),
  el puntaje baja a 20 % como máximo. Se usa en reclamos (peso y medidas de la
  admisión de su guía o los que dio el cliente) y en el cruce con admisiones.
- La ficha de un paquete sin guía en vinipel o NN lista, sin IA, las
  admisiones y reclamos abiertos con el mismo peso y medidas.
- Reclamos y formulario del cliente piden el peso de la guía, las medidas y
  si iba envuelto en vinipel.

## Averías y objetos fuera de caja

- Pestaña **Averías**: entran solos los paquetes en los que la IA (al
  registrar o al agregar fotos/videos) o el personal vio daños, más los de
  empaque roto o mojado y producto dañado. Cada caso muestra si ya venía
  averiado al admitirlo. La revisión pasa por: por revisar → confirmada (por
  indemnizar) → indemnizada (valor y número de caso), o descartada. "Copiar
  lista para la transportadora" copia una tabla para Excel o correo.
- **Abrir y fotografiar el objeto** (ficha del paquete): disponible con más
  de 3 meses en custodia o en rezago (acta y testigo obligatorios), o con la
  autorización del cliente. El objeto queda fuera de su caja, con fotos; la IA
  declara su estado (bueno, usado, dañado parcial o total, vencido) y se le
  asigna estante aparte: `OB-` buen estado, `OD-` dañado. Los paquetes que
  siguen cerrados conservan los estantes A–D. Si está dañado, pasa a Averías.
- El registro con apertura ("Abierto en rezago" o con autorización) acepta
  fotos y ofrece dejar el objeto fuera de su caja con la misma regla de
  estantes. El Inventario filtra "Siguen en su caja" / "Fuera de caja".
- Pestaña **Subastas**: los objetos abiertos que quedan en buen estado o
  usados. La IA reconoce el objeto en la foto y estima su precio nuevo y
  usado en Colombia (con lo que sabe la IA, no es una consulta en vivo; hay
  enlaces a MercadoLibre y Google Shopping para confirmarlo). Precio base
  sugerido: 60 % (bueno) o 50 % (usado) del precio de referencia, que es el
  precio verificado por el personal o, si no hay, el punto medio del usado
  estimado. Flujo: por tasar → precio por aprobar → lista → vendida (valor
  final y acta) o retirada. "Registrar venta" solo se activa cuando el lote
  de rezago cumplió todo el procedimiento (ver arriba), y si no hay un
  reclamo abierto que coincida. Confirmar con abogado que la subasta está
  permitida para rezagos postales.
- Cada lote muestra la foto del objeto fuera de su caja al lado de la
  descripción. Solo se usan esas fotos (marcadas `objeto` al abrir, o tomadas
  después de abrirlo): las del paquete cerrado pueden mostrar datos de la guía.
  Al aprobar el precio, el lote recibe su número (`LOTE-` + código).
- "Exportar catálogo para la web (.zip)" (capacidad `downloads`, JSZip 3.10.1
  desde cdnjs): `catalogo.html` lista para subir (foto al lado de la
  descripción y botón "Ofertar en la subasta"), `fotos/`, `catalogo.json` y
  `catalogo.csv` para importar a su sistema. Solo lotes con precio aprobado,
  rezago cumplido y foto del objeto; sin guía, remitente, destinatario ni
  ciudades. El enlace de cada lote se arma con la plantilla que guarda el
  administrador (`config/subasta.url`, https, `{lote}`). El registro, los
  permisos y las ofertas los maneja la página de la transportadora.
- "Foto de venta con fondo" (cada lote): se elige o se sube una foto solo del
  objeto; la app lo recorta en el equipo con U²-Net pequeño (u2netp, Apache
  2.0) en onnxruntime-web 1.17.3 (WebAssembly, un hilo). El modelo y el motor
  se publican junto a la app en `ia/` (el modelo como `u2netp.json` en
  base64, porque los artifacts no sirven `.onnx`); no están en git: se bajan
  con `ia/descargar.sh` y se verifican con `ia/SHA256SUMS`. Si la IA de
  Claude está, marca el rectángulo del objeto y se recorta a él antes. Si el
  modelo no carga, se usa el recorte por color (bordes + relleno). Ajuste
  automático de luz sobre el objeto. Lo pone con sombra sobre un fondo (estudio blanco, carbón, café con leche, luz
  ámbar, vitrina o el color de la empresa) en un cuadrado de 1200 px. Si no
  logra separarlo, usa la foto enmarcada. La foto de venta pasa a ser la
  primera del lote y la del catálogo web.
- Registro: casilla "Llegó sin caja" para objetos que vienen sueltos: acepta
  fotos, los marca como fotos del objeto y los manda a los estantes OB/OD sin
  registrarlos como abiertos.

## Pendiente: integración con los sistemas de la transportadora (pospuesta)

Estado: **pospuesta** (25 nov 2026). Nada se ha conectado todavía.

- Documento técnico para el equipo de TI de la transportadora:
  https://claude.ai/artifact/Gq3VhNCHbJfad5925ptrXN
- Datos a recibir: guías en novedad/custodia, admisiones con fotos, reclamos
  de clientes y capturas de cámaras.
- Frecuencia prevista: cada hora, solo lectura, solo registros nuevos.
- Para retomar: enviar el documento a TI, recibir la forma de entrega (API,
  archivos en su nube o vista de base de datos) y una credencial de pruebas;
  firmar el contrato de transmisión de datos (Ley 1581 de 2012).
- Cámaras en vivo (fase 2), también pospuesta: el documento trae las preguntas
  para TI (marca del grabador, acceso ONVIF/RTSP, computador por bodega en la
  red de las cámaras, autorización y avisos de videovigilancia). La fase 1,
  búsqueda en clips MP4 exportados, ya está en la pestaña Cámaras.

## Estilo robótico

- Ilustración técnica de línea, como un plano de bodega: un brazo robótico
  escanea una caja con un láser ámbar junto al título de la búsqueda, y un
  robot de bodega (AMR) lleva otra caja. Emblema de la marca (cuando la
  empresa no sube logo) y de la pantalla del cliente: una pinza robótica
  sosteniendo una caja.
- En 3D: el brazo robótico y el robot de bodega se dibujan en vivo con WebGL
  (three.js r128 desde cdnjs, cargado después de los datos), con luces,
  sombras suaves y metal, a la resolución real de la pantalla (hasta 3x de
  densidad: nítido en 4K). El brazo sigue la caja con cinemática inversa,
  el láser la recorre y el robot de bodega se mueve. Solo anima a 30 cuadros
  por segundo cuando se ve; queda quieto si el dispositivo pide reducir
  animaciones; sin WebGL se ve el dibujo de línea. No se carga en la pantalla
  del cliente ni en modo agente.
- Mientras la IA busca, un láser recorre una caja en el radar. En los
  mensajes vacíos, un robot de bodega en espera.
- Fondo: plano de bodega con estanterías, ruta punteada con nodos y un robot
  que la recorre.
- Paleta gris grafito (noche) y gris claro (día) con acento ámbar industrial
  para láser y articulaciones; franja tricolor con las proporciones de la
  bandera (2:1:1).
- Funciona en modo noche, día y agente; sin movimiento si el dispositivo
  pide reducir animaciones. El administrador puede apagarlo en Tablero →
  Marca de la empresa → Estilo robótico.

## Pendiente: imagen visual (pospuesta)

Estado: **pospuesta** (26 nov 2026). Quedó publicado el diseño "centro de mando"
(modo noche principal y modo día, paneles de vidrio, medidores de coincidencia,
pulso de la red) con marca blanca por empresa (Tablero → Marca de la empresa).

Para retomar: color por defecto de la marca Custodia (hoy cian eléctrico),
intensidad del brillo, logos y colores reales de las transportadoras clientes,
y una portada para la galería y los enlaces compartidos.
