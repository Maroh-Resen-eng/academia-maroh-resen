# Academia Maroh Rēsen · LösenOS 4.1.0 (Production Build)

Arquitectura modular limpia diseñada para operar en **GitHub Pages** (`maroh-resen-eng.github.io/academia-maroh-resen/`) y compilarse como **Android TWA (Trusted Web Activity)** sin cierres de sesión ni regresiones de navegación.

## Archivos Incluidos en este Paquete

1. `index.html`: Interfaz unificada (One UI 9 + HUD Symbian/Windows + Ajustes tipo WhatsApp).
2. `styles.css`: Sistema visual glassmorphism y fondo Cyber Grid con modo ahorro de batería.
3. `app.js`: Núcleo `LosenKernel` con:
   - **Parche #1 (Navegación Atrás):** Interceptor `popstate` + pila de vistas (`navStack`) para que el botón atrás de Android cierre modales o retroceda de pestaña sin cerrar la app.
   - **Parche #2 (Persistencia de Sesión):** Estado blindado en `localStorage` + `browserLocalPersistence` de Firebase para evitar cierres de sesión al recargar.
   - **Parche #3 (Google Sign-In):** Soporte híbrido (`signInWithPopup` en navegador y `signInWithRedirect` automático en Android TWA).
   - **Parche #4 (Foto de Perfil):** Editor `<canvas>` con zoom, desplazamiento X/Y y compresión JPEG antes de guardar.
   - **22 Módulos de Preparatoria + Tienda de Kōra + Red `@Red` + Mini Compilador HTML + Consola ClickMaster (7 toques en *Acerca de*, PIN `1994`).**
4. `firebase-bridge.js`: Conector listo para Firebase Auth y Cloud Firestore en tiempo real.
5. `sw.js`: Service Worker *Offline-First* para funcionamiento sin conexión a internet.
6. `manifest.json` y `.well-known/assetlinks.json`: Configuración PWA y verificación SHA-256 para Android TWA.

## Despliegue en 3 Pasos

1. **Subir a GitHub:** Sube todos los archivos de esta carpeta a la raíz de tu repositorio `academia-maroh-resen`.
2. **Conectar Firebase (Opcional para nube multiusuario):**
   - Crea un proyecto en [Firebase Console](https://console.firebase.google.com/).
   - Activa **Authentication -> Google** y añade `maroh-resen-eng.github.io` en *Dominios autorizados*.
   - Activa **Firestore Database** en modo producción.
   - Pega tu `firebaseConfig` al inicio de `firebase-bridge.js`.
3. **Android TWA:** Pega tu huella `SHA-256` en `.well-known/assetlinks.json` antes de generar el APK/AAB con Bubblewrap o PWABuilder.
