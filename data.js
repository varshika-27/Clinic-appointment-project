const departments = [
    { id: "GM", name: "General Medicine" },
    { id: "PED", name: "Paediatrics" },
    { id: "ORT", name: "Orthopaedics" },
    { id: "DER", name: "Dermatology" },
    { id: "ENT", name: "ENT" }
];

const doctors = [
    {
        id: "D1", deptId: "GM",
        name: "Dr. Meera Krishnan",
        specialisation: "General Medicine",
        qualification: "MBBS, MD",
        experience: 12,
        languages: ["Tamil", "English"],
        fee: 500,
        skills: ["General Health", "Fever", "Diabetes"],
        slotMinutes: 15, bufferMinutes: 5,
        hours: {
            mon: [["10:00", "13:00"], ["17:00", "20:00"]],
            wed: [["10:00", "13:00"], ["17:00", "20:00"]],
            fri: [["10:00", "13:00"], ["17:00", "20:00"]]
        }
    },
    {
        id: "D2", deptId: "GM",
        name: "Dr. Arjun Raman",
        specialisation: "General Medicine",
        qualification: "MBBS, DNB",
        experience: 9,
        languages: ["Tamil", "English", "Hindi"],
        fee: 400,
        skills: ["General Health", "Blood Pressure", "Preventive Care"],
        slotMinutes: 20, bufferMinutes: 5,
        hours: {
            tue: [["10:00", "13:00"]],
            thu: [["10:00", "13:00"]],
            sat: [["10:00", "13:00"]]
        }
    },
    {
        id: "D3", deptId: "PED",
        name: "Dr. Nisha Kumar",
        specialisation: "Paediatrics",
        qualification: "MBBS, MD Paediatrics",
        experience: 10,
        languages: ["Tamil", "English"],
        fee: 450,
        skills: ["Child Health", "Newborn Care", "Vaccination"],
        slotMinutes: 15, bufferMinutes: 5,
        hours: {
            mon: [["09:00", "12:00"]],
            tue: [["09:00", "12:00"]],
            thu: [["16:00", "19:00"]],
            sat: [["09:00", "12:00"]]
        }
    },
    {
        id: "D4", deptId: "PED",
        name: "Dr. Karthik Raj",
        specialisation: "Paediatrics",
        qualification: "MBBS, DCH",
        experience: 7,
        languages: ["Tamil", "English"],
        fee: 350,
        skills: ["Child Development", "Child Health"],
        slotMinutes: 15, bufferMinutes: 5,
        hours: {
            wed: [["10:00", "13:00"]],
            fri: [["17:00", "20:00"]],
            sat: [["10:00", "13:00"]]
        }
    },
    {
        id: "D5", deptId: "ORT",
        name: "Dr. Sanjay Iyer",
        specialisation: "Orthopaedics",
        qualification: "MBBS, MS Orthopaedics",
        experience: 14,
        languages: ["Tamil", "English"],
        fee: 600,
        skills: ["Bone Health", "Joint Care", "Fracture Care"],
        slotMinutes: 20, bufferMinutes: 5,
        hours: {
            mon: [["09:00", "12:00"]],
            wed: [["09:00", "12:00"]],
            fri: [["17:00", "20:00"]]
        }
    },
    {
        id: "D6", deptId: "DER",
        name: "Dr. Priya Menon",
        specialisation: "Dermatology",
        qualification: "MBBS, MD Dermatology",
        experience: 8,
        languages: ["English", "Tamil"],
        fee: 550,
        skills: ["Skin Care", "Acne", "Hair and Scalp Care"],
        slotMinutes: 15, bufferMinutes: 5,
        hours: {
            tue: [["10:00", "13:00"]],
            thu: [["10:00", "13:00"]],
            sat: [["10:00", "13:00"]]
        }
    },
    {
        id: "D7", deptId: "ENT",
        name: "Dr. Rahul Dev",
        specialisation: "ENT",
        qualification: "MBBS, MS ENT",
        experience: 11,
        languages: ["Tamil", "English"],
        fee: 500,
        skills: ["Ear Care", "Nose Care", "Throat Care"],
        slotMinutes: 15, bufferMinutes: 5,
        hours: {
            mon: [["10:00", "13:00"]],
            tue: [["17:00", "20:00"]],
            thu: [["10:00", "13:00"]],
            fri: [["17:00", "20:00"]]
        }
    },
    {
        id: "D8", deptId: "ENT",
        name: "Dr. Asha Thomas",
        specialisation: "ENT",
        qualification: "MBBS, DLO",
        experience: 6,
        languages: ["English", "Tamil", "Malayalam"],
        fee: 400,
        skills: ["Ear Care", "Hearing Health", "Sinus Care"],
        slotMinutes: 20, bufferMinutes: 5,
        hours: {
            wed: [["10:00", "13:00"]],
            sat: [["17:00", "19:00"]]
        }
    }
];

const defaultSettings = {
    clinicName: "CarePlus Clinic",
    address: "12 Health Avenue, Coimbatore",
    phone: "9876543210",
    slotMinutes: 15,
    bufferMinutes: 5,
    cancelWindowHours: 2,
    openingTime: "09:00",
    closingTime: "20:00",
    receptionPin: "1234"
};

function getData(key, fallback) {
    const value = localStorage.getItem("clinic:" + key);

    if (value === null) return fallback;

    try {
        return JSON.parse(value);
    } catch (error) {
        return fallback;
    }
}

function saveData(key, value) {
    localStorage.setItem("clinic:" + key, JSON.stringify(value));
}

function initializeData() {
    if (!localStorage.getItem("clinic:departments")) {
        saveData("departments", departments);
    }

    if (!localStorage.getItem("clinic:doctors")) {
        saveData("doctors", doctors);
    }

    if (!localStorage.getItem("clinic:appointments")) {
        saveData("appointments", []);
    }

    if (!localStorage.getItem("clinic:settings")) {
        saveData("settings", defaultSettings);
    }

    if (!localStorage.getItem("clinic:blocks")) {
        saveData("blocks", []);
    }

    if (!localStorage.getItem("clinic:feedback")) {
        saveData("feedback", []);
    }
}

function getDoctors() {
    return getData("doctors", doctors);
}

function getDepartments() {
    return getData("departments", departments);
}

function getAppointments() {
    return getData("appointments", []);
}

function getSettings() {
    return getData("settings", defaultSettings);
}

function todayISO() {
    const date = new Date();

    return [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, "0"),
        String(date.getDate()).padStart(2, "0")
    ].join("-");
}

initializeData();

window.Clinic = {
    getDoctors,
    getDepartments,
    getAppointments,
    getSettings,
    getData,
    saveData,
    todayISO
};
