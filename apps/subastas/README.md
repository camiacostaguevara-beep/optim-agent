# Martillo: sitio de subastas

Página aparte, con marca propia, donde se rematan los objetos que Custodia saca de los envíos en rezago. La transportadora no subasta directamente: entrega los lotes y Martillo publica, recibe inscripciones y ofertas, y adjudica.

Vista previa (privada): https://claude.ai/artifact/KhN88iBRjhoqpuirMGim5z

## Qué hace

- Lista de lotes con la foto al lado de la descripción, el precio base y la cuenta regresiva al cierre. Un lote sin foto no se muestra al público ni se publica al importarlo.
- Cada lote tiene enlace propio: `https://<sitio>/#lote-<número de lote>`. Es el que se configura en Custodia → Subastas → Catálogo web como `https://<sitio>/#lote-{lote}`.
- **Vender con Martillo** (sección de la portada, `#vender`, con enlace en el menú y en la portada), para dueños de artículos nuevos o usados.
  - Muestra cómo funciona, las tarifas (`comisionTramos`, `comisionMinima`, `ivaPct` en `config.json`), lo que no se recibe, lo que declara el vendedor y el aviso de garantía, retracto y datos.
  - Simulador: con el estado y el precio de otros iguales (o el precio nuevo, si está sellado) calcula el rango esperado (±15 % sobre la referencia ajustada por estado), el precio base sugerido (65 % del centro) y cuánto recibe el dueño en la base y en el centro.
  - Comisión por tramos marginales: 12 % hasta $1.000.000, 10 % hasta $5.000.000 y 7 % por encima, mínimo $10.000 y más IVA. Si no se vende, no se cobra nada.
  - Estado "En preparación": se reciben **solicitudes**, no artículos, hasta que exista el contrato de consignación y lo revise el abogado.
  - La solicitud exige de 1 a 6 fotos (se reducen a 1.600 px antes de subirlas), descripción y defectos, precio de referencia y base deseada, datos de contacto y cuatro declaraciones (propiedad y origen lícito, nada prohibido, tarifas, datos).
  - El cliente ve sus solicitudes y su estado. En el sitio propio, la solicitud se envía a `apiUrl` (`{"tipo":"solicitud_venta",...}`) o se copia para WhatsApp, y las fotos se mandan aparte.
- Inscripción del postor: nombre, documento, celular, correo y ciudad, con aceptación de condiciones y autorización de datos (Ley 1581 de 2012).
- Permisos para ofertar: el operador aprueba o rechaza cada inscripción (o entrega un código de postor en el modo sitio propio).
- Oferta en sobre cerrado: nadie más ve el valor. El mínimo es el precio base; para subir una oferta hay que superar la anterior en el incremento configurado. Cada oferta recibe un código de recibo (`OF-XXXXXXXX`).
- Panel del operador, bloque **Solicitudes de venta**: fotos, datos, precio y cuánto recibiría el cliente. Se acepta (para coordinar la recepción en Custodia: registro con video y apertura con autorización del remitente) o se rechaza con un motivo que el cliente ve. Todavía no se publican como lotes.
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
| `solicitudes/<id>` (artículos que ofrece un cliente) | el operador y el propio cliente | el propio cliente; el operador marca aceptada o rechazada |

Las fotos de las solicitudes las sube el cliente, así que la página declara `assets: {upload: "interact"}`. Esas fotos solo se usan como imagen. Solo las ven las personas de la organización con sesión iniciada.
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
| `codigosSha256` | Lista de SHA-256 de los códigos de postor aprobados. Si tiene elementos, nadie oferta sin un código válido |

Lo que llega a `apiUrl` (JSON):

```json
{ "tipo": "inscripcion", "postor": { "nombre": "…", "tipo": "CC", "documento": "…", "celular": "…", "correo": "…", "ciudad": "…", "fecha": "ISO" } }
{ "tipo": "oferta", "postor": { … }, "lote": "LOTE-CST-1042", "monto": 200000, "t": "ISO", "codigo": "OF-1A2B3C4D" }
```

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
