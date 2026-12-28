function toMinutes(time) {
    const [hours, minutes] = time.split(":").map(Number);
    return hours * 60 + minutes;
}

function fromMinutes(value) {
    const hours = Math.floor(value / 60);
    const minutes = value % 60;

    return String(hours).padStart(2, "0") + ":" +
        String(minutes).padStart(2, "0");
}

function slotsFor(doctor, date) {
    const dayNames = [
        "sun", "mon", "tue", "wed",
        "thu", "fri", "sat"
    ];

    const day = dayNames[
        new Date(date + "T12:00:00").getDay()
    ];

    if (doctor.leave && doctor.leave.includes(date)) {
        return [];
    }

    const windows = doctor.hours && doctor.hours[day]
        ? doctor.hours[day]
        : [];

    const appointments = window.Clinic.getAppointments();
    const blocks = window.Clinic.getData("blocks", []);

    const duration = Number(doctor.slotMinutes) || 15;
    const buffer = Number(doctor.bufferMinutes) || 0;

    const now = new Date();
    const isToday = date === window.Clinic.todayISO();

    const leadTime =
        now.getHours() * 60 + now.getMinutes() + 30;

    const result = [];

    windows.forEach(function (windowTime) {
        let current = toMinutes(windowTime[0]);
        const finish = toMinutes(windowTime[1]);

        while (current + duration <= finish) {
            const start = fromMinutes(current);
            const end = fromMinutes(current + duration);

            const booked = appointments.some(function (a) {
                if (
                    a.doctorId !== doctor.id ||
                    a.date !== date ||
                    String(a.status).toLowerCase() === "cancelled"
                ) {
                    return false;
                }

                const oldStart = toMinutes(a.start);
                const oldEnd = a.end
                    ? toMinutes(a.end)
                    : oldStart + duration;

                return (
                    current < oldEnd + buffer &&
                    current + duration + buffer > oldStart
                );
            });

            const blocked = blocks.some(function (b) {
                if (b.doctorId !== doctor.id || b.date !== date) {
                    return false;
                }

                return (
                    current < toMinutes(b.end) &&
                    current + duration > toMinutes(b.start)
                );
            });

            let status = "available";

            if (booked) {
                status = "booked";
            } else if (blocked) {
                status = "blocked";
            } else if (isToday && current <= leadTime) {
                status = "past";
            }

            result.push({
                start: start,
                end: end,
                status: status
            });

            current += duration + buffer;
        }
    });

    return result;
}
