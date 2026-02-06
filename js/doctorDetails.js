import { auth, db } from "./firebase.js";
import { onAuthStateChanged }
  from "https://www.gstatic.com/firebasejs/10.7.0/firebase-auth.js";
import {
  doc,
  getDoc,
  collection,
  query,
  where,
  getDocs
} from "https://www.gstatic.com/firebasejs/10.7.0/firebase-firestore.js";

// ---------------- GET DOCTOR ID ----------------
const doctorId = new URLSearchParams(window.location.search).get("doctorId");

if (!doctorId) {
  alert("Doctor ID missing");
  window.location.href = "doctors.html";
}

// ---------------- AUTH GUARD ----------------
onAuthStateChanged(auth, (user) => {
  if (!user) {
    window.location.href = "index.html";
    return;
  }

  loadDoctorInfo();
  loadPatients();
  loadCaregivers();
  setupButtons();
});

// ---------------- BUTTON NAVIGATION ----------------
function setupButtons() {
  const addPatientBtn = document.getElementById("addPatientBtn");
  const addCaregiverBtn = document.getElementById("addCaregiverBtn");

  if (addPatientBtn) {
    addPatientBtn.addEventListener("click", () => {
      window.location.href = `add-patient.html?doctorId=${doctorId}`;
    });
  }

  if (addCaregiverBtn) {
    addCaregiverBtn.addEventListener("click", () => {
      window.location.href = `add-caregiver.html?doctorId=${doctorId}`;
    });
  }
}

// ---------------- DOCTOR INFO ----------------
async function loadDoctorInfo() {
  const docRef = doc(db, "users", doctorId);
  const snap = await getDoc(docRef);

  if (!snap.exists()) {
    alert("Doctor not found");
    return;
  }

  const d = snap.data();

  const infoDiv = document.getElementById("doctorInfo");
  if (!infoDiv) return;

  infoDiv.innerHTML = `
    <p><b>Name:</b> ${d.name || "-"}</p>
    <p><b>Email:</b> ${d.email || "-"}</p>
    <p><b>Phone:</b> ${d.phone || "-"}</p>
    <p><b>Hospital:</b> ${d.hospital || "-"}</p>
    <p><b>Specialization:</b> ${d.specialization || "-"}</p>
  `;
}

// ---------------- PATIENTS ----------------
async function loadPatients() {
  const table = document.getElementById("patientsTable");
  if (!table) return;

  table.innerHTML = "";

  const q = query(
    collection(db, "patients"),
    where("doctorId", "==", doctorId)
  );

  const snap = await getDocs(q);

  if (snap.empty) {
    table.innerHTML = `<tr><td colspan="5">No patients</td></tr>`;
    return;
  }

  for (const docSnap of snap.docs) {
    const p = docSnap.data();
    let caregiverName = "-";

    if (p.caregiverId) {
      try {
        const caregiverRef = doc(db, "caregivers", p.caregiverId);
        const caregiverSnap = await getDoc(caregiverRef);

        if (caregiverSnap.exists()) {
          caregiverName = caregiverSnap.data().name || "-";
        }
      } catch (e) {
        console.error("Error fetching caregiver:", e);
      }
    }

    table.innerHTML += `
      <tr>
        <td>${p.name || "-"}</td>
        <td>${p.age ?? "-"}</td>
        <td>${p.gender || "-"}</td>
        <td>${p.phone || "-"}</td>
        <td>${caregiverName}</td>
      </tr>
    `;
  }
}

// ---------------- CAREGIVERS ----------------
async function loadCaregivers() {
  const table = document.getElementById("caregiversTable");
  if (!table) return;

  table.innerHTML = "";

  const q = query(
    collection(db, "caregivers"),
    where("doctorId", "==", doctorId)
  );

  const snap = await getDocs(q);

  if (snap.empty) {
    table.innerHTML = `<tr><td colspan="3">No caregivers</td></tr>`;
    return;
  }

  snap.forEach((docSnap) => {
    const c = docSnap.data();

    table.innerHTML += `
      <tr>
        <td>${c.name || "-"}</td>
        <td>${c.email || "-"}</td>
        <td>${c.phone || "-"}</td>
      </tr>
    `;
  });
}
