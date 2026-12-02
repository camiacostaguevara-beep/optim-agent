// Pone los íconos de C.A.G en el proyecto Android que genera «npx cap add android».
import {cpSync,existsSync,writeFileSync,mkdirSync} from 'node:fs';import {dirname,join} from 'node:path';import {fileURLToPath} from 'node:url';
const aqui=dirname(fileURLToPath(import.meta.url)),ic=join(aqui,'..','iconos'),res=join(aqui,'android','app','src','main','res');
if(!existsSync(res)){console.error('Falta android/: corra primero «npx cap add android».');process.exit(1)}
const lado={mdpi:48,hdpi:72,xhdpi:96,xxhdpi:144,xxxhdpi:192},fondo={mdpi:108,hdpi:162,xhdpi:216,xxhdpi:324,xxxhdpi:432};
for(const [d,px] of Object.entries(lado)){const dir=join(res,'mipmap-'+d);mkdirSync(dir,{recursive:true});
  for(const n of ['ic_launcher.png','ic_launcher_round.png'])cpSync(join(ic,`icono-${px}.png`),join(dir,n));
  cpSync(join(ic,`frente-${fondo[d]}.png`),join(dir,'ic_launcher_foreground.png'))}
// Pantalla de arranque de C.A.G en lugar del logo de Capacitor
for(const [d,dims] of Object.entries({'drawable':'480x320','drawable-land-mdpi':'480x320','drawable-land-hdpi':'800x480','drawable-land-xhdpi':'1280x720','drawable-land-xxhdpi':'1600x960','drawable-land-xxxhdpi':'1920x1280','drawable-port-mdpi':'320x480','drawable-port-hdpi':'480x800','drawable-port-xhdpi':'720x1280','drawable-port-xxhdpi':'960x1600','drawable-port-xxxhdpi':'1280x1920'})){const dir=join(res,d);if(existsSync(join(dir,'splash.png')))cpSync(join(ic,`arranque-${dims}.png`),join(dir,'splash.png'))}
mkdirSync(join(res,'values'),{recursive:true});
writeFileSync(join(res,'values','ic_launcher_background.xml'),'<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#9F1D2B</color>\n</resources>\n');
console.log('Íconos de C.A.G copiados en',res);
