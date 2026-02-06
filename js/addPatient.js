import { app, auth, db } from "./firebase.js";
import { onAuthStateChanged, getAuth, createUserWithEmailAndPassword }
  from "https://www.gstatic.com/firebasejs/10.7.0/firebase-auth.js";
import { doc, setDoc }
  from "https://www.gstatic.com/firebasejs/10.7.0/firebase-firestore.js";

// ---------------- GET DOCTOR ID ----------------
const doctorId = new URLSearchParams(window.location.search).get("doctorId");

if (!doctorId) {
  alert("Doctor ID missing");
  window.location.href = "doctors.html";
}

// ---------------- AUTH GUARD (ADMIN) ----------------
onAuthStateChanged(auth, (user) => {
  if (!user) window.location.href = "index.html";
});

const msg = document.getElementById("msg");

// 🔑 SECONDARY AUTH INSTANCE (CRITICAL)
const secondaryAuth = getAuth(app);
secondaryAuth.settings.appVerificationDisabledForTesting = true;

// ---------------- FORM SUBMIT ----------------
document.getElementById("patientForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const name = document.getElementById("name").value.trim();
  const age = Number(document.getElementById("age").value);
  const gender = document.getElementById("gender").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  if (!name || !email || !password) {
    msg.innerText = "Please fill all required fields";
    return;
  }

  try {
    // 1️⃣ CREATE AUTH USER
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
      role: "patient",
      doctorId,
      createdAt: new Date()
    });

    // 3️⃣ CREATE patients/{uid}
    await setDoc(doc(db, "patients", uid), {
      name,
      age,
      gender,
      phone,
      doctorId,
      caregiverId: null,
      createdAt: new Date()
    });

    msg.innerText = "Patient account created successfully ✅";

    // 4️⃣ Redirect back
    setTimeout(() => {
      window.location.href = `doctor-details.html?doctorId=${doctorId}`;
    }, 1200);

  } catch (err) {
    console.error(err);
    msg.innerText = err.message;
  }
});
