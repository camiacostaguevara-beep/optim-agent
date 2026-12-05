# C.A.G: sitio de subastas (antes Martillo)

**Marca:** C.A.G · «Vende lo que ya no usas» (diciembre de 2026). El nombre se cambió por el posible choque con «El Martillo» del Banco Popular. En la página publicada, el nombre y el lema vienen del editor de diseño (`config/diseno`); en el sitio propio y en la app, de `config.json`. Los nombres internos (carpeta `apps/subastas`, claves `martillo_*` del navegador) no cambian.

**Fondo C.A.G en las fotos de los vendedores:** cuando un vendedor sube fotos o un video, cada foto pasa por la IA de recorte en su propio equipo (U²-Net pequeño con onnxruntime-web, la misma de Custodia). El producto queda recortado, con sombra, sobre un fondo crema con «CAG» repetido suave, el logo grande detrás y el sello CAG en la esquina; la foto queda cuadrada, de 1200 px.
- Si el recorte sale irregular, si el producto toca un borde de la foto (el recorte saldría cortado en recto) o si la IA no carga, la foto completa va enmarcada sobre el mismo fondo y ocupa el 84 % del cuadro, para que el producto se vea; el sello de la esquina queda libre.
- El vendedor puede tocar cada miniatura para cambiar entre el producto recortado y la foto completa.
- La IA que llena el anuncio sigue viendo las fotos originales; las que se suben y se publican son las del fondo C.A.G. La prueba de propiedad no se toca.
- Los archivos de la IA (`ia/ort.min.js`, `ia/ort-wasm*.wasm`, `ia/u2netp.json`, unos 27 MB) no se guardan en git: se bajan con `ia/descargar.sh` y se publican con la página.

**Separada de Custodia (diciembre de 2026):** por ahora C.A.G trabaja solo con vendedores particulares. Si Custodia se le vende a una transportadora, ofrecerle además esta página de subastas podría verse como conflicto de interés, así que las dos apps quedan separadas.
- Con `rezago: false` (en `config.json` y por defecto), la página oculta todo lo de mensajería y Custodia: el filtro de origen, la condición de rezago (Ley 1369 de 2009), la sección «¿Es suyo?» y su enlace, y en el panel el agente de custodia, «Publicar lotes» (pegar o importar lo que exporta Custodia) y «Reclamos de dueños». El texto de portada, el de pago y el pie hablan solo de vendedores particulares y envío asegurado.
- El código sigue ahí: `"rezago": true` en `config.json` vuelve a mostrar todo, sin cambiar nada más. El texto de portada de la página publicada viene de `config/diseno.lead`.
- En Custodia se quitó el enlace guardado a C.A.G (`config/subasta.url`, que era `https://claude.ai/artifact/KhN88iBRjhoqpuirMGim5z#lote-{lote}`) y las menciones a Martillo; su exportación de lotes queda genérica para cualquier sitio de subastas.

**Datos del dueño de cada lote (diciembre de 2026):** ningún producto sale sin los datos completos de su dueño, y esos datos solo los ven el operador y las personas que él autoriza.
- «Aprobar y publicar» no publica si al dueño le falta el nombre completo, el número de documento, el celular, la dirección de domicilio o la dirección de recogida. La tarjeta de revisión lo avisa («Dueño: faltan datos») y dice qué falta.
- Al publicar, la ficha del dueño (nombre, documento, celular, correo, domicilio y dirección de recogida) se guarda en `adjudicaciones/_duenos`, que solo lee el operador. Los lotes publicados antes toman los datos de la inscripción del vendedor la primera vez que el operador abre el panel.
- El operador ve «Dueño: <nombre>» en cada tarjeta y el bloque «Dueño» con todos los datos en el detalle del lote. En un lote combinado ve el dueño de cada artículo. El lote público nunca los lleva.
- **Autorizados:** con el servidor propio (`puente/`), la tabla de inscripciones tiene «Autorizar datos de dueños». La persona autorizada ve el bloque «Dueño» en el detalle de cada lote y no ve nada más del panel. «Quitar acceso a datos de dueños» se lo quita. En claude.ai las reglas no permiten ese permiso intermedio: solo ven los datos el operador y quien tenga permiso de edición de la página.

**Drones y productos sin factura:** en «¿Cómo lo obtuvo?» hay la opción «Lo compré en un saldo, liquidación o remate». En drones (título con dron, DJI o Mavic) el número de serie es obligatorio, como en celulares y computadores. Las condiciones dicen que un dron se entrega desvinculado de cualquier cuenta del fabricante (si no se puede, la venta se cancela sin costo para el comprador) y que, si debe registrarse ante la Aerocivil (RAC 100), lo registra el comprador a su nombre.

**Servidor propio (puente a Firebase):** `puente/` hace que esta misma página corra fuera de claude.ai, en un dominio propio y en la app, con Firebase: base de datos, cuentas, fotos y la IA en una función del servidor, con las mismas 20 reglas de acceso. Ver [puente/README.md](puente/README.md).

**App para tiendas:** `app/` empaqueta esta página para Android y iPhone con Capacitor; GitHub Actions construye el APK de prueba. Ver [app/README.md](app/README.md).


Página aparte, con marca propia, donde se rematan los objetos que Custodia saca de los envíos en rezago. La transportadora no subasta directamente: entrega los lotes y Martillo publica, recibe inscripciones y ofertas, y adjudica.

Vista previa (privada): https://claude.ai/artifact/KhN88iBRjhoqpuirMGim5z

## Diseño (diciembre de 2026)

- Los lotes van justo después de la portada, como cuadrícula de tarjetas (2 columnas en el celular). «Cómo comprar» y «Vender» quedan después de los lotes, junto a una franja de confianza (identidad verificada, pago protegido, envío asegurado, producto revisado).
- La tarjeta muestra la foto cuadrada con la cuenta regresiva encima (ámbar en las últimas 24 horas, lacre en la última hora), el título, el precio base, el envío en una línea y los botones. «Ver detalles», el título o la foto abren la vista completa con la galería, la descripción, la ficha y el sobre de oferta. El enlace `#lote-<id>` sigue llevando a la tarjeta.
- Paleta cálida en claro y oscuro, tipografía Fraunces (títulos y precios), Inter (texto) y JetBrains Mono (códigos), radios de 8 a 16 px y botones de 44 px. Se conservan los nombres de las variables `--seal`, `--seal-ink` y `--seal-soft`, que cambia el editor de diseño.
- Basado en la investigación del asesor de subastas (Catawiki, Vinted, Back Market, Mercado Libre). Sin «oferta actual» ni número de ofertas en la tarjeta, por el sobre cerrado.

## Qué hace

- Lista de lotes con la foto al lado de la descripción, el precio base y la cuenta regresiva al cierre. Un lote sin foto no se muestra al público ni se publica al importarlo.
- Cada lote tiene enlace propio: `https://<sitio>/#lote-<número de lote>`. Es el que se configura en Custodia → Subastas → Catálogo web como `https://<sitio>/#lote-{lote}`.
- **Vendedores particulares** (sección «Vender», `#vender`): cualquier persona inscrita sube un producto nuevo o usado con un video de 15 a 60 segundos o de 1 a 5 fotos. La IA de la página llena el anuncio (título, descripción, categoría, estado, defectos, marca, color y un precio base sugerido), el vendedor lo corrige y ve cuánto recibe con la comisión (`comisionPct`, 10 % por defecto, editable en «Diseño de la página»). El operador lo revisa antes de publicarlo; el vendedor sigue su estado en «Mis productos».
  - **Video del modelo (opcional):** el vendedor puede pegar un enlace de YouTube (`youtube.com/watch`, `youtu.be`, `shorts`, `embed` o `live`) con la presentación del modelo. Se guarda solo el enlace normalizado en `videoRef`; el video nunca se descarga ni se copia. En el detalle del lote, «Video del modelo» lo abre en el reproductor sin cookies de YouTube (`youtube-nocookie.com`) con un aviso de que no es el artículo que se subasta, más «Ver en YouTube» y, si el operador puso `fuenteRef` (https), «Página oficial del fabricante». Otros enlaces se rechazan.
- **Propiedad sin factura.** Casi nada de segunda mano tiene factura, así que no se exige. El vendedor elige una prueba, que solo ve el operador y nunca se copia al lote:
  - con factura: la foto de la factura o del soporte de compra;
  - sin factura: una foto del producto junto a un papel con el código que le da la página (`MRT-` y 4 cifras) y la fecha escritos a mano, más cómo lo obtuvo (compra sin factura, regalo, herencia, compra a otra persona, otro), el año aproximado y una frase opcional.
  - En celulares, tabletas y computadores el IMEI o número de serie es obligatorio (no en otros productos de «Celulares y tecnología», como una consola); el panel recuerda revisar el IMEI en la consulta oficial.
  - La declaración es bajo la gravedad de juramento.
  - En la pre-revisión, la IA recibe la prueba como última imagen y dice si ve el mismo producto con el código (`prueba_propiedad`: si, dudosa, no o sin_prueba). Sin prueba, o si no coincide, nunca sugiere aprobar.
- **Dirección de recogida obligatoria.** El vendedor debe dar la dirección exacta (tipo de vía y números, barrio, ciudad, departamento), quién entrega, celular, horario, peso y tamaño, y autorizar que se envíen a la transportadora. Solo la ven el operador y la transportadora.
- **Orden de recogida automática.** Al adjudicar un producto de un vendedor particular, la página arma la orden con esos datos y el cobro de envío. Se guarda en `adjudicaciones/<lote>`, que solo lee el operador.
  - Si la transportadora predeterminada tiene un enlace de API (https), se le envía sola por POST (`{"tipo":"orden_recogida", ...}`).
  - Si no tiene API, o la API falla, queda lista para enviarla por WhatsApp o correo con un toque.
  - Las transportadoras se configuran en el panel (`adjudicaciones/_transportadoras`).
  - El vendedor ve el estado: por enviar, enviada, recogida o entregada.
- **Envío.** Si la venta es menor a `envioGratisDesde` ($300.000), lo paga el comprador aparte de su oferta: tarifa fija por tamaño y zona (misma ciudad u otra ciudad, `envioTarifas`) más un seguro del `seguroPct` % con mínimo de `seguroMin`. Desde $300.000 el envío es gratis para el comprador y lo asume el vendedor: se descuenta de lo que recibe, y él lo ve al poner su precio y en «Mis productos». Se muestra en el lote y en el total antes de sellar la oferta, y va en el mensaje al ganador y en la orden de recogida. No hay contra entrega.
- **Cobros en línea (diciembre de 2026): Wompi, Mercado Pago y ePayco.** El ganador paga con un botón en su lote (PSE, Nequi, tarjetas, Bancolombia y lo que ofrezca cada pasarela). No hay contra entrega.
  - En el panel, bloque «Cobros en línea»: se activan las pasarelas, se escribe la llave pública de Wompi (`pub_prod_…`) y, si se quiere, la dirección https a la que vuelve el comprador. Se guarda en `config/diseno.pagos` (o `pagos` en `config.json`), que es pública: la página rechaza ahí cualquier llave privada o secreto de integridad.
  - En cada lote adjudicado (y en cada grupo cerrado), «Cobro» propone el total (oferta más envío y seguro si los paga el comprador; editable), una referencia única `CAG-<lote>-…` y el vencimiento (`plazoPagoHoras`).
    - **Wompi:** el operador escribe el secreto de integridad (`prod_integrity_…`) y la página firma el enlace de Web Checkout (SHA-256 de referencia + centavos + `COP` + vencimiento + secreto) con los datos del comprador. El secreto queda solo en la memoria de esa pestaña: nunca se guarda en la base ni en la página.
    - **Mercado Pago y ePayco:** crear un cobro exige su llave privada, que no puede ir en el navegador. El operador pega el link de pago que crea en el panel de cada pasarela, o la página lo pide al servidor (`apiUrl`, ver abajo).
    - Un enlace solo se acepta y se muestra si es https y del dominio de su pasarela (`checkout.wompi.co`; `mercadopago.com.co`, `mpago.la`, `mpago.li`; `epayco.co`, `payco.link`…), para que nadie meta un enlace falso.
  - El cobro se guarda en `adjudicaciones/<lote>.pago` (solo el operador) y una copia (referencia, total, vencimiento, enlaces, estado) en `ganados/<comprador>` (solo él la lee), así que el sobre cerrado se mantiene. El ganador ve «Total a pagar» y los botones en su lote; en un grupo, en «Mis grupos». «Mensaje con los enlaces» lo manda también por WhatsApp.
  - Confirmación: sin servidor, el operador revisa la transacción aprobada en el panel de la pasarela (referencia y total) y toca «Marcar pagado»; el ganador ve «Pago recibido». Con servidor, «Consultar estado» lo pregunta a `apiUrl`. Lo correcto a largo plazo es que el servidor reciba el webhook (evento) de cada pasarela, verifique su firma y marque el pago.
- **Límites para recoger** (`limites`): hasta 30 kg, 120 cm por lado y 200 cm sumando largo, ancho y alto. El vendedor escribe el peso y las tres medidas; la página calcula el peso cobrable (el mayor entre el real y largo × ancho × alto / 5.000) y el tamaño (sobre, pequeño, mediano o grande). Si se pasa del límite, no deja enviar.
- **Alto valor** (`altoValorDesde`, $1.000.000): los lotes desde ese precio base llevan el distintivo «Alto valor», tienen filtro propio y botón en la portada. Solo ofertan postores que el operador habilitó con «Habilitar alto valor» (`aprobados/<id>.altoValor`), después de una verificación por videollamada y, si la oferta es alta, un soporte de fondos. La pre-revisión nunca sugiere aprobar un producto de alto valor sin inspección.
- **Inscripción según el rol.**
  - Para comprar: nombres y apellidos completos, cédula (CC de 6 a 10 números; también CE, PPT o pasaporte), celular colombiano y dirección de entrega obligatoria (dirección exacta, barrio, ciudad, departamento). Además, autorización para consultar antecedentes y para enviar sus datos de entrega a la transportadora, e intereses opcionales con aviso por WhatsApp.
  - Para vender: los mismos datos de identidad, la consulta de antecedentes y la dirección de residencia obligatoria (`domicilio`: dirección, barrio, ciudad, departamento). Solo la ve el operador; el formulario de venta la propone como dirección de recogida, que se puede cambiar en cada producto.
  - Un vendedor inscrito antes sin dirección la completa antes de vender; si ya dio una dirección de entrega como comprador, esa sirve.
  - Quien se inscribió para vender y quiere ofertar, primero completa su dirección de entrega.
- **Antecedentes.** En el panel, «Antecedentes» abre las consultas oficiales (Policía, Procuraduría, Contraloría), copia el número y guarda el resultado en `adjudicaciones/_antecedentes`, que solo lee el operador. Sin ese resultado no aparece el botón «Aprobar»; con anotaciones pide confirmación.
- **Entrega.** La orden de recogida lleva nombre, celular y dirección de entrega del ganador, y el mensaje al ganador confirma esa dirección.
- **Llegar al comprador** (panel, en cada lote).
  - La página reconoce el segmento primero por el título, luego por la categoría y al final por la descripción: una boquilla de trombón es «Música», una consola retro es «Videojuegos» aunque su descripción diga «batería».
  - **Drones y fotografía:** drones (DJI, Mavic, FPV), GoPro, estabilizadores, cámaras réflex o sin espejo, lentes y trípodes. Compradores: videógrafos de bodas y eventos, fotógrafos de inmobiliarias y hoteles, productoras, creadores de contenido y empresas que inspeccionan cultivos u obras. Aliados: escuelas de pilotos de drones, tiendas de fotografía y productoras.
  - Los mensajes para grupos, Marketplace y redes terminan con lo que da confianza, igual que la página: compradores y vendedores verificados con cédula, el vendedor cobra cuando el comprador ya recibió, envío asegurado y sin contra entrega, y en alto valor, que el producto se revisó antes de publicarse.
  - Según si el producto es nuevo o usado, ordena dónde están sus compradores: aliados (Google Maps), grupos de Facebook, Marketplace, Instagram, TikTok y referencias de precio (MercadoLibre, Reverb).
  - Arma el mensaje de cada canal con el enlace al lote y el nombre del canal (`#lote-<id>~<canal>`), y avisa a los compradores inscritos que pidieron ese tema.
  - La página recuerda el canal por el que llegó cada visitante (`origen` en la inscripción, `src` en la oferta), y el bloque «Llegar al comprador» del panel muestra lotes publicados, inscripciones y ofertas por canal.
  - Lo publicado se guarda en `agente_publicaciones/difusion`.
  - El vendedor no ve nada de esto, solo que su producto se vendió.
- **Grupos de compra (cualquier comprador puede volverse revendedor).**
  - En cada tarjeta de un vendedor particular (no alto valor, no combinado), «Agregar a mi grupo» junta artículos de una misma ciudad; la barra de abajo muestra cuántos lleva y cuánto suman. Mínimo `grupo.minArticulos` (3) y máximo `grupo.maxArticulos` (10).
  - El comprador propone los precios base o hasta `grupo.maxRebaja` (20 %) menos, elige envío en un solo paquete o retiro en la bodega, y si compra los que acepten cuando alguno no acepta. Por comprar en grupo, la página le descuenta `grupo.descuentoPagina` (5 %) de su comisión. Ve el total con logística antes de enviar.
  - La propuesta se guarda en `ofertas/<comprador>.grupos`, que solo leen él y el operador.
  - **Filtro de seriedad antes de enviar** (se ve como lista de chequeo en el formulario): inscripción aprobada, dirección de entrega, de 3 a 10 artículos, cada precio a máximo 20 % por debajo de la base, grupo de al menos `grupo.minTotal` ($50.000), artículos disponibles y no propios, ningún artículo en otra propuesta abierta, menos de `grupo.maxActivas` (3) propuestas abiertas y no más de `grupo.maxRetiradasSemana` (2) retiradas en la semana. Si algo falla, no se envía y dice por qué.
  - **Segundo filtro en el panel:** no entrega propuestas de compradores sin aprobar ni con precios fuera del rango.
  - **Entrega inmediata:** el panel entrega la propuesta 1,5 segundos después de que el comprador la envía, y el vendedor ve un aviso en su página. Requiere que el panel del operador esté abierto en algún equipo. Dentro de claude.ai no hay otra forma: las reglas de la base no permiten que un participante escriba donde no puede leer, así que un buzón privado entre participantes no es posible. Con Martillo como sitio propio, un servidor puede entregarla y avisar por WhatsApp sin el panel.
  - El panel del operador lleva a cada vendedor su parte en `decisiones/<vendedor>.propuestas` (solo su producto, su precio y lo que recibe; no quién compra) y escribe el avance para el comprador en `ganados/<comprador>.grupos`. El operador también puede avisar a cada vendedor por WhatsApp con un toque.
  - El vendedor responde en «Mis productos» dentro de `grupo.horasRespuesta` (48 horas). Para aceptar firma electrónicamente: lee el texto exacto (precio, rebaja, lo que recibe), escribe los últimos 4 dígitos de su documento y confirma. Se guarda en su `publicaciones/<uid>` el texto, la fecha, el método y una huella SHA-256 del texto, la fecha y su usuario.
  - El texto firmado dice también si la venta se hace aunque otros vendedores no acepten y que las demás condiciones no cambian. Cuando el panel ve una respuesta, guarda una copia con la hora en que la registró en `adjudicaciones/_firmas` (solo el operador): si después cambia el documento del vendedor, se nota. «Enviarle copia» le manda al vendedor por WhatsApp el texto, la fecha y la huella, para que avise si no fue él.
  - Los últimos 4 dígitos son un segundo dato débil, suficiente como mínimo para montos bajos según el asesor. Un código de un solo uso por SMS o WhatsApp necesita un servidor (modo sitio propio con `apiUrl`).
  - El panel «Grupos de compradores» muestra cada respuesta (con fecha y huella), los artículos con ofertas en la subasta o ya vendidos, y las cuentas. «Cerrar venta» se habilita con al menos 3 aceptados y, si es parcial, cuando todos respondieron o venció el plazo. Al cerrar, cada artículo aceptado queda vendido al comprador por el precio aceptado, cada vendedor ve «Vendido» por ese precio y recibe ese precio menos la comisión, y la logística es la de los combinados (ruta a la bodega y un solo paquete, o retiro).
  - Las condiciones para vendedores explican las propuestas en grupo y que esa aceptación es su firma electrónica.
- **Lotes combinados para revendedores** (panel, «Lotes combinados para revendedores»).
  - Candidatos: productos de vendedores particulares sin ofertas, sin adjudicar y de hasta `combinado.maxBase` ($300.000); primero los que cerraron sin ofertas. Se agrupan por ciudad, porque el envío sale más barato si todo es de la misma.
  - «Armar automático» toma hasta `combinado.articulos` (10) productos, uno por vendedor, primero los que ya están en bodega. No hay valor mínimo del lote (`combinado.minimoTotal` es 0; si se le pone un valor, el panel lo exige).
  - Cada cliente recibe su precio base menos la comisión, igual que si se hubiera vendido solo, y la página se queda la comisión completa (10 % de la suma). El precio base del lote es la suma de los precios de los clientes: el revendedor gana porque cada precio base ya está cerca del 65 % del mercado. Lo que el ganador ofrezca por encima de la base también queda para la página.
  - `combinado.descuentoPct` es 0. Si algún día se da un descuento a revendedores, sale de la comisión y el panel no deja que la pase.
  - **Logística (modelo colecta + bodega + un solo paquete).** Cada ciudad tiene una bodega o punto de entrega, que el operador registra en el panel y se guarda en `adjudicaciones/_logistica` (solo la ve el operador).
    - El operador puede marcar «Recibido en bodega» los productos que el vendedor ya dejó allí, e «Invitar a traerlo» le prepara al vendedor un mensaje por WhatsApp que no menciona el combinado.
    - Lo que no está en bodega lo recoge una sola ruta: `combinado.logistica.rutaBase` ($10.000) por la primera parada más `rutaParada` ($5.000) por cada parada extra.
    - De la bodega sale un solo paquete, con cajas calculadas por volumen (con un 30 % de empaque) y peso dentro de los límites, o el revendedor lo retira allí sin costo de despacho.
    - Con 10 artículos de Bogotá, 3 ya en bodega: $73.000 con envío en la misma ciudad, $87.000 a otra y $59.000 con retiro, contra $119.000 y $211.000 con 10 envíos sueltos.
  - El panel muestra lo que reciben los clientes, el precio del lote, lo que gana la página, la ruta, las cajas, lo que paga el revendedor (retiro, misma ciudad u otra), lo que costarían los envíos sueltos y el margen posible del revendedor si el precio base es el 65 % del mercado (`combinado.factorMercado`).
  - Al crearlo se arma una foto con los artículos numerados y su precio, y se publica un lote `CB-…` con `tipo: "combinado"`, sus `componentes` y un cierre a `combinado.dias` (7) días. Los productos quedan con `enCombinado` y salen de la página; «Separar» los devuelve si el combinado no tiene ofertas.
  - El revendedor elige al ofertar entre envío a su dirección o retiro en la bodega, y ve el total antes de sellar. Paga la ruta, el despacho y un seguro sobre su oferta. No aplica el envío gratis desde $300.000 ni la categoría de alto valor.
  - Al adjudicarlo, cada producto queda adjudicado al ganador por su precio base y cada vendedor ve «Vendido» con lo que recibe (no ve el combinado). Las órdenes de recogida de cada producto van a la bodega, y «Ruta y despacho» arma dos mensajes para la transportadora: la ruta con todas las paradas y el despacho de un solo envío al ganador, que sale cuando están todos los artículos. Si el ganador eligió retiro, su mensaje trae la dirección y el horario de la bodega.
  - Las condiciones para vendedores dicen que un producto sin ofertas se puede vender en grupo, pagándole su precio base menos la comisión.
- **¿Es suyo?**: el dueño de un objeto describe lo que perdió; el agente lo compara con los lotes y el operador le pide una prueba antes de entregar.
- **Agente de custodia** (panel): revisa plazo legal, foto, precio y estado de cada lote, separa lo roto para reciclaje y redacta los mensajes de WhatsApp.
- Inscripción del postor: nombre, documento, celular, correo y ciudad, con aceptación de condiciones y autorización de datos (Ley 1581 de 2012).
- Permisos para ofertar: el operador aprueba o rechaza cada inscripción (o entrega un código de postor en el modo sitio propio).
- Oferta en sobre cerrado: nadie más ve el valor. El mínimo es el precio base; para subir una oferta hay que superar la anterior en el incremento configurado. Cada oferta recibe un código de recibo (`OF-XXXXXXXX`).
- Panel del operador, bloque **Publicaciones de vendedores**: fotos o video, datos del vendedor, la prueba de propiedad y la pre-revisión del agente (puntaje, artículos prohibidos, coincidencia con las fotos, calidad y prueba). «Aprobar y publicar» copia las fotos del anuncio (no la prueba) al lote, con origen «Vendedor particular»; «Rechazar» deja un motivo que el vendedor ve.
- Panel del operador, bloque **Diseño de la página**: nombre, lema, color, logo, textos de portada, comisión, enlace público y WhatsApp.
- Panel del operador: pegar los lotes que copia Custodia o importar su .zip (lotes y fotos), fijar el cierre, aprobar inscripciones, ver ofertas por lote de mayor a menor, adjudicar, quitar lotes y descargar el CSV de ofertas. El enlace `#panel` abre directo en el panel.
- Solo se adjudica después del cierre, y solo ofertas de postores aprobados, por al menos el precio base y con hora anterior al cierre. Un postor no puede ofertar hasta que cargan sus ofertas anteriores, para no borrarlas. La hora la pone el equipo del postor: no es una prueba, por eso el panel marca las dudosas en vez de confiar en ella.
- El ganador ve "Usted ganó este lote" en su sobre; los demás ven "Adjudicado" sin saber a quién ni por cuánto (el ganador y el monto no están en ningún documento que ellos puedan leer).

## Dos formas de usarlo

### 1. Como artifact de claude.ai (lo que está publicado)

Funciona completo, con base de datos compartida y estas reglas de acceso:

| Colección | Quién lee | Quién escribe |
|---|---|---|
| `lotes`, `resultados` (solo "adjudicado"), `subasta`, `aprobados` | todos | solo el operador (editores) |
| `adjudicaciones/<lote>` (ganador y monto) | solo el operador | solo el operador |
| `ganados/<id>` | el operador y el propio ganador | solo el operador |
| `publicaciones/<id>`, `decisiones/<id>`, `reclamos/<id>`, `agente_publicaciones`, `agente_reclamos`, `config/diseno` | colecciones de vendedores, reclamos, agente y diseño, con 20 reglas en total declaradas al publicar (se conservan en cada nueva publicación) | |

Las fotos y videos de los vendedores los suben ellos mismos; la página solo los usa como imagen o video.
| `postores/<id>` | el operador y el propio postor | el propio postor |
| `ofertas/<id>` | el operador y el propio postor | el propio postor |

Para ofertar, el postor necesita acceso de participante (Contributor) al artifact. Los visitantes por enlace público fuera de la organización solo pueden mirar. Por eso, para una subasta abierta al público, use la forma 2.

### 2. Como sitio propio (dominio de Martillo)

Suba `index.html`, `config.json`, `catalogo.json` y la carpeta `fotos/` a cualquier hosting estático con https (Netlify, Cloudflare Pages, S3, un servidor propio). El catálogo es el mismo `catalogo.json` y la misma carpeta `fotos/` que trae el .zip de Custodia: descomprima el .zip en la carpeta del sitio.

`config.json`:

| Campo | Uso |
|---|---|
| `nombre`, `lema`, `operador`, `nit`, `correo` | Marca y datos legales que se muestran en la página |
| `whatsapp` | Número con indicativo (ej. `57300…`). Si no hay servidor de ofertas, el recibo abre WhatsApp con el mensaje de la oferta |
| `cierre` | Fecha y hora de cierre en ISO 8601 con zona (`2026-12-12T17:00:00-05:00`). Cada lote puede traer su propio `cierre` |
| `apiUrl` | Dirección https que recibe inscripciones y ofertas por POST. Vacío: el postor copia el mensaje y lo envía al operador |
| `incrementoPct` | Cuánto debe superar una oferta a la anterior del mismo postor |
| `plazoPagoHoras` | Plazo para pagar después de ganar |
| `pagos` | `pasarelas` activas (`wompi`, `mercadopago`, `epayco`), `wompiLlavePublica` (`pub_…`) y `redireccion` (https). Solo datos públicos |
| `codigosSha256` | Lista de SHA-256 de los códigos de postor aprobados. Si tiene elementos, nadie oferta sin un código válido |

Lo que llega a `apiUrl` (JSON):

```json
{ "tipo": "inscripcion", "postor": { "nombre": "…", "tipo": "CC", "documento": "…", "celular": "…", "correo": "…", "ciudad": "…", "fecha": "ISO" } }
{ "tipo": "oferta", "postor": { … }, "lote": "LOTE-CST-1042", "monto": 200000, "t": "ISO", "codigo": "OF-1A2B3C4D" }
```

Cobros (si se usan «Crear enlaces con el servidor» o «Consultar estado»):

```json
{ "tipo": "pago.crear", "referencia": "CAG-L1-…", "lote": "L1", "total": 212000, "moneda": "COP", "vence": "ISO", "pasarelas": ["wompi", "mercadopago", "epayco"], "comprador": { "nombre": "…", "correo": "…", "celular": "…", "tipo": "CC", "documento": "…" } }
→ { "enlaces": { "wompi": "https://checkout.wompi.co/…", "mercadopago": "https://www.mercadopago.com.co/…", "epayco": "https://…epayco.co/…" } }
{ "tipo": "pago.estado", "referencia": "CAG-L1-…" }
→ { "estado": "pagado" | "pendiente" | "rechazado", "pasarela": "wompi", "total": 212000, "transaccion": "…" }
```

El servidor guarda las llaves privadas (Wompi `prv_…` y secreto de eventos, Mercado Pago `access_token`, ePayco `p_key`/llave privada), crea los cobros con la API de cada pasarela y verifica la firma de sus webhooks antes de responder «pagado».

El servidor debe validar el monto, la hora de cierre y que el postor esté aprobado. La validación del navegador (incluido el código de postor) es una ayuda para el usuario, no un control de seguridad.

Generar el hash de un código de postor:

```sh
printf '%s' 'CODIGO-DEL-POSTOR' | sha256sum
```

## Del depósito de Custodia al remate

1. Custodia abre los paquetes que cumplieron el rezago, toma la foto del objeto fuera de la caja y le pone precio base.
2. En Custodia → Subastas se toca «Publicar en la página» (un lote) o «Publicar listos en la página» (todos). Custodia copia los lotes con sus fotos y muestra el botón «Abrir la página de subastas».
3. En Martillo → Panel del operador se pega en el recuadro «Pegar lotes de Custodia». Los lotes quedan publicados con sus fotos y la página salta al primero. También se puede subir el .zip o el .json que exporta Custodia. Si se pega otro grupo mientras se publica el anterior, queda en cola.
4. De vuelta en Custodia se toca «Ya quedó en la página». Hasta entonces el lote figura como "copiado, falta pegarlo".
5. Al cierre, el operador adjudica cada lote y descarga el CSV. El resultado de la venta se registra en Custodia (Subastas → Vendido) para la liquidación.

## Condiciones legales

Las condiciones que muestra la página son un punto de partida: origen de los objetos (rezago, Ley 1369 de 2009), venta en el estado en que se encuentran, oferta vinculante, plazo de pago y tratamiento de datos (Ley 1581 de 2012). Antes de operar con público, revíselas con un abogado, junto con el contrato entre la transportadora y el operador de la subasta, la facturación y el IVA.

## Archivos

- `index.html`: la página.
- `config.json`: marca y reglas de la subasta (valores de ejemplo).
- `catalogo.json`: tres lotes de ejemplo sin fotos, así que no se muestran (todo lote necesita foto). La vista previa publicada usa fotos de prueba que no están en el repositorio.
- `fotos/`: ignorada por git; ahí van las fotos reales al montar el sitio.
