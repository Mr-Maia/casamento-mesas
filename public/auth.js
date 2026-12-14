// Autenticação partilhada pela app (porta de entrada) e pelas páginas: Firebase Auth, com conta Google ou como convidado.
import { initializeApp, getApps } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import {
  getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect, signInAnonymously, signOut,
} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';

export const firebaseConfig = {
  apiKey: 'AIzaSyAxo0aLpfqn1OB1IN24Xs7Vh8KYg6RMURc',
  authDomain: 'casamento-mesas-b2w5aw.firebaseapp.com',
  projectId: 'casamento-mesas-b2w5aw',
  appId: '1:828050989204:web:62f59f8822659d1dd31481',
};

// Quem pode editar. É o que decide o que a interface mostra; quem manda de verdade são as regras do Firestore
// (firestore.rules), que têm a mesma lista: se mudar aqui, mudar lá.
export const EDITORS = ['mr.joaomaia@gmail.com', 'carolinaatpeixinho@gmail.com'];

export const app = getApps()[0] || initializeApp(firebaseConfig);
export const auth = getAuth(app);

/* conta Google com o email verificado e na lista de editores; convidados (anónimos) nunca editam */
export const isEditor = (u) => !!u && !u.isAnonymous && u.emailVerified === true && EDITORS.includes((u.email || '').toLowerCase());

export async function currentUser() {
  await auth.authStateReady();
  return auth.currentUser;
}

export async function signInGoogle() {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  try {
    return await signInWithPopup(auth, provider);
  } catch (e) {
    // alguns browsers de telemóvel bloqueiam janelas: nesse caso, redireciona
    if (e.code === 'auth/popup-blocked' || e.code === 'auth/operation-not-supported-in-this-environment') {
      return signInWithRedirect(auth, provider);
    }
    throw e;
  }
}
export const signInGuest = () => signInAnonymously(auth);
export const logOut = () => signOut(auth);

// mensagens em português para os erros mais prováveis
export function authMessage(e) {
  switch (e && e.code) {
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request': return '';
    case 'auth/operation-not-allowed': return 'O início de sessão com Google ainda não está ativado no Firebase.';
    case 'auth/admin-restricted-operation': return 'O acesso de convidado ainda não está ativado no Firebase.';
    case 'auth/unauthorized-domain': return 'Este endereço ainda não está autorizado no Firebase (Authentication › Definições › Domínios autorizados).';
    case 'auth/network-request-failed': return 'Sem ligação. Verifique a internet e tente outra vez.';
    default: return 'Não foi possível entrar' + (e && e.code ? ` (${e.code})` : '') + '.';
  }
}
