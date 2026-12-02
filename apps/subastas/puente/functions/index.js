// Funciones del servidor de C.A.G en Firebase.
//  - ia: la IA que llena anuncios y pre-revisa publicaciones (lo que en claude.ai es «sample»).
//    La clave de la API de Claude vive aquí, como secreto; nunca llega al teléfono ni a la página.
//  - reclamarAdmin: da el permiso de operador a las cuentas de Google que estén en ADMIN_CORREOS.
//  - autorizar: el operador deja que una persona inscrita vea los datos de los dueños (o se lo quita).
import {onCall, HttpsError} from 'firebase-functions/v2/https';
import {defineSecret, defineString, defineInt} from 'firebase-functions/params';
import {initializeApp} from 'firebase-admin/app';
import {getFirestore, FieldValue} from 'firebase-admin/firestore';
import {getAuth} from 'firebase-admin/auth';
import Anthropic from '@anthropic-ai/sdk';

initializeApp();

const CLAVE_IA = defineSecret('ANTHROPIC_API_KEY');
const MODELO = defineString('IA_MODELO', {default: 'claude-opus-5-5', description: 'Modelo de Claude para la IA de la página'});
const ADMIN_CORREOS = defineString('ADMIN_CORREOS', {default: '', description: 'Correos de Google del operador, separados por coma'});
const DIARIO_USUARIO = defineInt('IA_DIARIO_USUARIO', {default: 20, description: 'Usos de la IA por persona al día (el operador tiene 10 veces más)'});
const DIARIO_TOTAL = defineInt('IA_DIARIO_TOTAL', {default: 400, description: 'Usos de la IA de toda la página al día'});

// Modelos que aceptan el respaldo automático del servidor cuando la IA declina una petición
const CON_RESPALDO = new Set(['claude-opus-5-5', 'claude-opus-5', 'claude-sonnet-5-5', 'claude-fable-5-2', 'claude-fable-5-1']);
const TIPOS = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);
const SISTEMA = 'Respondes solo con un objeto JSON válido, sin texto antes ni después y sin bloques de código.';

// En el emulador, sin clave, la IA responde un ejemplo fijo para poder probar todo el flujo
const simulada = () => process.env.FUNCTIONS_EMULATOR === 'true' && process.env.IA_SIMULADA === '1';

const hoy = () => new Date(Date.now() - 5 * 3600e3).toISOString().slice(0, 10); // día en hora de Colombia

/* Cuenta un uso y frena si la persona o la página pasaron el límite del día */
async function contarUso(uid, admin) {
  const db = getFirestore(), ref = db.doc('ia_uso/' + hoy());
  await db.runTransaction(async t => {
    const s = await t.get(ref), d = s.exists ? s.data() : {}, mio = ((d.usuarios || {})[uid] || 0) + 1, total = (d.total || 0) + 1;
    if (total > DIARIO_TOTAL.value()) throw new HttpsError('resource-exhausted', 'La IA llegó a su límite de hoy.');
    if (mio > DIARIO_USUARIO.value() * (admin ? 10 : 1)) throw new HttpsError('resource-exhausted', 'Usó la IA muchas veces hoy. Intente mañana.');
    t.set(ref, {total, usuarios: {...(d.usuarios || {}), [uid]: mio}, actualizado: new Date().toISOString()});
  });
}

function leerJSON(texto) {
  const m = String(texto || '').match(/\{[\s\S]*\}/);
  try { return JSON.parse(m ? m[0] : texto); } catch (e) { throw new HttpsError('internal', 'La IA no devolvió un resultado válido.'); }
}

export const ia = onCall({secrets: [CLAVE_IA], timeoutSeconds: 120, memory: '512MiB', maxInstances: 5}, async req => {
  const auth = req.auth;
  if (!auth) throw new HttpsError('unauthenticated', 'Inicie sesión para usar la IA.');
  const admin = auth.token.admin === true;
  // Solo personas inscritas (con cédula) o el operador: evita que cualquiera gaste la IA de la página
  if (!admin) {
    const p = await getFirestore().doc('postores/' + auth.uid).get();
    if (!p.exists) throw new HttpsError('permission-denied', 'Inscríbase primero para usar la IA.');
  }
  const prompt = String((req.data && req.data.prompt) || '').slice(0, 20000);
  if (prompt.length < 10) throw new HttpsError('invalid-argument', 'Falta el texto para la IA.');
  const imagenes = (Array.isArray(req.data.imagenes) ? req.data.imagenes : []).slice(0, 6)
    .filter(i => i && TIPOS.has(i.tipo) && typeof i.datos === 'string' && i.datos.length < 2_000_000 && /^[A-Za-z0-9+/=]+$/.test(i.datos));
  await contarUso(auth.uid, admin);

  if (simulada()) return {resultado: {simulada: true, titulo: 'Producto de prueba', descripcion: 'Respuesta simulada del emulador.', imagenes: imagenes.length, puntaje: 80, sugerencia: 'revisar', motivos: ['respuesta simulada']}};

  const modelo = MODELO.value();
  const cliente = new Anthropic({apiKey: CLAVE_IA.value()});
  const contenido = [...imagenes.map(i => ({type: 'image', source: {type: 'base64', media_type: i.tipo, data: i.datos}})), {type: 'text', text: prompt}];
  let r;
  try {
    r = await cliente.beta.messages.create({
      model: modelo,
      max_tokens: 16000,
      system: SISTEMA,
      output_config: {effort: 'medium'},
      // Si la IA declina por sus reglas de seguridad, el servidor de Anthropic reintenta con otro modelo
      ...(CON_RESPALDO.has(modelo) ? {betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default'} : {}),
      messages: [{role: 'user', content: contenido}],
    });
  } catch (e) {
    if (e instanceof Anthropic.RateLimitError) throw new HttpsError('resource-exhausted', 'La IA está ocupada. Intente en un momento.');
    if (e instanceof Anthropic.AuthenticationError) throw new HttpsError('failed-precondition', 'La clave de la IA no es válida.');
    if (e instanceof Anthropic.APIError) throw new HttpsError('unavailable', 'La IA no respondió (' + e.status + ').');
    throw new HttpsError('unavailable', 'La IA no respondió.');
  }
  if (r.stop_reason === 'refusal') throw new HttpsError('failed-precondition', 'La IA no pudo revisar este contenido.');
  const texto = r.content.filter(b => b.type === 'text').map(b => b.text).join('');
  return {resultado: leerJSON(texto)};
});

export const reclamarAdmin = onCall(async req => {
  const auth = req.auth;
  if (!auth) throw new HttpsError('unauthenticated', 'Inicie sesión.');
  const correo = String(auth.token.email || '').toLowerCase();
  const lista = ADMIN_CORREOS.value().toLowerCase().split(',').map(s => s.trim()).filter(Boolean);
  if (!correo || auth.token.email_verified !== true || !lista.includes(correo)) throw new HttpsError('permission-denied', 'Esta cuenta no es del operador.');
  if (auth.token.admin === true) return {admin: true};
  await getAuth().setCustomUserClaims(auth.uid, {admin: true});
  return {admin: true, nuevo: true};
});

export const autorizar = onCall(async req => {
  const auth = req.auth;
  if (!auth || auth.token.admin !== true) throw new HttpsError('permission-denied', 'Solo el operador autoriza.');
  const uid = String((req.data && req.data.uid) || ''), si = !!(req.data && req.data.autorizado);
  if (!/^[\w-]{6,128}$/.test(uid)) throw new HttpsError('invalid-argument', 'Falta la persona.');
  let u;
  try { u = await getAuth().getUser(uid); } catch (e) { throw new HttpsError('not-found', 'Esa persona no tiene cuenta.'); }
  const claims = {...(u.customClaims || {})};
  if (si) claims.autorizado = true; else delete claims.autorizado;
  await getAuth().setCustomUserClaims(uid, claims);
  const p = await getFirestore().doc('postores/' + uid).get();
  await getFirestore().doc('adjudicaciones/_autorizados').set({usuarios: {[uid]: si ? {nombre: (p.exists && p.data().nombre) || '', fecha: new Date().toISOString(), por: auth.uid} : FieldValue.delete()}}, {merge: true});
  return {autorizado: si};
});
