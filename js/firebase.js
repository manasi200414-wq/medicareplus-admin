
  import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.0/firebase-app.js";
  import { getAuth } from "https://www.gstatic.com/firebasejs/10.7.0/firebase-auth.js";
  import { getFirestore } from "https://www.gstatic.com/firebasejs/10.7.0/firebase-firestore.js";

  const firebaseConfig = {
  apiKey: "AIzaSyBvbm11Q6kgQtLRKzVuwLlZV7f4jsoTppM",
  authDomain: "medicine-app-3d707.firebaseapp.com",
  projectId: "medicine-app-3d707",
  storageBucket: "medicine-app-3d707.firebasestorage.app",
  messagingSenderId: "20727440871",
  appId: "1:20727440871:web:7f4d99ae33bb1a00138942"
};

  export const app = initializeApp(firebaseConfig);
  export const auth = getAuth(app);
  export const db = getFirestore(app);
