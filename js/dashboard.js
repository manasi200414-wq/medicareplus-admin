import { auth, db } from "./firebase.js";
import { onAuthStateChanged } 
  from "https://www.gstatic.com/firebasejs/10.7.0/firebase-auth.js";
import { collection, query, where, getDocs } 
  from "https://www.gstatic.com/firebasejs/10.7.0/firebase-firestore.js";
  import { signOut } 
  from "https://www.gstatic.com/firebasejs/10.7.0/firebase-auth.js";


// AUTH GUARD
onAuthStateChanged(auth, async (user) => {
  if (!user) {
    window.location.href = "index.html";
    return;
  }

  // Load counts only if logged in
  loadCounts();
});

async function loadCounts() {
  try {
    const doctorsQuery = query(
      collection(db, "users"),
      where("role", "==", "doctor")
    );

    const patientsQuery = query(
      collection(db, "users"),
      where("role", "==", "patient")
    );

    const caregiversQuery = query(
      collection(db, "users"),
      where("role", "==", "caregiver")
    );

    const [doctorsSnap, patientsSnap, caregiversSnap] = await Promise.all([
      getDocs(doctorsQuery),
      getDocs(patientsQuery),
      getDocs(caregiversQuery),
    ]);

    document.getElementById("doctorCount").innerText = doctorsSnap.size;
    document.getElementById("patientCount").innerText = patientsSnap.size;
    document.getElementById("caregiverCount").innerText = caregiversSnap.size;

  } catch (error) {
    console.error("Error loading dashboard counts:", error);
  }
}
// ---------------- LOGOUT ----------------
const logoutBtn = document.getElementById("logoutBtn");

if (logoutBtn) {
  logoutBtn.addEventListener("click", async () => {
    try {
      await signOut(auth);
      window.location.href = "index.html";
    } catch (err) {
      console.error("Logout failed:", err);
    }
  });
}
