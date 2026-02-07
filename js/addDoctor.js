import { app, auth, db } from "./firebase.js";
import {
  onAuthStateChanged,
  getAuth,
  createUserWithEmailAndPassword
} from "https://www.gstatic.com/firebasejs/10.7.0/firebase-auth.js";
import {
  doc,
  setDoc
} from "https://www.gstatic.com/firebasejs/10.7.0/firebase-firestore.js";

// ---------------- AUTH GUARD (ADMIN) ----------------
onAuthStateChanged(auth, (user) => {
  if (!user) {
    window.location.href = "index.html";
  }
});

const msg = document.getElementById("msg");

// 🔑 SECONDARY AUTH INSTANCE
const secondaryAuth = getAuth(app);

// ---------------- FORM SUBMIT ----------------
document.getElementById("doctorForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  const phone = document.getElementById("phone").value.trim();
  const hospital = document.getElementById("hospital").value.trim();
  const specialization = document.getElementById("specialization").value.trim();
  const registrationNumber =
    document.getElementById("registrationNumber").value.trim();

  if (!name || !email || !password) {
    msg.innerText = "Please fill all required fields";
    return;
  }

  try {
    // 1️⃣ CREATE AUTH ACCOUNT
    const userCred = await createUserWithEmailAndPassword(
      secondaryAuth,
      email,
      password
    );

    const uid = userCred.user.uid;

    // 2️⃣ CREATE users/{uid}
    await setDoc(doc(db, "users", uid), {
      name,
      email,
      phone,
      hospital,
      specialization,
      registrationNumber,
      role: "doctor",
      createdAt: new Date(),
      updatedAt: new Date()
    });

    msg.innerText = "Doctor account created successfully ✅";

    setTimeout(() => {
      window.location.href = "doctors.html";
    }, 1200);

  } catch (err) {
    console.error(err);
    msg.innerText = err.message;
  }
});
