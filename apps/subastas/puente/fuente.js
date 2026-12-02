// Puente de C.A.G: la misma página corre fuera de claude.ai con Firebase.
// Define window.claude.use('db' | 'user' | 'assets' | 'downloads' | 'sample') con la forma que espera index.html:
//   db        → Firestore (update fusiona campo por campo, como en claude.ai)
//   user      → Firebase Auth (sesión anónima al entrar; Google para guardar la cuenta y para el operador)
//   assets    → Cloud Storage (blobs/<id>; la página sigue guardando /_blob/<id> y aquí se traduce)
//   downloads → descarga del navegador
//   sample    → función «ia» del servidor (la clave de Claude nunca llega al navegador)
// La configuración sale de config.json → "firebase". Sin ella, el puente no hace nada y la página sigue como antes.
import {initializeApp} from 'firebase/app';
import {initializeFirestore, connectFirestoreEmulator, doc as fsDoc, collection as fsCol, onSnapshot, getDoc, getDocs, setDoc, updateDoc, deleteDoc, FieldPath} from 'firebase/firestore';
import {getAuth, connectAuthEmulator, onAuthStateChanged, signInAnonymously, GoogleAuthProvider, signInWithPopup, linkWithPopup, signInWithCustomToken, signOut} from 'firebase/auth';
import {getStorage, connectStorageEmulator, ref as sRef, uploadBytes} from 'firebase/storage';
import {getFunctions, connectFunctionsEmulator, httpsCallable} from 'firebase/functions';

let BASE_BLOB = '';
const BLOB = /^\/_blob\/([\w.~%-]+)$/;
const mapear = u => {const m = typeof u === 'string' && BLOB.exec(u); return m && BASE_BLOB ? BASE_BLOB + encodeURIComponent('blobs/' + decodeURIComponent(m[1])) + '?alt=media' : u;};

/* ---------- /_blob/<id> → archivo en Cloud Storage ---------- */
function traducirBlobs() {
  const sel = 'img[src^="/_blob/"],video[src^="/_blob/"],source[src^="/_blob/"],a[href^="/_blob/"]';
  const fijar = el => {const at = el.tagName === 'A' ? 'href' : 'src', v = el.getAttribute(at), n = mapear(v);
    if (n !== v) {if (el.tagName === 'IMG' || el.tagName === 'VIDEO') el.crossOrigin = 'anonymous'; el.setAttribute(at, n);}};
  const revisar = raiz => {if (raiz.nodeType !== 1) return; if (raiz.matches(sel)) fijar(raiz); raiz.querySelectorAll(sel).forEach(fijar);};
  new MutationObserver(ms => {for (const m of ms) {if (m.type === 'attributes') revisar(m.target); else m.addedNodes.forEach(revisar);}})
    .observe(document.documentElement, {subtree: true, childList: true, attributes: true, attributeFilter: ['src', 'href']});
  revisar(document.documentElement);
  // Imágenes creadas por código (para dibujarlas en un lienzo) y fetch('/_blob/…')
  for (const [C, p] of [[HTMLImageElement, 'src'], [HTMLMediaElement, 'src'], [HTMLSourceElement, 'src']]) {
    const d = Object.getOwnPropertyDescriptor(C.prototype, p);
    if (d && d.set) Object.defineProperty(C.prototype, p, {...d, set(v) {const n = mapear(v); if (n !== v && 'crossOrigin' in this) this.crossOrigin = 'anonymous'; d.set.call(this, n);}});
  }
  const f = window.fetch.bind(window);
  window.fetch = (i, o) => f(typeof i === 'string' ? mapear(i) : i, o);
}

/* ---------- errores con los códigos que entiende la página ---------- */
const CODIGOS = {'permission-denied': 'invalid_argument', 'unauthenticated': 'not_granted', 'resource-exhausted': 'quota_exceeded', 'not-found': 'not_found',
  'storage/unauthorized': 'invalid_argument', 'storage/quota-exceeded': 'quota_exceeded', 'storage/unauthenticated': 'not_granted'};
const error = (e, extra) => {const c = String((e && e.code) || '').replace(/^(firestore|functions)\//, ''), x = new Error((e && e.message) || 'error');
  x.code = (extra && extra[c]) || CODIGOS[c] || c || 'error'; x.original = e; return x;};

/* ---------- base de datos ---------- */
const plano = v => v && typeof v === 'object' && !Array.isArray(v) && Object.getPrototypeOf(v) === Object.prototype;
// {a:{b:1}} → [[['a','b'],1]]: así update cambia solo esos campos y deja el resto del objeto (por ejemplo, la dirección de recogida)
function hojas(o, pre = [], out = []) {
  for (const [k, v] of Object.entries(o)) {if (v === undefined) continue; const p = [...pre, k]; if (plano(v) && Object.keys(v).length) hojas(v, p, out); else if (!plano(v)) out.push([p, v]);}
  return out;
}
const fotoDoc = s => ({id: s.id, exists: s.exists(), data: () => s.data(), metadata: {fromCache: s.metadata.fromCache, hasPendingWrites: s.metadata.hasPendingWrites}});
const fotoCol = s => ({docs: s.docs.map(d => ({id: d.id, exists: true, data: () => d.data()})), size: s.size, empty: s.empty, metadata: {fromCache: s.metadata.fromCache}});

function hacerDb(fs) {
  const documento = ruta => {const r = fsDoc(fs, ruta);
    return {id: r.id, path: ruta,
      onSnapshot: (cb, eb) => onSnapshot(r, s => cb(fotoDoc(s)), e => eb && eb(error(e))),
      get: () => getDoc(r).then(fotoDoc, e => {throw error(e);}),
      set: d => setDoc(r, d).catch(e => {throw error(e);}),
      update: d => {const h = hojas(d || {}); if (!h.length) return Promise.resolve(); const a = h.flatMap(([p, v]) => [new FieldPath(...p), v]);
        return updateDoc(r, ...a).catch(e => {throw error(e);});},
      delete: () => deleteDoc(r).catch(e => {throw error(e);})};};
  const coleccion = ruta => {const r = fsCol(fs, ruta);
    return {id: r.id, path: ruta, doc: id => documento(ruta + '/' + id),
      onSnapshot: (cb, eb) => onSnapshot(r, s => cb(fotoCol(s)), e => eb && eb(error(e))),
      get: () => getDocs(r).then(fotoCol, e => {throw error(e);})};};
  return {doc: documento, collection: coleccion};
}

/* ---------- archivos ---------- */
const idAleatorio = () => [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join('');
const aBase64 = b => new Promise((ok, ko) => {
  if (typeof b === 'string') {const m = /^data:([^;]+);base64,(.+)$/.exec(b); return m ? ok({tipo: m[1], datos: m[2]}) : ko(new Error('imagen'));}
  const f = new FileReader(); f.onload = () => {const s = String(f.result), i = s.indexOf(','); ok({tipo: b.type || 'image/jpeg', datos: s.slice(i + 1)});};
  f.onerror = () => ko(f.error); f.readAsDataURL(b);
});

/* ---------- arranque ---------- */
let estado = null; // {fb, auth, ...}
const listo = (async () => {
  const cfg = await fetch('config.json', {cache: 'no-store'}).then(r => (r.ok ? r.json() : null)).catch(() => null);
  const fb = cfg && cfg.firebase;
  if (!fb || !fb.projectId) throw Object.assign(new Error('config.json no tiene "firebase"'), {code: 'not_granted'});
  const app = initializeApp(fb);
  const fs = initializeFirestore(app, {ignoreUndefinedProperties: true});
  const auth = getAuth(app), storage = getStorage(app), fns = getFunctions(app, fb.region || 'us-central1');
  const em = fb.emulador; // solo en compilaciones de prueba: "127.0.0.1"
  if (em) {connectFirestoreEmulator(fs, em, 8080); connectAuthEmulator(auth, `http://${em}:9099`, {disableWarnings: true}); connectStorageEmulator(storage, em, 9199); connectFunctionsEmulator(fns, em, 5001);}
  BASE_BLOB = (em ? `http://${em}:9199` : 'https://firebasestorage.googleapis.com') + `/v0/b/${fb.storageBucket}/o/`;
  traducirBlobs();
  // Sesión: anónima al entrar, para que cada persona tenga su id (inscripción, ofertas) sin pedir nada
  let usuario = await new Promise(ok => {const q = onAuthStateChanged(auth, u => {q(); ok(u);});});
  if (!usuario) usuario = (await signInAnonymously(auth)).user;
  const claims = (await usuario.getIdTokenResult(true)).claims; // fresco: trae los permisos que el operador acaba de dar
  estado = {fb, auth, fns, usuario, admin: claims.admin === true, autorizado: claims.autorizado === true};
  const ia = httpsCallable(fns, 'ia', {timeout: 120000});
  return {
    db: hacerDb(fs),
    user: {id: async () => usuario.uid, canEdit: async () => estado.admin, isOwner: async () => estado.admin,
      can: async p => (p === 'duenos.read' ? estado.admin || estado.autorizado : true)},
    assets: {upload: async b => {const id = idAleatorio();
      try {await uploadBytes(sRef(storage, 'blobs/' + id), b, {contentType: b.type || 'application/octet-stream', customMetadata: {uid: usuario.uid}});}
      catch (e) {throw error(e);} return {id, url: '/_blob/' + id};}},
    downloads: {save: async ({filename, data}) => {const u = URL.createObjectURL(data instanceof Blob ? data : new Blob([data]));
      const a = Object.assign(document.createElement('a'), {href: u, download: filename || 'archivo'}); document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(u), 30000); return {saved: true};}},
    sample: {limits: async () => ({images: true}),
      json: async (prompt, o = {}) => {const imagenes = await Promise.all((o.images || []).slice(0, 6).map(aBase64));
        try {return (await ia({prompt: String(prompt), imagenes, nivel: o.modelTier || 'default'})).data.resultado;}
        catch (e) {throw error(e, {'resource-exhausted': 'rate_limited', 'permission-denied': 'not_granted', 'unauthenticated': 'not_granted'});}}},
  };
})();
listo.catch(() => {});
listo.then(() => pintarCuenta()).catch(() => {});

window.claude = {use: async n => {const c = await listo; return c[n] || null;}};

/* ---------- cuenta: guardar la cuenta con Google y entrar como operador ---------- */
async function entrar() {
  const {auth, fns, usuario} = estado, p = new GoogleAuthProvider();
  try {await linkWithPopup(usuario, p);} // conserva el mismo id: la inscripción y las ofertas siguen siendo suyas
  catch (e) {if (e && e.code === 'auth/credential-already-in-use') await signInWithPopup(auth, p); else if (e && e.code !== 'auth/provider-already-linked') throw e;}
  try {await httpsCallable(fns, 'reclamarAdmin')({}); await auth.currentUser.getIdToken(true);} catch (e) { /* no es del operador */ }
  location.reload();
}
async function salir() {await signOut(estado.auth); location.reload();}
async function entrarConToken(t) {await signInWithCustomToken(estado.auth, t); location.reload();}
// El operador deja que una persona inscrita vea los datos de los dueños (o se lo quita)
async function autorizar(uid, si) {await listo; return (await httpsCallable(estado.fns, 'autorizar')({uid, autorizado: !!si})).data;}

function pintarCuenta() {
  if (window.Capacitor || !estado) return; // en la app se sigue con la sesión anónima (Google pide un complemento nativo)
  const u = estado.usuario, b = document.createElement('button');
  b.type = 'button'; b.id = 'puente_cuenta';
  b.textContent = u.isAnonymous ? 'Guardar mi cuenta con Google' : (estado.admin ? 'Operador · ' : '') + (u.email || 'Cuenta') + ' · Salir';
  b.style.cssText = 'position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:60;font:600 12px system-ui,sans-serif;padding:8px 12px;border-radius:999px;border:1px solid rgba(0,0,0,.15);background:#fff;color:#1c1917;box-shadow:0 4px 14px -4px rgba(0,0,0,.3);cursor:pointer';
  b.onclick = () => (u.isAnonymous ? entrar() : salir()).catch(e => alert('No se pudo entrar: ' + ((e && e.message) || e)));
  document.body.appendChild(b);
}

window.puente = {listo, entrar, salir, entrarConToken, autorizar};
