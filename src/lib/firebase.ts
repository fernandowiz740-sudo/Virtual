import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  signInWithPopup,
  GoogleAuthProvider,
  sendPasswordResetEmail,
  updateProfile,
  User as FirebaseUser,
  Auth
} from 'firebase/auth';

// Configuration provided by the user
export const firebaseConfig = {
  apiKey: "AIzaSyCxb3wg_VcwUXcUiVSF9zRU-D4nQtlR1b0",
  authDomain: "ctia-f6eea.firebaseapp.com",
  databaseURL: "https://ctia-f6eea-default-rtdb.firebaseio.com",
  projectId: "ctia-f6eea",
  storageBucket: "ctia-f6eea.appspot.com",
  messagingSenderId: "101127036846",
  appId: "1:101127036846:web:851f61a7d8eaa3daa5323f",
  measurementId: "G-TJ8HRBSFCS"
};

let app: FirebaseApp;
let auth: Auth;

try {
  app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
  auth = getAuth(app);
} catch (error) {
  console.warn('Firebase initialization error, will use fallback client auth:', error);
  // Re-attempt standard init
  app = initializeApp(firebaseConfig, 'primary-app');
  auth = getAuth(app);
}

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export { app, auth, googleProvider };
export { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  signInWithPopup,
  sendPasswordResetEmail,
  updateProfile
};
export type { FirebaseUser };

/**
 * Translates Firebase Auth error codes to user-friendly Portuguese messages
 */
export function getFirebaseErrorMessage(errorCode: string): string {
  switch (errorCode) {
    case 'auth/invalid-email':
      return 'O endereço de e-mail inserido é inválido.';
    case 'auth/user-disabled':
      return 'Esta conta de usuário foi desativada.';
    case 'auth/user-not-found':
      return 'Nenhum usuário encontrado com este e-mail.';
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Senha incorreta ou credenciais inválidas.';
    case 'auth/email-already-in-use':
      return 'Este e-mail já está cadastrado. Tente fazer login.';
    case 'auth/weak-password':
      return 'A senha é muito fraca. Escolha uma senha com pelo menos 6 caracteres.';
    case 'auth/popup-closed-by-user':
      return 'A janela de autenticação do Google foi fechada.';
    case 'auth/popup-blocked':
      return 'O pop-up de login foi bloqueado pelo navegador.';
    case 'auth/network-request-failed':
      return 'Erro de conexão com a rede. Verifique sua internet.';
    case 'auth/too-many-requests':
      return 'Muitas tentativas sem sucesso. Tente novamente mais tarde.';
    case 'auth/operation-not-allowed':
      return 'Método de autenticação não habilitado no console do Firebase.';
    default:
      return 'Ocorreu um erro na autenticação. Tente novamente.';
  }
}
