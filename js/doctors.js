import { auth, db } from "./firebase.js";
import { onAuthStateChanged } 
  from "https://www.gstatic.com/firebasejs/10.7.0/firebase-auth.js";
import { collection, query, where, getDocs } 
  from "https://www.gstatic.com/firebasejs/10.7.0/firebase-firestore.js";

// AUTH GUARD
onAuthStateChanged(auth, (user) => {
  if (!user) {
    window.location.href = "index.html";
    return;
  }

  loadDoctors();
});

async function loadDoctors() {
  const tableBody = document.getElementById("doctorsTable");
  tableBody.innerHTML = "";

  try {
    const q = query(
      collection(db, "users"),
      where("role", "==", "doctor")
    );

    const snapshot = await getDocs(q);

    if (snapshot.empty) {
      tableBody.innerHTML = `
        <tr>
          <td colspan="6">No doctors found</td>
        </tr>
      `;
      return;
    }

    snapshot.forEach((docSnap) => {
      const doctor = docSnap.data();
      const doctorId = docSnap.id;

      const row = document.createElement("tr");

      row.innerHTML = `
        <td>${doctor.name || "-"}</td>
        <td>${doctor.email || "-"}</td>
        <td>${doctor.phone || "-"}</td>
        <td>${doctor.hospital || "-"}</td>
        <td>${doctor.specialization || "-"}</td>
        <td>
          <button onclick="viewDoctor('${doctorId}')">
            View
          </button>
        </td>
      `;

      tableBody.appendChild(row);
    });

  } catch (error) {
    console.error("Error loading doctors:", error);
    tableBody.innerHTML = `
      <tr>
        <td colspan="6">Error loading doctors</td>
      </tr>
    `;
  }
}

// NAVIGATION TO DOCTOR DETAILS PAGE
window.viewDoctor = function (doctorId) {
  window.location.href = `doctor-details.html?doctorId=${doctorId}`;
};
