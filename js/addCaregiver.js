import { app, auth, db } from "./firebase.js";
import { onAuthStateChanged, getAuth, createUserWithEmailAndPassword }
  from "https://www.gstatic.com/firebasejs/10.7.0/firebase-auth.js";
import { doc, setDoc }
  from "https://www.gstatic.com/firebasejs/10.7.0/firebase-firestore.js";

const doctorId = new URLSearchParams(window.location.search).get("doctorId");

if (!doctorId) {
  alert("Doctor ID missing");
  window.location.href = "doctors.html";
}

onAuthStateChanged(auth, (user) => {
  if (!user) window.location.href = "index.html";
});

const msg = document.getElementById("msg");
const secondaryAuth = getAuth(app);

document.getElementById("caregiverForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const name = document.getElementById("name").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  try {
    const userCred = await createUserWithEmailAndPassword(
      secondaryAuth,
      email,
      password
    );

    const uid = userCred.user.uid;

    await setDoc(doc(db, "users", uid), {
      name,
      email,
      phone,
      role: "caregiver",
      doctorId,
      createdAt: new Date()
    });

    await setDoc(doc(db, "caregivers", uid), {
      name,
      email,
      phone,
      doctorId,
      createdAt: new Date()
    });

    msg.innerText = "Caregiver account created successfully ✅";

    setTimeout(() => {
      window.location.href = `doctor-details.html?doctorId=${doctorId}`;
    }, 1200);

  } catch (err) {
    console.error(err);
    msg.innerText = err.message;
  }
});
