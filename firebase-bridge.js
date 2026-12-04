/* LösenOS 4.1.0 - Firebase Production Bridge (Auth + Firestore Real-Time + Offline Persistence) */
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import {
  getAuth,
  setPersistence,
  browserLocalPersistence,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  onAuthStateChanged,
  signOut
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import {
  getFirestore,
  enableIndexedDbPersistence,
  collection,
  doc,
  setDoc,
  getDoc,
  addDoc,
  query,
  orderBy,
  limit,
  onSnapshot,
  serverTimestamp
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

// CONFIGURACIÓN DE FIREBASE: Pega aquí tus credenciales reales de Firebase Console
const FIREBASE_CONFIG = {
  apiKey: "",
  authDomain: "",
  projectId: "",
  storageBucket: "",
  messagingSenderId: "",
  appId: ""
};

const isConfigured = Boolean(FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.projectId);

let app = null;
let auth = null;
let db = null;
let unsubscribeFeed = null;

export const FirebaseBridge = {
  isCloudReady: false,

  async init(onUserChange, onFeedUpdate, onStatusChange) {
    if (!isConfigured) {
      this.isCloudReady = false;
      onStatusChange({
        mode: 'LOCAL_KERNEL',
        label: 'Modo Kernel Local (Offline-First)',
        detail: 'Firebase pendiente de credenciales en firebase-bridge.js'
      });
      return false;
    }

    try {
      app = initializeApp(FIREBASE_CONFIG);
      auth = getAuth(app);
      db = getFirestore(app);

      // PARCHE #2: Persistencia local estricta para evitar cierre de sesión al recargar
      await setPersistence(auth, browserLocalPersistence);

      // Persistencia offline de Firestore
      try {
        await enableIndexedDbPersistence(db);
      } catch (err) {
        console.warn('[LösenOS] Persistencia multi-pestaña:', err.code);
      }

      // Capturar resultado si volvió de signInWithRedirect (Android TWA)
      try {
        const redirectRes = await getRedirectResult(auth);
        if (redirectRes && redirectRes.user) {
          await this.syncUserProfile(redirectRes.user);
        }
      } catch (redirErr) {
        console.warn('[LösenOS] Redirect check:', redirErr.message);
      }

      onAuthStateChanged(auth, async (user) => {
        if (user) {
          const cloudProfile = await this.syncUserProfile(user);
          onUserChange(cloudProfile);
        } else {
          onUserChange(null);
        }
      });

      // Listener en tiempo real para @Red
      const q = query(collection(db, 'red_posts'), orderBy('createdAt', 'desc'), limit(40));
      unsubscribeFeed = onSnapshot(q, (snapshot) => {
        const posts = [];
        snapshot.forEach((docSnap) => {
          posts.push({ id: docSnap.id, ...docSnap.data() });
        });
        onFeedUpdate(posts);
      });

      this.isCloudReady = true;
      onStatusChange({
        mode: 'CLOUD_SYNC',
        label: 'Nube Sincronizada (Firebase Active)',
        detail: 'Auth Persistente + Firestore Real-Time'
      });
      return true;
    } catch (error) {
      console.error('[LösenOS] Error inicializando Firebase:', error);
      this.isCloudReady = false;
      onStatusChange({
        mode: 'FALLBACK_LOCAL',
        label: 'Fallback Local Activo',
        detail: error.message
      });
      return false;
    }
  },

  // PARCHE #3: Google Sign-In compatible con Web y Android TWA
  async loginWithGoogle() {
    if (!this.isCloudReady || !auth) {
      throw new Error('CLOUD_NOT_CONFIGURED');
    }
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });

    const isStandaloneTWA =
      window.matchMedia('(display-mode: standalone)').matches ||
      /Android/i.test(navigator.userAgent);

    try {
      if (isStandaloneTWA) {
        await signInWithRedirect(auth, provider);
        return null;
      } else {
        const result = await signInWithPopup(auth, provider);
        return await this.syncUserProfile(result.user);
      }
    } catch (err) {
      if (err.code === 'auth/popup-blocked' || err.code === 'auth/operation-not-supported-in-this-environment') {
        await signInWithRedirect(auth, provider);
        return null;
      }
      throw err;
    }
  },

  async syncUserProfile(firebaseUser) {
    if (!db || !firebaseUser) return null;
    const userRef = doc(db, 'users', firebaseUser.uid);
    const snap = await getDoc(userRef);
    const baseData = {
      uid: firebaseUser.uid,
      name: firebaseUser.displayName || 'Usuario LösenOS',
      email: firebaseUser.email || '',
      photoURL: firebaseUser.photoURL || '',
      lastSeen: serverTimestamp()
    };

    if (!snap.exists()) {
      await setDoc(userRef, {
        ...baseData,
        xp: 120,
        coins: 250,
        koraStage: 'Huevo Cibernético',
        koraOutfit: 'Base Neón',
        completedModules: []
      });
      return { ...baseData, xp: 120, coins: 250, koraStage: 'Huevo Cibernético', koraOutfit: 'Base Neón', completedModules: [] };
    } else {
      await setDoc(userRef, baseData, { merge: true });
      return { ...snap.data(), ...baseData };
    }
  },

  async saveUserState(uid, partialState) {
    if (!this.isCloudReady || !db || !uid) return;
    const userRef = doc(db, 'users', uid);
    await setDoc(userRef, { ...partialState, updatedAt: serverTimestamp() }, { merge: true });
  },

  async publishPost(author, content, tag = 'General') {
    if (!this.isCloudReady || !db) return false;
    await addDoc(collection(db, 'red_posts'), {
      authorName: author.name,
      authorAvatar: author.photoURL || '',
      content,
      tag,
      createdAt: serverTimestamp()
    });
    return true;
  },

  async logout() {
    if (unsubscribeFeed) unsubscribeFeed();
    if (auth) await signOut(auth);
  }
};
