import { auth, db } from "./firebase.js";
import { signInWithEmailAndPassword, onAuthStateChanged, signOut } 
  from "https://www.gstatic.com/firebasejs/10.7.0/firebase-auth.js";
import { doc, getDoc } 
  from "https://www.gstatic.com/firebasejs/10.7.0/firebase-firestore.js";

const loginBtn = document.getElementById("loginBtn");
const errorText = document.getElementById("error");

// LOGIN HANDLER
loginBtn.addEventListener("click", async () => {
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  errorText.innerText = "";

  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Fetch user role from Firestore
    const userDoc = await getDoc(doc(db, "users", user.uid));

    if (!userDoc.exists()) {
      throw new Error("User record not found");
    }

    const role = userDoc.data().role;

    if (role !== "admin") {
      await signOut(auth);
      throw new Error("Access denied: Admins only");
    }

    // SUCCESS
    window.location.href = "dashboard.html";

  } catch (error) {
    errorText.innerText = error.message;
  }
});

// AUTO REDIRECT IF ALREADY LOGGED IN
onAuthStateChanged(auth, async (user) => {
  if (user) {
    const userDoc = await getDoc(doc(db, "users", user.uid));
    if (userDoc.exists() && userDoc.data().role === "admin") {
      window.location.href = "dashboard.html";
    }
  }
});
