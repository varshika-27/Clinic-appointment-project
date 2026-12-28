const form = document.getElementById("appointment-form");

if (form) {

    const doctorId = sessionStorage.getItem("selectedDoctor");
    const selectedDate = sessionStorage.getItem("selectedDate");
    const selectedTime = sessionStorage.getItem("selectedTime");

    const doctor = getDoctors().find(d => String(d.id) === String(doctorId));

    const context = document.getElementById("selected-slot");

    if (doctor && selectedDate && selectedTime) {
        context.textContent =
            doctor.name + " | " + selectedDate +
            " | " + selectedTime + " | Fee ₹" + doctor.fee;
    } else {
        context.textContent =
            "Please select a doctor and available slot first.";
    }

    form.addEventListener("submit", function(event) {

        event.preventDefault();

        const name = document.getElementById("patient-name").value.trim();
        const age = Number(document.getElementById("age").value);
        const gender = document.getElementById("gender").value;
        const phone = document.getElementById("phone").value.trim();
        const email = document.getElementById("email").value.trim();
        const reason = document.getElementById("reason").value.trim();
       
        const message = document.getElementById("booking-message");

        function showError(text) {
            message.textContent = text;
            message.className = "error";
        }

        if (!doctor) {
            showError("Please select a doctor.");
            return;
        }

        if (!name || !Number.isInteger(age) || age < 0 || age > 120) {
            showError("Enter a valid name and age between 0 and 120.");
            return;
        }

        if (!["Male", "Female", "Other", "Prefer not to say"].includes(gender)) {
            showError("Please select a valid gender.");
            return;
        }

        if (!/^[6-9][0-9]{9}$/.test(phone)) {
            showError("Enter a valid 10-digit Indian phone number.");
            return;
        }

        if (
            email &&
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
        ) {
            showError("Enter a valid email address.");
            return;
        }

        if (reason.length < 10) {
            showError("Reason must contain at least 10 characters.");
            return;
        }

        if (!selectedDate || !selectedTime) {
            showError("Select an appointment slot first.");
            return;
        }

        const list = getAppointments();

        const duplicate = list.some(a =>
            a.patient.phone === phone &&
            a.date === selectedDate &&
            a.start === selectedTime &&
            a.status !== "cancelled"
        );

        if (duplicate) {
            showError("This phone number already has an appointment at this time.");
            return;
        }

        const available = slotsFor(doctor, selectedDate);

        const slot = available.find(s =>
            s.start === selectedTime
        );

        if (!slot || slot.status !== "available") {
            showError("This slot is no longer available. Select another slot.");
            return;
        }

        const count = list.filter(a =>
            a.doctorId === doctor.id &&
            a.date === selectedDate &&
            a.status !== "cancelled"
        ).length;

        if (count >= (doctor.maxPerDay || 40)) {
            showError("The doctor's daily booking limit has been reached.");
            return;
        }

        const token = doctor.deptId + "-" +
            String(count + 1).padStart(3, "0");

        const appointment = {
            id: "AP" + Date.now(),
            doctorId: doctor.id,
            date: selectedDate,
            start: selectedTime,
            end: slot.end,
            token: token,

            patient: {
                name,
                age,
                gender,
                phone,
                email,
                reason,
                
            },

            status: "booked",
            channel: "online",
            createdAt: Date.now()
        };

        list.push(appointment);

        saveData("appointments", list);

        sessionStorage.setItem(
            "lastAppointment",
            appointment.id
        );

        sessionStorage.setItem("patientPhone", phone);

        location.href = "confirmation.html";
    });
}
