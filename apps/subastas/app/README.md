# App de C.A.G para Android y iPhone

C.A.G («Vende lo que ya no usas») es la misma página de `apps/subastas` empaquetada como app con [Capacitor](https://capacitorjs.com/) 8. La página no cambia: `preparar-web.mjs` la envuelve en un documento completo, con manifiesto, íconos y modo sin conexión, y la deja en `www/`.

## Qué hay en esta carpeta

| Archivo | Para qué |
| --- | --- |
| `package.json` | Dependencias de Capacitor 8 y los comandos `web`, `android` e `ios`. |
| `capacitor.config.json` | Identificador `co.cag.app`, nombre «C.A.G» y colores. |
| `preparar-web.mjs` | Arma `www/` con la página, `config.json`, `catalogo.json`, el manifiesto, el service worker y los íconos. |
| `iconos-android.mjs` | Pone los íconos y la pantalla de arranque de C.A.G en el proyecto Android. |
| `../iconos/` | Íconos (48 a 1024 px, adaptativos), pantallas de arranque y el gráfico de 1024 × 500 de la ficha de Play Store. |
| `../manifest.webmanifest`, `../sw.js` | Para instalar la página desde el navegador (PWA) cuando tenga dominio propio. |

`www/`, `android/`, `ios/` y `node_modules/` se generan y no se suben al repositorio.

## Probarla en un Android

Cada cambio en `apps/subastas` hace que GitHub Actions construya la app (flujo `.github/workflows/app-android.yml`). En la pestaña **Actions** del repositorio, abra la última ejecución de «App Android (C.A.G)» y descargue el artefacto **cag-android-apk**. Pase `cag-debug.apk` al teléfono y ábralo; Android pedirá permitir instalar apps de esa fuente.

Para construirla en su computador hace falta Node 22, Java 21 y Android Studio:

```bash
cd apps/subastas/app
npm install
npm run android        # prepara www/, crea android/ si falta, pone los íconos y sincroniza
npx cap open android   # abre Android Studio para correrla en un teléfono o emulador
```

En un Mac con Xcode, `npm run ios` y `npx cap open ios` hacen lo mismo para iPhone.

## Qué falta antes de subirla a las tiendas

1. **Un servidor para los datos.** Dentro de claude.ai la página usa la base de datos, las fotos y la IA de claude.ai. En la app no existen: sin servidor, la app muestra el catálogo de `catalogo.json` y resuelve inscripciones y ofertas por WhatsApp. El puente a Firebase (`../puente`) le da todo eso: con `puente/firebase-web.json` y el puente construido, `preparar-web.mjs` lo incluye en la app (ver [puente/README.md](../puente/README.md)).
2. **Empresa y cuentas.**
   - **Google Play:** cuenta de desarrollador de Google Play (pago único de US$25). Las cuentas personales nuevas deben hacer una prueba cerrada con al menos 12 personas durante 14 días antes de publicar.
   - **App Store:** Apple Developer Program (US$99 al año) y un Mac con Xcode.
3. **Firma de la versión final.**
   - **Android:** una clave de carga (keystore) para firmar el paquete `.aab` con `./gradlew bundleRelease`; Google guarda la clave de la app (Play App Signing).
   - **iPhone:** se firma en Xcode con el certificado de la cuenta de Apple.
4. **Ficha de la tienda.**
   - Nombre «C.A.G», descripción corta y larga, ícono de 512 × 512 (`iconos/play-512.png`), gráfico de 1024 × 500 (`iconos/grafico-play-1024x500.png`) y al menos 2 capturas del teléfono.
   - Enlace a la política de privacidad, clasificación de contenido y el formulario de seguridad de los datos: cédula, celular, dirección y fotos.
5. **Riesgo en App Store.** Apple rechaza apps que son solo una página web empaquetada (norma 4.2). Conviene que la versión de iPhone tenga funciones propias: notificaciones de propuestas y ofertas ganadas, cámara para fotos y video del producto, o inicio de sesión.
6. **Otras tiendas.**
   - **Samsung Galaxy Store y Huawei AppGallery:** aceptan el mismo archivo de Android, con cuentas gratuitas.
   - **PWA:** con dominio propio, la página también se instala desde el navegador sin pasar por ninguna tienda (`manifest.webmanifest` y `sw.js`).
