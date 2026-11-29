# Martillo: sitio de subastas

Página aparte, con marca propia, donde se rematan los objetos que Custodia saca de los envíos en rezago. La transportadora no subasta directamente: entrega los lotes y Martillo publica, recibe inscripciones y ofertas, y adjudica.

Vista previa (privada): https://claude.ai/artifact/KhN88iBRjhoqpuirMGim5z

## Qué hace

- Lista de lotes con la foto al lado de la descripción, el precio base y la cuenta regresiva al cierre.
- Cada lote tiene enlace propio: `https://<sitio>/#lote-<número de lote>`. Es el que se configura en Custodia → Subastas → Catálogo web como `https://<sitio>/#lote-{lote}`.
- Inscripción del postor: nombre, documento, celular, correo y ciudad, con aceptación de condiciones y autorización de datos (Ley 1581 de 2012).
- Permisos para ofertar: el operador aprueba o rechaza cada inscripción (o entrega un código de postor en el modo sitio propio).
- Oferta en sobre cerrado: nadie más ve el valor. El mínimo es el precio base; para subir una oferta hay que superar la anterior en el incremento configurado. Cada oferta recibe un código de recibo (`OF-XXXXXXXX`).
- Panel del operador: importar el .zip que exporta Custodia (lotes y fotos), fijar el cierre, aprobar inscripciones, ver ofertas por lote de mayor a menor, adjudicar, quitar lotes y descargar el CSV de ofertas.
- El ganador ve "Usted ganó este lote" en su sobre; los demás ven "Adjudicado" sin saber a quién ni por cuánto.

## Dos formas de usarlo

### 1. Como artifact de claude.ai (lo que está publicado)

Funciona completo, con base de datos compartida y estas reglas de acceso:

| Colección | Quién lee | Quién escribe |
|---|---|---|
| `lotes`, `resultados`, `subasta`, `aprobados` | todos | solo el operador (editores) |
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
3. En Martillo → Panel del operador se pega en el recuadro «Pegar lotes de Custodia». Los lotes quedan publicados con sus fotos y la página salta al primero. También se puede subir el .zip o el .json que exporta Custodia.
4. Al cierre, el operador adjudica cada lote y descarga el CSV. El resultado de la venta se registra en Custodia (Subastas → Vendido) para la liquidación.

## Condiciones legales

Las condiciones que muestra la página son un punto de partida: origen de los objetos (rezago, Ley 1369 de 2009), venta en el estado en que se encuentran, oferta vinculante, plazo de pago y tratamiento de datos (Ley 1581 de 2012). Antes de operar con público, revíselas con un abogado, junto con el contrato entre la transportadora y el operador de la subasta, la facturación y el IVA.

## Archivos

- `index.html`: la página.
- `config.json`: marca y reglas de la subasta (valores de ejemplo).
- `catalogo.json`: tres lotes de ejemplo sin fotos. La vista previa publicada usa fotos de prueba que no están en el repositorio.
- `fotos/`: ignorada por git; ahí van las fotos reales al montar el sitio.
