/* ------------------------------------------------------------------ */
/*  MediSafe — data (educational). NOT a diagnosis. NOT medical advice. */
/* ------------------------------------------------------------------ */

/* ---------- Departments & doctors (for booking) -------------------- */
const DEPARTMENTS = [
  {
    id: "general",
    name: "General Medicine",
    blurb: "Everyday illness, check-ups and non-urgent problems.",
    doctors: [
      { id: "g1", name: "Dr. Priya Sharma", role: "MBBS, MD — Internal Medicine" },
      { id: "g2", name: "Dr. Arjun Mehta", role: "MBBS — Family Medicine" }
    ]
  },
  {
    id: "ent",
    name: "ENT — Ear, Nose & Throat",
    blurb: "Sore throats, coughs, sinus and ear problems.",
    doctors: [
      { id: "e1", name: "Dr. Rohan Iyer", role: "MBBS, MS — ENT" },
      { id: "e2", name: "Dr. Kavita Rao", role: "MBBS, DLO — ENT" }
    ]
  },
  {
    id: "derm",
    name: "Dermatology",
    blurb: "Skin rashes, itching and scalp problems.",
    doctors: [
      { id: "d1", name: "Dr. Neha Kapoor", role: "MBBS, MD — Dermatology" }
    ]
  },
  {
    id: "ortho",
    name: "Orthopedics",
    blurb: "Joints, back, neck and muscle pain.",
    doctors: [
      { id: "o1", name: "Dr. Vikram Nair", role: "MBBS, MS — Orthopedics" },
      { id: "o2", name: "Dr. Farah Khan", role: "MBBS, D.Ortho" }
    ]
  },
  {
    id: "neuro",
    name: "Neurology",
    blurb: "Recurring headaches, migraine and nerve issues.",
    doctors: [
      { id: "n1", name: "Dr. Suresh Rao", role: "MBBS, DM — Neurology" }
    ]
  },
  {
    id: "peds",
    name: "Pediatrics",
    blurb: "Children's health, fever and common childhood illness.",
    doctors: [
      { id: "p1", name: "Dr. Anita Desai", role: "MBBS, MD — Pediatrics" }
    ]
  }
];

const DEPARTMENT_BY_ID = Object.fromEntries(DEPARTMENTS.map((d) => [d.id, d]));

/* ---------- Everyday symptoms (educational info) ------------------- */
/* Each entry maps to: general info, self-care, "see a doctor if…",    */
/* a suggested OTC educational note, and the department to book.       */
const SYMPTOMS = [
  {
    keywords: ["headache", "head ache", "head hurts", "head hurt", "migraine", "splitting headache"],
    title: "Headache",
    about:
      "A headache is one of the most common everyday complaints. It often relates " +
      "to stress, tiredness, dehydration, screen use, or skipped meals.",
    selfCare: [
      "Sip water and rest in a quiet, dim spot.",
      "Check sleep and eat regular meals.",
      "A short screen break can help ease tension."
    ],
    seeDoctor: [
      "It is the worst headache you've ever had, or it comes on suddenly.",
      "It follows a head injury, or a fever with a stiff neck.",
      "Headaches keep coming back or get worse."
    ],
    otcNote:
      "Some people use OTC paracetamol or ibuprofen after checking the leaflet " +
      "and allergies. Always confirm with a pharmacist — never guess a dose.",
    department: "neuro",
    icon: "🤕"
  },
  {
    keywords: ["sore throat", "throat hurts", "scratchy throat", "pain in throat"],
    title: "Sore throat",
    about:
      "A sore throat is common with colds, dry air, or winter weather. Most settle " +
      "on their own in a few days.",
    selfCare: [
      "Drink warm fluids.",
      "A warm saline gargle may soothe it (older kids & adults only).",
      "Rest your voice and avoid smoke."
    ],
    seeDoctor: [
      "You have difficulty swallowing or breathing.",
      "A high fever lasts beyond a couple of days.",
      "It lasts more than a week or worsens."
    ],
    otcNote:
      "OTC throat lozenges and paracetamol can relieve discomfort — read the label, " +
      "watch for allergies, and ask a pharmacist if unsure.",
    department: "ent",
    icon: "😣"
  },
  {
    keywords: ["cough", "coughing", "dry cough", "wet cough"],
    title: "Cough",
    about:
      "A short-lived cough often comes with a cold. It is the body clearing the airway " +
      "and usually passes.",
    selfCare: [
      "Drink fluids.",
      "Steam from a warm shower can loosen a dry cough.",
      "Rest and avoid very cold, dry air."
    ],
    seeDoctor: [
      "The cough lasts more than 5–7 days.",
      "You cough up blood or struggle to breathe.",
      "There is chest pain, fever, or wheezing."
    ],
    otcNote:
      "A pharmacist may suggest an OTC cough syrup matched to your cough type. Check " +
      "ingredients and age limits on the label before use.",
    department: "ent",
    icon: "😮‍💨"
  },
  {
    keywords: ["cold", "runny nose", "blocked nose", "stuffy nose", "sneezing"],
    title: "Common cold",
    about:
      "The cold usually brings a runny or blocked nose, sneezing, mild fatigue and " +
      "maybe a slight fever. It clears within about a week.",
    selfCare: [
      "Drink plenty of fluids and rest.",
      "Wash hands and cover your cough.",
      "Steam or a saline nasal rinse can ease a blocked nose."
    ],
    seeDoctor: [
      "Symptoms last over 10 days.",
      "A very high fever or feeling deeply unwell.",
      "Trouble breathing or chest pain."
    ],
    otcNote:
      "OTC decongestants and saline sprays are commonly used — follow the label, " +
      "respect age limits, and check with a pharmacist first.",
    department: "ent",
    icon: "🤧"
  },
  {
    keywords: ["fever", "temperature", "high temp", "hot all over"],
    title: "Fever",
    about:
      "A mild fever is the body's natural response to fighting infection. In adults it " +
      "usually settles in a few days.",
    selfCare: [
      "Rest and sip fluids regularly.",
      "Dress lightly.",
      "Watch for dehydration signs."
    ],
    seeDoctor: [
      "A very high or persistent fever.",
      "A stiff neck, rash, or severe pain.",
      "It affects an infant or someone with other conditions."
    ],
    otcNote:
      "Antipyretics such as paracetamol or ibuprofen are used by many — check the " +
      "dose for age/weight, read the leaflet, and confirm with a pharmacist.",
    department: "general",
    icon: "🌡️"
  },
  {
    keywords: ["tired", "tiredness", "fatigue", "exhausted", "no energy", "worn out"],
    title: "Fatigue",
    about:
      "Being tired is common with poor sleep, stress, workload, or after a cold.",
    selfCare: [
      "Keep a regular sleep routine.",
      "Eat regular meals and hydrate.",
      "Short activity can help energy."
    ],
    seeDoctor: [
      "Fatigue is persistent or gets worse.",
      "You are breathless, losing weight, or not able to function.",
      "It interferes with daily life for a long time."
    ],
    otcNote:
      "There is no routine OTC 'energy pill'. If tiredness persists, a doctor should " +
      "look at possible causes before anyone suggests supplements.",
    department: "general",
    icon: "😴"
  },
  {
    keywords: ["nausea", "nauseous", "sick in stomach", "upset stomach", "stomach ache", "tummy ache", "stomach pain", "vomiting"],
    title: "Upset stomach / nausea",
    about:
      "A mild unsettled stomach can come from food, anxiety, or travel. It usually " +
      "settles within a day.",
    selfCare: [
      "Sip fluids slowly — maybe clear tea or ginger.",
      "Eat bland foods when hungry.",
      "Rest."
    ],
    seeDoctor: [
      "Severe pain that cramps up or worsens.",
      "Vomiting blood or blood in stool.",
      "High fever or dehydration symptoms."
    ],
    otcNote:
      "Some people use oral rehydration salts or simple antacids — ask a pharmacist " +
      "to pick something safe for you; never mix random medicines.",
    department: "general",
    icon: "🤢"
  },
  {
    keywords: ["insomnia", "can't sleep", "cannot sleep", "trouble sleeping", "restless"],
    title: "Trouble sleeping",
    about:
      "Sleepless nights are very common — linked to stress, routine, caffeine and " +
      "screens. It usually improves with small routine changes.",
    selfCare: [
      "Go to bed and wake around the same time.",
      "Wind down screen-free for a bit longer.",
      "Cut afternoon caffeine and keep a cool, quiet room."
    ],
    seeDoctor: [
      "Sleep issues last a long time.",
      "You feel very low or tense through the day.",
      "Morning fatigue or snoring concerns."
    ],
    otcNote:
      "Some OTC sleep aids exist, but they are not a long-term answer. A pharmacist " +
      "or doctor should advise — do not self-medicate habitually.",
    department: "general",
    icon: "🌙"
  }
];

/* Map a symptom keyword → matching symptom entry. */
function findSymptom(normalizedText) {
  for (const entry of SYMPTOMS) {
    for (const keyword of entry.keywords) {
      if (normalizedText.includes(keyword)) return entry;
    }
  }
  return null;
}

/* Suggested department for a symptom, else General Medicine. */
function suggestDepartment(symptom) {
  const id = symptom && symptom.department ? symptom.department : "general";
  return DEPARTMENT_BY_ID[id];
}