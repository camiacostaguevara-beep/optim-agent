// Arma puente/www: la página de C.A.G con el puente a Firebase, lista para Firebase Hosting.
//   node preparar.mjs              → usa firebase-web.json (la configuración web de su proyecto)
//   node preparar.mjs --emulador   → proyecto de prueba demo-cag contra los emuladores locales
// También deja dist/puente.js para que la app (app/preparar-web.mjs) lo incluya.
import {readFileSync, writeFileSync, mkdirSync, cpSync, existsSync, rmSync} from 'node:fs';
import {dirname, join} from 'node:path'; import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';
const aqui = dirname(fileURLToPath(import.meta.url)), src = join(aqui, '..'), www = join(aqui, 'www'), dist = join(aqui, 'dist');
const emulador = process.argv.includes('--emulador');
const web = emulador
  ? {apiKey: 'demo', authDomain: 'demo-cag.firebaseapp.com', projectId: 'demo-cag', storageBucket: 'demo-cag.appspot.com', appId: 'demo', emulador: '127.0.0.1'}
  : existsSync(join(aqui, 'firebase-web.json')) ? JSON.parse(readFileSync(join(aqui, 'firebase-web.json'), 'utf8')) : null;
if (!web) {console.error('Falta puente/firebase-web.json: copie firebase-web.ejemplo.json y ponga la configuración web de su proyecto (ver README).'); process.exit(1);}

await build({entryPoints: [join(aqui, 'fuente.js')], bundle: true, minify: true, format: 'iife', target: 'es2020', outfile: join(dist, 'puente.js'), legalComments: 'none', logLevel: 'warning'});

rmSync(www, {recursive: true, force: true}); mkdirSync(www, {recursive: true});
const frag = readFileSync(join(src, 'index.html'), 'utf8');
const cabeza = `<!doctype html><html lang="es-CO"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#9F1D2B"><meta name="description" content="C.A.G: vende lo que ya no usas. Subastas en sobre cerrado de artículos nuevos y usados.">
<link rel="manifest" href="manifest.webmanifest"><link rel="icon" type="image/png" href="iconos/icono-48.png"><link rel="apple-touch-icon" href="iconos/apple-touch-180.png">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="C.A.G"></head><body>
<script src="puente.js"></script>`;
const pie = `<script>if('serviceWorker' in navigator&&!window.Capacitor&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{})</script></body></html>`;
writeFileSync(join(www, 'index.html'), cabeza + frag + pie);
cpSync(join(dist, 'puente.js'), join(www, 'puente.js'));
const cfg = JSON.parse(readFileSync(join(src, 'config.json'), 'utf8'));
writeFileSync(join(www, 'config.json'), JSON.stringify({...cfg, firebase: web}, null, 2));
for (const f of ['catalogo.json', 'manifest.webmanifest', 'sw.js']) if (existsSync(join(src, f))) cpSync(join(src, f), join(www, f));
cpSync(join(src, 'iconos'), join(www, 'iconos'), {recursive: true});
if (existsSync(join(src, 'ia', 'u2netp.json'))) cpSync(join(src, 'ia'), join(www, 'ia'), {recursive: true, filter: p => !/(descargar\.sh|SHA256SUMS|\.gitignore|\.onnx)$/.test(p)});
console.log(`www listo${emulador ? ' (emulador, proyecto demo-cag)' : ' para ' + web.projectId}: ${www}`);
