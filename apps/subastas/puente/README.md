# Puente de C.A.G a Firebase

La página de C.A.G (`apps/subastas/index.html`) se hizo para correr dentro de claude.ai, que le da la base de datos, las cuentas, las fotos y la IA. Este puente le da lo mismo con **Firebase** (Google), para que la misma página, sin reescribirla, corra en un dominio propio y dentro de la app de Android y iPhone.

| En claude.ai | Con el puente |
| --- | --- |
| `db` (documentos y colecciones) | Cloud Firestore. `update` cambia solo los campos que manda, igual que en claude.ai (por ejemplo, cambia el estado de una recogida sin borrar la dirección). |
| `user` (quién es y si es el operador) | Firebase Authentication. Cada visitante entra con una sesión anónima, sin llenar nada. Con «Guardar mi cuenta con Google» conserva su inscripción y sus ofertas en otro equipo. El operador entra con su cuenta de Google. |
| `assets` (fotos y videos, `/_blob/<id>`) | Cloud Storage, en `blobs/<id>`. La página sigue guardando `/_blob/<id>` y el puente lo traduce a la dirección del archivo. |
| `sample` (la IA) | La función `ia`, que llama a Claude desde el servidor. La clave de Claude nunca llega a la página ni al teléfono. |
| `downloads` | Descarga normal del navegador. |
| Reglas de acceso (20) | `firestore.rules` y `storage.rules`, con las mismas reglas. Además, los autorizados por el operador leen `adjudicaciones/_duenos` (datos del dueño de cada lote) y nada más del operador. |

## Qué hay en esta carpeta

| Archivo | Para qué |
| --- | --- |
| `fuente.js` | El puente. `preparar.mjs` lo empaqueta con Firebase en `dist/puente.js`. |
| `preparar.mjs` | Arma `www/` (la página completa con el puente) para Firebase Hosting. |
| `firestore.rules`, `storage.rules` | Quién puede leer y escribir qué, igual que en claude.ai. |
| `functions/` | Funciones del servidor: `ia` (la IA, con límite diario), `reclamarAdmin` (da el permiso de operador a los correos de `ADMIN_CORREOS`) y `autorizar` (el operador deja que una persona inscrita vea los datos de los dueños, o se lo quita). |
| `firebase.json` | Configuración de Firebase y de los emuladores para probar sin cuenta. |
| `cors.json` | Permite que la página lea las fotos de Storage (para el collage de los lotes combinados y para copiar fotos al aprobar). |
| `firebase-web.ejemplo.json` | Modelo de `firebase-web.json`, donde va la configuración web de su proyecto. |

`www/`, `dist/`, `node_modules/`, `firebase-web.json`, `.firebaserc` y los archivos `.env` no se suben al repositorio.

## Montarlo en su cuenta (una sola vez)

Necesita Node 22 y una cuenta de Google.

1. **Cree el proyecto.** En [console.firebase.google.com](https://console.firebase.google.com), cree un proyecto (por ejemplo `cag-subastas`) y pase al plan **Blaze** (pago por uso). Las funciones y Storage lo piden, pero lo que use dentro de la cuota gratuita no se cobra. Ponga una **alerta de presupuesto** de US$10 en Google Cloud Billing.
2. **Active los servicios.**
   - **Authentication:** active los proveedores **Anónimo** y **Google**.
   - **Firestore Database:** créela en modo producción.
   - **Storage:** créelo.
3. **Registre la app web.** En Configuración del proyecto, agregue una app web y copie su configuración en `puente/firebase-web.json`, con la misma forma de `firebase-web.ejemplo.json`. Esos datos no son secretos.
4. **Instale y conecte.**
   ```bash
   cd apps/subastas/puente
   npm install
   (cd functions && npm install)
   npx firebase login
   npx firebase use --add          # elija su proyecto
   ```
5. **Clave de la IA.** Cree una clave en [console.anthropic.com](https://console.anthropic.com) y guárdela como secreto del servidor:
   ```bash
   npx firebase functions:secrets:set ANTHROPIC_API_KEY
   ```
6. **Correo del operador.** Cree `functions/.env` con su correo de Google, que no se sube al repositorio. Si son varios, sepárelos con coma:
   ```
   ADMIN_CORREOS=su-correo@gmail.com
   ```
7. **Permiso de lectura de las fotos (CORS).** Cambie `su-proyecto.firebasestorage.app` por el bucket de su proyecto:
   ```bash
   gcloud storage buckets update gs://su-proyecto.firebasestorage.app --cors-file=cors.json
   ```
8. **Publique:**
   ```bash
   npm run desplegar
   ```
   La página queda en `https://su-proyecto.web.app`.
9. **Entre como operador.** Abra la página, toque **«Guardar mi cuenta con Google»** (abajo a la izquierda) y entre con el correo de `ADMIN_CORREOS`. La página se recarga con el panel del operador.
10. **Dominio propio.** En Firebase Hosting, use «Agregar dominio personalizado», por ejemplo `cag.com.co`. Después escriba esa dirección en «Diseño de la página» → enlace público.

## La app con el puente

Con `firebase-web.json` en su lugar, construya el puente (`npm run construir` en esta carpeta) y luego la app (`npm run android` en `../app`). `app/preparar-web.mjs` incluye el puente solo. Sin `firebase-web.json`, la app queda como antes: muestra `catalogo.json` y resuelve inscripciones y ofertas por WhatsApp. El APK que construye GitHub Actions no lleva el puente, porque no tiene la configuración de su proyecto.

En la app, cada persona entra con sesión anónima. El botón de Google no aparece, porque iniciar sesión con Google dentro de una app necesita un complemento nativo (`@capacitor-firebase/authentication`), que es el siguiente paso.

## Probar sin cuenta (emuladores)

Con Java instalado:
```bash
npm run emular          # http://127.0.0.1:5002
```
Usa el proyecto de prueba `demo-cag` y no toca nada en internet. Para que la IA responda un ejemplo fijo sin clave, cree `functions/.env.local` con `IA_SIMULADA=1` y `functions/.secret.local` con `ANTHROPIC_API_KEY=prueba`.

Así se probó (diciembre de 2026). Con todos los emuladores (base de datos, cuentas, archivos, funciones y hosting) pasaron 40 de 40 comprobaciones:
- **Vendedor:** una vendedora se inscribe y sube la foto, que sale con el fondo C.A.G. La IA del servidor llena el anuncio, la vendedora lo envía y las fotos quedan en Storage.
- **Operador:** entra con el permiso de operador, aprueba los antecedentes y a la vendedora, pre-revisa con la IA y publica. La foto se copia y el lote no lleva ni la dirección ni el nombre.
- **Comprador:** un comprador nuevo ve el lote con su foto y escribe su oferta. No puede leer la oferta de otro ni las adjudicaciones, no puede listar inscripciones, y sin inscribirse no puede usar la IA.
- **Datos del dueño:** se guardan al publicar y el operador los ve en el detalle. Un comprador sin autorización no los ve ni puede leerlos. El operador lo autoriza desde la tabla de inscripciones, y entonces ve nombre, documento, celular y dirección, pero nada más del operador. Al quitar la autorización, deja de leerlos.
- **Uso de la IA:** se cuentan los usos de cada día.
- **`update`:** cambia el estado de la recogida y conserva la dirección.

## Costos y límites

- **IA:** cada uso de la IA se paga a Anthropic.
  - Modelo: `IA_MODELO` en `functions/.env`; por defecto, Claude Opus 5.5.
  - Límites: `IA_DIARIO_USUARIO` (20 usos por persona al día, 200 el operador) y `IA_DIARIO_TOTAL` (400 al día en toda la página). Al pasarlos, la página sigue funcionando y la IA dice que intente mañana.
  - Solo usan la IA las personas inscritas y el operador.
- **Firebase:** con poco tráfico queda dentro de la cuota gratuita: 50.000 lecturas y 20.000 escrituras al día en Firestore, y 5 GB en Storage.
- **Al salir a producción:** active **App Check** en Firebase, para que solo su página y su app puedan usar el servidor.

## Lo que falta

- **Datos de claude.ai:** pasar los datos de la página publicada en claude.ai al proyecto de Firebase. Hoy son pocos: el diseño y el lote del dron. Las fotos se suben de nuevo.
- **Inicio de sesión:** Google dentro de la app nativa, y entrada con código por SMS, que en Colombia se usa más que Google.
- **Prueba de propiedad:** pasarla a una carpeta privada que solo lea el operador. Hoy, igual que en claude.ai, queda con un nombre aleatorio que solo conoce la página.
