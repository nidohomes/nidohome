# Nido

App de casa compartida: mayordomo, domótica, jardín, cocina y duelo de tareas.

## 1. Firebase (base de datos)
1. Entra en https://console.firebase.google.com y crea un proyecto llamado `nido`. No hace falta Google Analytics ni tarjeta.
2. **Authentication** > Comenzar > Método de acceso > activa **Anónimo**.
3. **Firestore Database** > Crear base de datos > edición Standard > ubicación europea (por ejemplo `europe-southwest1`, Madrid) > **modo de producción**.
4. En Firestore, pestaña **Reglas**: borra lo que haya, pega el contenido de `firestore.rules` y pulsa **Publicar**.
5. **Configuración del proyecto** (rueda dentada) > Tus apps > icono web `</>` > ponle nombre y regístrala. Copia el bloque `const firebaseConfig = { ... };`.

## 2. GitHub (la web)
1. Crea un repositorio **público** llamado `nido`.
2. **Add file > Upload files**: sube todos los archivos de esta carpeta, sueltos y no dentro del zip. Pulsa **Commit changes**.
3. Abre `firebase-config.js`, pulsa el lápiz, sustituye el bloque por el tuyo y guarda.
4. **Settings > Pages** > Deploy from a branch > `main` y `/ (root)` > **Save**.
5. En unos minutos estará en `https://TU-USUARIO.github.io/nido/`.

No subas nunca aquí copias de vuestros datos: el repositorio es público.

## 3. En los móviles
1. Abre la dirección y añádela a la pantalla de inicio (iPhone: Safari > Compartir; Android: Chrome > menú > Instalar).
2. Abre Nido **desde el icono**. En el primer móvil, crea el nido. En el otro, escribe el código.
3. Cuando el nido esté creado, cambia en las reglas la línea `allow create` de `/nidos/{nido}` por `allow create: if false;` y vuelve a publicar. Así nadie más podrá crear nidos en tu proyecto.
