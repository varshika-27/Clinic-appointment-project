document.addEventListener("DOMContentLoaded", function () {

    const doctorList = document.getElementById("doctor-list");

    if (!doctorList) return;

    if (!window.Clinic) {
        doctorList.textContent = "Doctor data could not be loaded.";
        return;
    }

    const doctors = window.Clinic.getDoctors();

    const params = new URLSearchParams(window.location.search);
    const dept = params.get("dept");

    const filteredDoctors = dept
        ? doctors.filter(d => String(d.deptId) === dept)
        : doctors;

    doctorList.innerHTML = "";

    if (filteredDoctors.length === 0) {
        doctorList.textContent = "No doctors found.";
        return;
    }

    filteredDoctors.forEach(function (doctor) {

        const card = document.createElement("div");
        card.className = "doctor-card";

        card.innerHTML = `
            <div class="doctor-icon">👨‍⚕️</div>

            <h2>${doctor.name}</h2>
            <h3>${doctor.specialisation}</h3>

            <p><strong>Qualification:</strong>
                ${doctor.qualification}</p>

            <p><strong>Experience:</strong>
                ${doctor.experience} years</p>

            <p><strong>Languages:</strong>
                ${(doctor.languages || []).join(", ")}</p>

            <p><strong>Consultation Fee:</strong>
                ₹${doctor.fee}</p>

            <div class="doctor-skills">
                <h4>Specialisation & Skills</h4>
                <ul>
                    ${(doctor.skills || [])
                        .map(skill => `<li>${skill}</li>`)
                        .join("")}
                </ul>
            </div>

            <button class="btn book-doctor">
                Book Appointment
            </button>
        `;

        card.querySelector(".book-doctor")
            .addEventListener("click", function () {

                localStorage.setItem(
                    "selectedDoctorId", doctor.id
                );

                window.location.href = "doctor-details.html";
            });

        doctorList.appendChild(card);
    });
});