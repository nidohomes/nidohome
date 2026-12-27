// Conecta Nido con Firebase: entrada con código nido, datos compartidos en vivo y fotos.
const V = '13.5.0', G = `https://www.gstatic.com/firebasejs/${V}/`;
const ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', CLAVE = 'nido-codigo';
const lee = () => { try { return localStorage.getItem(CLAVE) || ''; } catch { return ''; } };
const guarda = c => { try { c ? localStorage.setItem(CLAVE, c) : localStorage.removeItem(CLAVE); } catch {} };
const limpia = s => String(s).toUpperCase().replace(/[^A-Z0-9]/g, '');
const valido = c => /^[A-HJ-NP-Z2-9]{12}$/.test(c);
const nuevo = () => [...crypto.getRandomValues(new Uint8Array(12))].map(n => ABC[n & 31]).join('');

const puerta = document.createElement('div');
puerta.id = 'puerta';
puerta.innerHTML = `<style>
#puerta{position:fixed;inset:0;z-index:20;overflow:auto;background:#ffcf33;color:#1d1a16;display:grid;align-items:center;padding:24px 20px}
#puerta>div{width:100%;max-width:420px;margin:auto;display:grid;gap:18px}#puerta h1{font-size:46px}#puerta p{font-size:17px}
#puerta .b{background:#fff;color:#1d1a16}#puerta .b.p{background:#1d1a16;color:#fff}#puerta input{background:#fff;color:#1d1a16;border-color:#1d1a16;text-transform:uppercase}#puerta svg{width:150px;margin:auto;display:block}
</style><div id="pu"></div>`;
const CASA = '<svg viewBox="0 0 120 100" aria-hidden="true"><path d="M14 46 60 12l46 34v50H14z" fill="#fff"/><path d="M4 52 60 8l56 44-7 9L60 23 11 61z" fill="#d93a26"/><path d="M60 88C28 68 36 46 48 46c6 0 10 4 12 9 2-5 6-9 12-9 12 0 20 22-12 42z" fill="#7b2d7f"/></svg>';
const vista = h => { if (!puerta.isConnected) document.body.append(puerta); puerta.querySelector('#pu').innerHTML = CASA + h; };
const motivo = e => ({
  'auth/operation-not-allowed': 'Falta activar el acceso anónimo en Firebase, en Authentication.',
  'auth/admin-restricted-operation': 'Falta activar el acceso anónimo en Firebase, en Authentication.',
  'auth/configuration-not-found': 'Falta activar Authentication en Firebase.',
  'auth/api-key-not-valid.-please-pass-a-valid-api-key.': 'La configuración de Firebase no es correcta. Revisa firebase-config.js.',
  'auth/invalid-api-key': 'La configuración de Firebase no es correcta. Revisa firebase-config.js.',
  'auth/network-request-failed': 'No hay conexión a internet.',
  'permission-denied': 'Firebase no da permiso. Revisa que hayas publicado las reglas de firestore.rules.',
  'not-found': 'Falta crear la base de datos Firestore en Firebase.',
  'unavailable': 'No hay conexión con Firebase. Prueba dentro de un momento.',
}[e?.code] || `No se ha podido conectar con Firebase${e?.code ? ` (${String(e.code).replace(/[^\w/.-]/g, '')})` : ''}.`);
const plazo = p => Promise.race([p, new Promise((_, n) => setTimeout(() => n({ code: 'unavailable' }), 15000))]);

async function arranca() {
  const cfg = typeof firebaseConfig === 'object' ? firebaseConfig : null;
  if (!cfg?.apiKey || !cfg.projectId || /PEGA_AQUI/.test(JSON.stringify(cfg)))
    return vista('<h1>Falta un paso</h1><p>Nido ya está publicado, pero aún no conoce tu base de datos. Pega la configuración de Firebase en el archivo <b>firebase-config.js</b> del repositorio y vuelve a abrir esta página en un par de minutos.</p>');

  let codigo = lee();
  const inv = location.hash.match(/^#unir-(.+)$/);
  const invitado = inv ? limpia(decodeURIComponent(inv[1])) : '';
  if (inv) history.replaceState(null, '', location.pathname);
  if (!codigo) vista('<h1>Nido</h1><p role="status">Abriendo la puerta…</p>');

  const [{ initializeApp }, au, fs] = await Promise.all([import(G + 'firebase-app.js'), import(G + 'firebase-auth.js'), import(G + 'firebase-firestore.js')]);
  const app = initializeApp(cfg), auth = au.getAuth(app);
  const base = fs.initializeFirestore(app, { localCache: fs.persistentLocalCache({ tabManager: fs.persistentMultipleTabManager() }) });
  await auth.authStateReady();
  if (!auth.currentUser) await plazo(au.signInAnonymously(auth));

  if (!codigo) codigo = await pide(fs, base, invitado);
  else if (invitado && invitado !== codigo) setTimeout(() => window.nidoToast?.('Este móvil ya está en otro nido. Sal de él para usar la invitación.'), 1500);
  puerta.remove();
  abre(fs, base, codigo);
}

function pide(fs, base, invitado) {
  return new Promise(ok => {
    const inicio = (msg = '', val = '') => {
      vista(`<h1>Nido</h1><p>Una sola casa en todos vuestros móviles.</p>
<form id="fu" style="display:grid;gap:10px"><label class="f">Código nido<input id="cu" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCD-EFGH-JKLM" required></label><button class="b p">Entrar en el nido</button></form>
<button class="b" id="cn">Crear un nido nuevo</button><p id="er" role="alert" style="font-weight:700"></p>`);
      const q = i => document.getElementById(i), er = q('er'); er.textContent = msg; q('cu').value = val;
      q('fu').onsubmit = async e => {
        e.preventDefault(); e.stopPropagation();
        const c = limpia(q('cu').value);
        if (!valido(c)) { er.textContent = 'El código tiene 12 letras y números, sin O, I, 0 ni 1.'; return; }
        er.textContent = 'Buscando el nido…';
        try { const d = await plazo(fs.getDoc(fs.doc(base, 'nidos', c))); if (!d.exists()) { er.textContent = 'No existe ningún nido con ese código.'; return; } guarda(c); ok(c); }
        catch (x) { er.textContent = motivo(x); }
      };
      q('cn').onclick = async () => {
        const c = nuevo(); q('cn').disabled = true; er.textContent = 'Construyendo el nido…';
        try { await plazo(fs.setDoc(fs.doc(base, 'nidos', c), { creado: fs.serverTimestamp() })); }
        catch (x) { q('cn').disabled = false; er.textContent = motivo(x); return; }
        guarda(c);
        vista(`<h1>Nido creado</h1><p>Este es vuestro código. Guárdalo: es la única llave.</p><p style="font:800 32px/1.2 Gabarito,sans-serif;user-select:all">${c.replace(/(.{4})(?=.)/g, '$1-')}</p><button class="b p" id="en">Entrar</button>`);
        q('en').onclick = () => ok(c);
      };
    };
    inicio('', invitado);
  });
}

function abre(fs, base, codigo) {
  const falla = e => window.nidoToast?.(e?.code === 'permission-denied' ? motivo(e) : 'No se ha podido guardar el último cambio.');
  const ref = k => fs.doc(base, `nidos/${codigo}/${k}`);
  // Cada ficha viaja como texto JSON: Firestore no admite listas dentro de listas, y las recetas las tienen.
  const db = {
    collection: c => ({ onSnapshot: (ok, mal) => fs.onSnapshot(fs.collection(base, `nidos/${codigo}/${c}`), { includeMetadataChanges: true }, s => ok({
      metadata: { fromCache: s.metadata.fromCache && (navigator.onLine || s.empty) },
      docs: s.docs.flatMap(d => { try { const v = JSON.parse(d.data().j); return [{ id: d.id, data: () => v }]; } catch { return []; } }),
    }), mal) }),
    // Sin esperar al servidor: sin conexión se guarda en el móvil y se envía después.
    doc: k => ({
      set: async v => { fs.setDoc(ref(k), { j: JSON.stringify(v), t: fs.serverTimestamp() }).catch(falla); },
      delete: async () => { fs.deleteDoc(ref(k)).catch(falla); },
    }),
  };
  const fotos = new Map();
  const assets = {
    async upload(blob) {
      const im = await createImageBitmap(blob); let lado = 1100, cal = .78, url;
      do { const k = Math.min(1, lado / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); url = c.toDataURL('image/jpeg', cal); lado *= .8; cal -= .06; } while (url.length > 400000 && lado > 300);
      const id = nuevo().toLowerCase(); fotos.set(id, Promise.resolve(url));
      fs.setDoc(ref('fotos/' + id), { j: url, t: fs.serverTimestamp() }).catch(falla); return { id };
    },
    async delete(id) { await fs.deleteDoc(ref('fotos/' + id)); fotos.delete(id); },
  };
  const trae = id => { if (!fotos.has(id)) fotos.set(id, fs.getDoc(ref('fotos/' + id)).then(d => d.exists() ? d.data().j : '').catch(() => { fotos.delete(id); return ''; })); return fotos.get(id); };
  const pinta = () => { for (const i of document.querySelectorAll('img[data-foto]:not([src])')) { if (i.dataset.va) continue; i.dataset.va = 1; trae(i.dataset.foto).then(u => { if (/^data:image\/jpeg;base64,/.test(u)) i.src = u; }); } };
  new MutationObserver(pinta).observe(document.body, { childList: true, subtree: true });
  window.NUBE = { codigo, salir() { guarda(''); location.reload(); } };
  window.nidoListo({ db, assets }); pinta();
}

arranca().catch(e => {
  console.error(e);
  vista(`<h1>No he podido abrir</h1><p id="mo"></p><button class="b p" id="re">Reintentar</button>`);
  document.getElementById('mo').textContent = motivo(e); document.getElementById('re').onclick = () => location.reload();
});
