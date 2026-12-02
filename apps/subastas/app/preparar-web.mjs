// Arma app/www con la página de C.A.G lista para la app (Capacitor) o para un dominio propio (PWA).
// index.html del repositorio es un fragmento (así lo publica claude.ai); aquí se envuelve en un documento completo.
import {readFileSync,writeFileSync,mkdirSync,cpSync,existsSync,rmSync} from 'node:fs';
import {dirname,join} from 'node:path';import {fileURLToPath} from 'node:url';
const aqui=dirname(fileURLToPath(import.meta.url)),src=join(aqui,'..'),www=join(aqui,'www');
rmSync(www,{recursive:true,force:true});mkdirSync(www,{recursive:true});
const frag=readFileSync(join(src,'index.html'),'utf8');
// Puente a Firebase (../puente): si está construido y hay configuración web, la app usa la base de datos, las fotos y la IA del servidor
const puenteJs=join(src,'puente','dist','puente.js'),puenteWeb=join(src,'puente','firebase-web.json'),conPuente=existsSync(puenteJs)&&existsSync(puenteWeb);
const cabeza=`<!doctype html><html lang="es-CO"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#9F1D2B"><meta name="description" content="C.A.G: vende lo que ya no usas. Subastas en sobre cerrado de artículos nuevos y usados.">
<link rel="manifest" href="manifest.webmanifest"><link rel="icon" type="image/png" href="iconos/icono-48.png"><link rel="apple-touch-icon" href="iconos/apple-touch-180.png">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="C.A.G"></head><body>${conPuente?'\n<script src="puente.js"></script>':''}`;
const pie=`<script>if('serviceWorker' in navigator&&!window.Capacitor&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{})</script></body></html>`;
writeFileSync(join(www,'index.html'),cabeza+frag+pie);
for(const f of ['catalogo.json','manifest.webmanifest','sw.js'])if(existsSync(join(src,f)))cpSync(join(src,f),join(www,f));
const cfg=JSON.parse(readFileSync(join(src,'config.json'),'utf8'));
if(conPuente){cpSync(puenteJs,join(www,'puente.js'));cfg.firebase=JSON.parse(readFileSync(puenteWeb,'utf8'))}
writeFileSync(join(www,'config.json'),JSON.stringify(cfg,null,2));
cpSync(join(src,'iconos'),join(www,'iconos'),{recursive:true});
// IA del fondo C.A.G (motor y modelo): solo si se descargaron con ia/descargar.sh
if(existsSync(join(src,'ia','u2netp.json')))cpSync(join(src,'ia'),join(www,'ia'),{recursive:true,filter:p=>!/(descargar\.sh|SHA256SUMS|\.gitignore|\.onnx)$/.test(p)});
// Fotos reales: solo si existen en este equipo (la carpeta fotos/ no se sube al repositorio)
if(existsSync(join(src,'fotos')))cpSync(join(src,'fotos'),join(www,'fotos'),{recursive:true});
console.log('www listo:',www,conPuente?'(con el puente a Firebase)':'(sin servidor: catálogo y WhatsApp)');
