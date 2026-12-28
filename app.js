const Clinic = (() => {
    const KEYS = {
        departments: "clinic:departments",
        doctors: "clinic:doctors",
        appointments: "clinic:appointments",
        settings: "clinic:settings",
        blocks: "clinic:blocks"
    };
    const seed = window.CAREPLUS_SEED;
    function read(key, fallback) {
        try {
            const value = localStorage.getItem(key);
            return value ? JSON.parse(value) : fallback;
        } catch {
            return fallback;
        }
    }
    function write(key, value) {
        localStorage.setItem(key, JSON.stringify(value));
    }
    function todayISO() {
        const d = new Date();
        const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
        return local.toISOString().slice(0, 10);
    }
    function dateISO(date) {
        const d = new Date(date);
        const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
        return local.toISOString().slice(0, 10);
    }

    function toMin(time) {
        const [h, m] = time.split(":").map(Number);
        return h * 60 + m;
    }

    function fromMin(value) {
        return String(Math.floor(value / 60)).padStart(2, "0") +
            ":" + String(value % 60).padStart(2, "0");
    }

    function dayKey(date) {
        const day = new Date(date + "T12:00:00").getDay();
        return ["sun", "mon", "tue", "wed", "thu", "fri", "sat"][day];
    }

    function getDepartments() {
        return read(KEYS.departments, []);
    }

    function getDoctors() {
        return read(KEYS.doctors, []);
    }

    function getAppointments() {
        return read(KEYS.appointments, []);
    }

    function getSettings() {
        return read(KEYS.settings, seed.settings);
    }

    function getBlocks() {
        return read(KEYS.blocks, []);
    }

    function saveAppointments(items) {
        write(KEYS.appointments, items);
    }

    function initialise() {
        if (!localStorage.getItem(KEYS.departments)) {
            write(KEYS.departments, seed.departments);
        }

        if (!localStorage.getItem(KEYS.doctors)) {
            write(KEYS.doctors, seed.doctors);
        }

        if (!localStorage.getItem(KEYS.settings)) {
            write(KEYS.settings, seed.settings);
        }

        if (!localStorage.getItem(KEYS.blocks)) {
            write(KEYS.blocks, []);
        }

        if (!localStorage.getItem(KEYS.appointments)) {
            const doctors = getDoctors();
            const appointments = [];
            const now = new Date();
            for (let offset = -10; offset <= 10; offset++) {
                const date = new Date(now);
                date.setDate(now.getDate() + offset);
                const iso = dateISO(date);

                doctors.forEach((doctor, doctorIndex) => {
                    const windows = doctor.hours[dayKey(iso)] || [];
                    if (!windows.length) return;

                    windows.forEach((window, windowIndex) => {
                        const start = toMin(window[0]);
                        const end = toMin(window[1]);
                        const step = doctor.slotMinutes + doctor.bufferMinutes;

                        for (let current = start; current + doctor.slotMinutes <= end; current += step) {
                            if ((current + doctorIndex * 3 + offset + windowIndex) % 5 !== 0) continue;

                            const startTime = fromMin(current);
                            const endTime = fromMin(current + doctor.slotMinutes);

                            const isPast = iso < todayISO() ||
                                (iso === todayISO() && current < now.getHours() * 60 + now.getMinutes());

                            appointments.push({
                                id: "SEED-" + doctor.id + "-" + iso + "-" + startTime,
                                doctorId: doctor.id,
                                date: iso,
                                start: startTime,
                                end: endTime,
                                token: "",
                                patient: {
                                    name: "Sample Patient",
                                    age: 25,
                                    gender: "Not specified",
                                    phone: "9000000000",
                                    email: "",
                                    reason: "Routine consultation",
                                    existing: false
                                },
                                status: isPast ? "completed" : "booked",
                                channel: "online",
                                createdAt: Date.now(),
                                arrivedAt: null,
                                notes: ""
                            });
                        }
                    });
                });
            }
            const grouped = {};
            appointments.forEach(item => {
                const doctor = doctors.find(d => d.id === item.doctorId);
                const key = item.doctorId + "-" + item.date;
                grouped[key] = (grouped[key] || 0) + 1;
                item.token = doctor.deptId + "-" + String(grouped[key]).padStart(3, "0");
            });

            write(KEYS.appointments, appointments);
        }
    }
    function isBlocked(doctorId, date, start, end) {
        return getBlocks().some(block => {
            if (block.date !== date) return false;
            if (block.doctorId !== doctorId && block.doctorId !== "ALL") return false;
            return toMin(start) < toMin(block.end) &&
                toMin(end) > toMin(block.start);
        });
    }

    function slotsFor(doctor, date, appointments = getAppointments()) {
        if (!doctor || doctor.leave?.includes(date)) return [];

        const settings = getSettings();
        const windows = doctor.hours[dayKey(date)] || [];
        const duration = Number(doctor.slotMinutes || settings.slotMinutes);
        const buffer = Number(doctor.bufferMinutes ?? settings.bufferMinutes);
        const step = duration + buffer;

        const now = new Date();
        const isToday = date === todayISO();
        const output = [];

        windows.forEach(([from, to]) => {
            let current = toMin(from);
            const finish = toMin(to);

            while (current + duration <= finish) {
                const start = fromMin(current);
                const end = fromMin(current + duration);

                const matching = appointments.filter(a =>
                    a.doctorId === doctor.id &&
                    a.date === date &&
                    a.status !== "cancelled"
                );

                const occupied = matching.some(a => {
                    const appointmentDoctor = doctor;
                    const existingStart = toMin(a.start);
                    const existingEnd = toMin(a.end);
                    const gap = Number(appointmentDoctor.bufferMinutes ?? settings.bufferMinutes);
                    return current < existingEnd + gap &&
                        current + duration + gap > existingStart;
                });
                const past = date < todayISO() ||
    (isToday && current <= now.getHours() * 60 +
    now.getMinutes() + Number(settings.leadTimeMinutes || 30));
                

                const blocked = isBlocked(doctor.id, date, start, end);

                let status = "available";
                if (occupied) status = "booked";
                else if (blocked) status = "blocked";
                else if (past) status = "past";

                output.push({ start, end, status });
                current += step;
            }
        });

        return output;
    }

    function nextToken(doctorId, date) {
        const doctor = getDoctors().find(d => d.id === doctorId);
        if (!doctor) throw new Error("Doctor not found.");

        const prefix = doctor.deptId;
        const count = getAppointments().filter(a =>
            a.doctorId === doctorId &&
            a.date === date &&
            a.status !== "cancelled"
        ).length + 1;

        return prefix + "-" + String(count).padStart(3, "0");
    }

    function validatePatient(patient) {
        if (!patient.name || patient.name.trim().length < 2) {
            throw new Error("Please enter a valid patient name.");
        }

        const age = Number(patient.age);
        if (!Number.isInteger(age) || age < 0 || age > 120) {
            throw new Error("Age must be between 0 and 120.");
        }

        if (!patient.gender) {
            throw new Error("Please select gender.");
        }

        if (!/^\d{10}$/.test(patient.phone)) {
            throw new Error("Enter a valid 10-digit phone number.");
        }

        if (patient.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(patient.email)) {
            throw new Error("Enter a valid email address.");
        }

        if (!patient.reason || patient.reason.trim().length < 10) {
            throw new Error("Reason for visit must contain at least 10 characters.");
        }
    }

    function book(appointment) {
        const doctors = getDoctors();
        const doctor = doctors.find(d => d.id === appointment.doctorId);

        if (!doctor) throw new Error("Please select a valid doctor.");

        validatePatient(appointment.patient);

        const appointments = getAppointments();

        const duplicate = appointments.some(a =>
            a.patient?.phone === appointment.patient.phone &&
            a.date === appointment.date &&
            a.start === appointment.start &&
            a.status !== "cancelled"
        );

        if (duplicate) {
            throw new Error("This phone number already has an appointment at this time.");
        }

        const available = slotsFor(doctor, appointment.date, appointments)
            .some(slot => slot.start === appointment.start && slot.status === "available");

        if (!available) {
            throw new Error("This slot is no longer available. Please choose another slot.");
        }

        const token = nextToken(doctor.id, appointment.date);

        const newAppointment = {
            id: "APT-" + Date.now() + "-" + Math.floor(Math.random() * 1000),
            doctorId: doctor.id,
            date: appointment.date,
            start: appointment.start,
            end: fromMin(toMin(appointment.start) + doctor.slotMinutes),
            token,
            patient: {
                name: appointment.patient.name.trim(),
                age: Number(appointment.patient.age),
                gender: appointment.patient.gender,
                phone: appointment.patient.phone,
                email: appointment.patient.email || "",
                reason: appointment.patient.reason.trim(),
                existing: Boolean(appointment.patient.existing)
            },
            status: "booked",
            channel: appointment.channel || "online",
            createdAt: Date.now(),
            arrivedAt: null,
            notes: ""
        };

        appointments.push(newAppointment);
        saveAppointments(appointments);

        return newAppointment;
    }

    function reschedule(id, newDate, newStart) {
        const appointments = getAppointments();
        const appointment = appointments.find(a => a.id === id);

        if (!appointment || appointment.status === "cancelled") {
            throw new Error("Appointment not found.");
        }

        const doctor = getDoctors().find(d => d.id === appointment.doctorId);
        const otherAppointments = appointments.filter(a => a.id !== id);

        const available = slotsFor(doctor, newDate, otherAppointments)
            .some(s => s.start === newStart && s.status === "available");

        if (!available) {
            throw new Error("The selected slot is not available.");
        }

        appointment.date = newDate;
        appointment.start = newStart;
        appointment.end = fromMin(toMin(newStart) + doctor.slotMinutes);
        appointment.token = nextToken(doctor.id, newDate);

        saveAppointments(appointments);
        return appointment;
    }

    function cancel(id, reason) {
        const appointments = getAppointments();
        const appointment = appointments.find(a => a.id === id);

        if (!appointment || appointment.status === "cancelled") {
            throw new Error("Appointment not found.");
        }

        const settings = getSettings();
        const appointmentTime = new Date(appointment.date + "T" + appointment.start + ":00");
        const hoursLeft = (appointmentTime.getTime() - Date.now()) / 3600000;

        if (hoursLeft < Number(settings.cancelWindowHours)) {
            throw new Error("Cancellation is allowed only before the configured cancellation window.");
        }

        appointment.status = "cancelled";
        appointment.cancellationReason = reason || "Not specified";
        appointment.cancelledAt = Date.now();

        saveAppointments(appointments);
        return appointment;
    }

    function updateStatus(id, status) {
        const allowed = ["booked", "arrived", "in-consult", "completed", "no-show", "cancelled"];
        if (!allowed.includes(status)) throw new Error("Invalid appointment status.");

        const appointments = getAppointments();
        const appointment = appointments.find(a => a.id === id);
        if (!appointment) throw new Error("Appointment not found.");

        appointment.status = status;

        if (status === "arrived") {
            appointment.arrivedAt = Date.now();
        }

        if (status === "in-consult") {
            appointment.consultationStartedAt = Date.now();
        }

        if (status === "completed" && appointment.consultationStartedAt) {
            appointment.consultationDurationMinutes = Math.round(
                (Date.now() - appointment.consultationStartedAt) / 60000
            );
        }

        saveAppointments(appointments);
        return appointment;
    }

    function addBlock(block) {
        if (!block.date || !block.start || !block.end) {
            throw new Error("Enter a date, start time and end time.");
        }

        if (toMin(block.end) <= toMin(block.start)) {
            throw new Error("End time must be after start time.");
        }

        const blocks = getBlocks();
        blocks.push({
            id: "BLK-" + Date.now(),
            doctorId: block.doctorId || "ALL",
            date: block.date,
            start: block.start,
            end: block.end,
            reason: block.reason || "Break"
        });

        write(KEYS.blocks, blocks);
    }

    function saveSettings(settings) {
        write(KEYS.settings, { ...getSettings(), ...settings });
    }

    function getDoctor(id) {
        return getDoctors().find(d => d.id === id);
    }

    function formatDate(date) {
        return new Date(date + "T12:00:00").toLocaleDateString("en-IN", {
            day: "2-digit", month: "short", year: "numeric"
        });
    }

    initialise();

    return {
        KEYS, todayISO, toMin, fromMin, getDepartments, getDoctors,
        getAppointments, getSettings, getBlocks, saveAppointments,
        slotsFor, book, reschedule, cancel, updateStatus, addBlock,
        saveSettings, getDoctor, formatDate, validatePatient
    };
})();

window.Clinic = Clinic;
