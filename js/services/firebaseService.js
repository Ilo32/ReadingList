const config = {
    apiKey: "AIzaSyB32vmojndrcAS7Eng14hJKVjHhRAFfePI",
    authDomain: "js2-mark.firebaseapp.com",
    databaseURL: "https://js2-mark-default-rtdb.europe-west1.firebasedatabase.app",
    projectId: "js2-mark",
    storageBucket: "js2-mark.firebasestorage.app",
    messagingSenderId: "3302201290",
    appId: "1:3302201290:web:8f4a5557cd513965112133",
    measurementId: "G-QKL9PFFXVS"
}

export function initFirebase() {
  if (!window.firebase) throw new Error('Firebase SDK not loaded')

  if (!window.firebase.apps || window.firebase.apps.length === 0) {
    window.firebase.initializeApp(config)
  }
  return true
}