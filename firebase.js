// Firebase Configuration
const firebaseConfig = {
  apiKey: "AIzaSyBvCqn4qvBjsKo5Y5MFuxhhpWaMhG3K0Bs",
  authDomain: "listing-optimization-ai.firebaseapp.com",
  projectId: "listing-optimization-ai",
  storageBucket: "listing-optimization-ai.firebasestorage.app",
  messagingSenderId: "862327013170",
  appId: "1:862327013170:web:d2ab455a2a431c025ae12b",
  measurementId: "G-46XGQ4SMCG"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);

// Popup sign-in fails with these codes when the browser or an extension blocks
// the window; the customer cannot fix that from the page.
const POPUP_UNAVAILABLE_CODES = new Set([
  'auth/popup-blocked',
  'auth/operation-not-supported-in-this-environment'
]);

// Auth helpers
const Auth = {
  // Sign up with email and password
  async signup(email, password, name) {
    try {
      const userCredential = await firebase.auth().createUserWithEmailAndPassword(email, password);
      await userCredential.user.updateProfile({ displayName: name });
      await userCredential.user.sendEmailVerification();
      await firebase.auth().signOut();
      return { success: true, verificationRequired: true };
    } catch (error) {
      try { await firebase.auth().signOut(); } catch { /* No active session to clear. */ }
      return { success: false, error: error.message };
    }
  },

  // Login with email and password
  async login(email, password) {
    try {
      const userCredential = await firebase.auth().signInWithEmailAndPassword(email, password);
      const usesPassword = userCredential.user.providerData.some((provider) => provider.providerId === 'password');
      if (usesPassword && !userCredential.user.emailVerified) {
        try { await userCredential.user.sendEmailVerification(); } catch { /* Firebase may rate-limit repeat emails. */ }
        await firebase.auth().signOut();
        return { success: false, error: 'Verify your email before signing in. We sent a new link when allowed.' };
      }
      return { success: true, user: userCredential.user };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  // Google Sign In
  async signInWithGoogle() {
    const provider = new firebase.auth.GoogleAuthProvider();
    try {
      const userCredential = await firebase.auth().signInWithPopup(provider);
      return { success: true, user: userCredential.user };
    } catch (error) {
      if (!POPUP_UNAVAILABLE_CODES.has(error?.code)) {
        return { success: false, error: error.message };
      }
      // The browser refused the popup, so sign in with a full-page redirect
      // instead. That promise only settles when the redirect could not start.
      const failed = firebase.auth().signInWithRedirect(provider)
        .then(() => new Promise(() => {}), (redirectError) => redirectError.message);
      return { success: false, redirecting: true, failed };
    }
  },

  // Error from a Google redirect sign-in that returned to this page, if any.
  async redirectError() {
    try {
      await firebase.auth().getRedirectResult();
      return null;
    } catch (error) {
      return error.message;
    }
  },

  // Logout
  async logout() {
    try {
      await firebase.auth().signOut();
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  // Check if user is logged in
  isLoggedIn() {
    return firebase.auth().currentUser !== null;
  },

  // Get current user
  getUser() {
    const user = firebase.auth().currentUser;
    if (user) {
      return {
        uid: user.uid,
        email: user.email,
        name: user.displayName || user.email.split('@')[0]
      };
    }
    return null;
  },

  // Listen for auth state changes
  onAuthStateChanged(callback) {
    return firebase.auth().onAuthStateChanged(callback);
  }
};

// Make Auth globally available
window.Auth = Auth;
