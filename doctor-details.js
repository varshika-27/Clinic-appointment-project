document.addEventListener("DOMContentLoaded", function () {
    const details = document.getElementById("doctor-details");
    const dateInput = document.getElementById("appointment-date");
    const slotList = document.getElementById("slot-list");
    const message = document.getElementById("slot-message");

    if (!window.Clinic) {
        details.textContent = "Doctor data could not be loaded.";
        return;
    }

    const doctorId = localStorage.getItem("selectedDoctorId");

    const doctor = window.Clinic.getDoctors().find(
        d => d.id === doctorId
    );

    if (!doctor) {
        details.innerHTML = "<p>Doctor not found. Please select a doctor again.</p>";
        return;
    }

    details.innerHTML = `
        <h2>👨‍⚕️ ${doctor.name}</h2>
        <p><strong>Specialisation:</strong> ${doctor.specialisation}</p>
        <p><strong>Qualification:</strong> ${doctor.qualification}</p>
        <p><strong>Experience:</strong> ${doctor.experience} years</p>
        <p><strong>Languages:</strong> ${(doctor.languages || []).join(", ")}</p>
        <p><strong>Consultation Fee:</strong> ₹${doctor.fee}</p>
        <p><strong>Appointment Duration:</strong> ${doctor.slotMinutes} minutes</p>
    `;

    const today = window.Clinic.todayISO();

    dateInput.min = today;
    dateInput.value = today;

    function displaySlots() {
        const selectedDate = dateInput.value;

        slotList.innerHTML = "";
        message.textContent = "";

        if (!selectedDate) {
            slotList.innerHTML = "<p>Please choose an appointment date.</p>";
            return;
        }

        if (selectedDate < today) {
            slotList.innerHTML = "<p>Please select today or a future date.</p>";
            return;
        }

        const slots = slotsFor(doctor, selectedDate);

        if (slots.length === 0) {
            slotList.innerHTML = "<p>No consulting hours available on this date.</p>";
            return;
        }

        slots.forEach(function (slot) {
            const button = document.createElement("button");

            button.type = "button";
            button.textContent = slot.start;
            button.className = "slot " + slot.status;

            if (slot.status !== "available") {
                button.disabled = true;
                button.title = slot.status;
            }

            button.addEventListener("click", function () {
                document.querySelectorAll(".slot.selected")
                    .forEach(item => item.classList.remove("selected"));

                button.classList.add("selected");

               sessionStorage.setItem("selectedDoctor", doctor.id);
sessionStorage.setItem("selectedDate", selectedDate);
sessionStorage.setItem("selectedTime", slot.start);

location.href = "appointment.html";
                message.textContent =
                    "Selected: " + selectedDate + " at " + slot.start +
                    ". Continue to the appointment page to book.";

                setTimeout(function () {
                    window.location.href = "appointment.html";
                }, 700);
            });

            slotList.appendChild(button);
        });
    }

    dateInput.addEventListener("change", displaySlots);

    displaySlots();
});
