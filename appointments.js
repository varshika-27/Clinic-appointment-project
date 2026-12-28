function getDoctor(id) {
    return getDoctors().find(
        d => String(d.id) === String(id)
    );
}
function createSlip(appointment) {
    const doctor = getDoctor(appointment.doctorId);
    const settings = getData("settings", defaultSettings);

    return `
        <div class="print-slip">
            <h2>${settings.clinicName}</h2>
            <p>${settings.address}</p>
            <p>Phone: ${settings.phone}</p>
            <hr>
            <h2>Appointment Slip</h2>
            <p><b>Token Number:</b> ${appointment.token}</p>
            <p><b>Patient:</b> ${appointment.patient.name}</p>
            <p><b>Age:</b> ${appointment.patient.age}</p>
            <p><b>Doctor:</b> ${doctor.name}</p>
            <p><b>Date:</b> ${appointment.date}</p>
            <p><b>Time:</b> ${appointment.start}</p>
            <p><b>Fee:</b> ₹${doctor.fee}</p>
            <p><b>Status:</b> ${appointment.status}</p>
            <hr>
            <p>Please arrive 10 minutes before your appointment.</p>
            <p>This slip is for appointment scheduling only.</p>
        </div>
    `;
}

function showConfirmation() {
    const container =
        document.getElementById("confirmation-details");

    if (!container) return;

    const id = sessionStorage.getItem("lastAppointment");

    const appointment = getAppointments().find(a => a.id === id);

    if (!appointment) {
        container.textContent = "No appointment confirmation found.";
        return;
    }

    container.innerHTML = createSlip(appointment);
}

function showPatientAppointments() {
    const form = document.getElementById("search-form");

    if (!form) return;

    const savedPhone = sessionStorage.getItem("patientPhone");

    if (savedPhone) {
        document.getElementById("search-phone").value = savedPhone;
    }

    function display(phone) {
        const container =
            document.getElementById("appointment-list");

        const list = getAppointments().filter(a =>
    a.patient &&
    String(a.patient.phone).trim() === String(phone).trim()
);

        container.innerHTML = "";

        if (!list.length) {
            container.textContent = "No appointments found.";
            return;
        }

        list.sort((a, b) =>
            (a.date + a.start).localeCompare(b.date + b.start)
        );

        list.forEach(appointment => {
            const card = document.createElement("div");
            card.className = "card";

            const doctor = getDoctor(appointment.doctorId);

            const heading = document.createElement("h3");
            heading.textContent = doctor
    ? doctor.name
    : "Doctor not found";

            const details = document.createElement("p");
            details.textContent =
                appointment.date + " at " +
                appointment.start + " | Token: " +
                appointment.token;

            const status = document.createElement("p");
            status.textContent = "Status: " + appointment.status;

            card.append(heading, details, status);

            if (
                appointment.status === "booked" ||
                appointment.status === "arrived"
            ) {
                const cancel = document.createElement("button");
                cancel.textContent = "Cancel Appointment";
                cancel.className = "danger";

                cancel.onclick = () => cancelAppointment(appointment.id);

                const reschedule = document.createElement("button");
                reschedule.textContent = "Reschedule";
                reschedule.className = "secondary";

                reschedule.onclick = () => {
                    sessionStorage.setItem("rescheduleId", appointment.id);
                    location.href =
                        "doctor-details.html?id=" + appointment.doctorId;
                };

                card.append(cancel, reschedule);
            }

            const print = document.createElement("button");
            print.textContent = "Print Slip";

            print.onclick = () => {
                const printArea = document.createElement("div");
                printArea.innerHTML = createSlip(appointment);

                document.body.appendChild(printArea);
                window.print();
                printArea.remove();
            };

            card.appendChild(print);
            container.appendChild(card);
        });
    }

    form.addEventListener("submit", event => {
        event.preventDefault();

        const phone =
            document.getElementById("search-phone").value.trim();

        if (!/^\d{10}$/.test(phone)) {
            alert("Enter a valid 10-digit phone number.");
            return;
        }

        sessionStorage.setItem("patientPhone", phone);
        display(phone);
    });

    if (savedPhone) {
        display(savedPhone);
    }
}

function cancelAppointment(id) {
    const list = getAppointments();
    const appointment = list.find(a => a.id === id);

    if (!appointment) return;

    const settings = getData("settings", defaultSettings);

    const appointmentTime = new Date(
        appointment.date + "T" + appointment.start
    );

    const remainingHours =
        (appointmentTime.getTime() - Date.now()) / 3600000;

    if (remainingHours < settings.cancelWindowHours) {
        alert(
            "Cancellation must be made at least " +
            settings.cancelWindowHours + " hours before the appointment."
        );
        return;
    }

    const reason = prompt("Enter cancellation reason:");

    if (reason === null || !reason.trim()) return;

    appointment.status = "cancelled";
    appointment.cancelReason = reason.trim();

    saveData("appointments", list);

    alert("Appointment cancelled successfully.");

    showPatientAppointments();
}

if (document.getElementById("confirmation-details")) {
    showConfirmation();
}

if (document.getElementById("search-form")) {
    showPatientAppointments();
}
