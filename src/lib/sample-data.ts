import type { CareNote, NoteExtraction, Patient, VisitSummary } from "./schema";

export const samplePatient: Patient = {
  name: "Walter (Dad)",
  age: 81,
  conditions: "type 2 diabetes, high blood pressure, mild heart failure",
};

type Seed = { daysAgo: number; time: string; transcript: string; extraction: NoteExtraction };

// A week of notes for the demo. Timestamps are generated relative to today so the
// timeline always looks current.
const seeds: Seed[] = [
  {
    daysAgo: 6,
    time: "08:40",
    transcript:
      "Morning. Dad took his metformin and the lisinopril with breakfast, ate most of his oatmeal. Blood pressure was 138 over 84. He's in a good mood, wants to go to the garden centre later.",
    extraction: {
      summary: "Morning meds taken with breakfast, BP 138/84, good mood and appetite.",
      medications: [
        { name: "metformin", dose: null, status: "taken", time: "morning" },
        { name: "lisinopril", dose: null, status: "taken", time: "morning" },
      ],
      symptoms: [],
      mood: "good",
      vitals: [{ kind: "blood pressure", value: "138/84" }],
      flags: [],
      tags: ["medication", "appetite"],
    },
  },
  {
    daysAgo: 5,
    time: "21:15",
    transcript:
      "Evening update. He skipped the evening metformin, said his stomach felt off after dinner. Ankles look a bit puffy again, more on the left. Went to bed early.",
    extraction: {
      summary: "Skipped evening metformin due to upset stomach; mild ankle swelling, left worse than right.",
      medications: [{ name: "metformin", dose: null, status: "refused", time: "evening" }],
      symptoms: [
        { name: "upset stomach", severity: "mild", detail: "after dinner" },
        { name: "swollen ankles", severity: "mild", detail: "left more than right" },
      ],
      mood: "okay",
      vitals: [],
      flags: [{ level: "watch", reason: "Ankle swelling is back. Worth tracking given his heart failure." }],
      tags: ["medication", "swelling", "digestion"],
    },
  },
  {
    daysAgo: 4,
    time: "09:05",
    transcript:
      "He was a little dizzy getting out of bed this morning, had to sit back down for a minute. Took lisinopril, metformin and the water pill, the furosemide 20. BP 118 over 70 which is lower than usual.",
    extraction: {
      summary: "Dizzy on standing this morning; BP lower than usual at 118/70. All morning meds taken.",
      medications: [
        { name: "lisinopril", dose: null, status: "taken", time: "morning" },
        { name: "metformin", dose: null, status: "taken", time: "morning" },
        { name: "furosemide", dose: "20 mg", status: "taken", time: "morning" },
      ],
      symptoms: [{ name: "dizziness", severity: "moderate", detail: "when getting out of bed" }],
      mood: "okay",
      vitals: [{ kind: "blood pressure", value: "118/70" }],
      flags: [
        {
          level: "watch",
          reason: "Dizziness on standing with lower blood pressure. Could be worth mentioning in case it's medication related.",
        },
      ],
      tags: ["dizziness", "blood pressure", "medication"],
    },
  },
  {
    daysAgo: 3,
    time: "14:30",
    transcript:
      "Quiet afternoon. He didn't want lunch, just had some tea and crackers. Seemed a bit down, kept asking when Mum's coming home, which, you know, she passed two years ago. Took a while to settle him.",
    extraction: {
      summary: "Low appetite and low mood; asked for his late wife and was briefly confused.",
      medications: [],
      symptoms: [
        { name: "low appetite", severity: "mild", detail: "skipped lunch" },
        { name: "confusion", severity: "moderate", detail: "asked when his late wife was coming home" },
      ],
      mood: "confused",
      vitals: [],
      flags: [
        {
          level: "urgent",
          reason: "New episode of confusion about his late wife. New or sudden confusion is worth a call to the GP.",
        },
      ],
      tags: ["confusion", "appetite", "mood"],
    },
  },
  {
    daysAgo: 2,
    time: "08:55",
    transcript:
      "Better today, he was sharp, doing the crossword. Morning meds all taken. Blood sugar 162 before breakfast. Ankles still a bit swollen.",
    extraction: {
      summary: "Alert and in better spirits; morning meds taken; fasting sugar 162; ankle swelling persists.",
      medications: [
        { name: "lisinopril", dose: null, status: "taken", time: "morning" },
        { name: "metformin", dose: null, status: "taken", time: "morning" },
        { name: "furosemide", dose: "20 mg", status: "taken", time: "morning" },
      ],
      symptoms: [{ name: "swollen ankles", severity: "mild", detail: "persisting" }],
      mood: "good",
      vitals: [{ kind: "blood sugar", value: "162 mg/dL (fasting)" }],
      flags: [{ level: "watch", reason: "Fasting blood sugar of 162 is above his usual range." }],
      tags: ["blood sugar", "swelling"],
    },
  },
  {
    daysAgo: 1,
    time: "19:40",
    transcript:
      "He had a small stumble in the hallway, didn't fall, caught the rail. Says his legs feel heavy. Weight this morning was 84 kilos, up from 82 last week. Took the evening metformin.",
    extraction: {
      summary: "Near-fall in the hallway; legs feel heavy; weight up 2 kg in a week. Evening metformin taken.",
      medications: [{ name: "metformin", dose: null, status: "taken", time: "evening" }],
      symptoms: [
        { name: "unsteadiness", severity: "moderate", detail: "stumbled in hallway, caught the rail" },
        { name: "heavy legs", severity: "mild", detail: null },
      ],
      mood: "okay",
      vitals: [{ kind: "weight", value: "84 kg (82 kg last week)" }],
      flags: [
        {
          level: "urgent",
          reason: "Weight up 2 kg in a week alongside ankle swelling. With heart failure this can mean fluid build-up; call the care team.",
        },
        { level: "watch", reason: "Near-fall. Second balance issue this week." },
      ],
      tags: ["mobility", "weight", "fall risk"],
    },
  },
  {
    daysAgo: 0,
    time: "08:20",
    transcript:
      "Morning, he slept okay. Took lisinopril and furosemide but we're out of metformin, need to pick it up from the pharmacy today. BP 126 over 78.",
    extraction: {
      summary: "Slept okay; lisinopril and furosemide taken; metformin missed because it ran out; BP 126/78.",
      medications: [
        { name: "lisinopril", dose: null, status: "taken", time: "morning" },
        { name: "furosemide", dose: null, status: "taken", time: "morning" },
        { name: "metformin", dose: null, status: "missed", time: "morning" },
      ],
      symptoms: [],
      mood: "okay",
      vitals: [{ kind: "blood pressure", value: "126/78" }],
      flags: [{ level: "watch", reason: "Metformin ran out. Refill today." }],
      tags: ["medication", "pharmacy"],
    },
  },
];

export function buildSampleNotes(now = new Date()): CareNote[] {
  return seeds.map((s, i) => {
    const d = new Date(now);
    d.setDate(d.getDate() - s.daysAgo);
    const [h, m] = s.time.split(":").map(Number);
    d.setHours(h, m, 0, 0);
    return {
      id: `sample-${i}`,
      recordedAt: d.toISOString(),
      transcript: s.transcript,
      extraction: s.extraction,
      source: "demo",
    };
  });
}

// Used when the server has no API key, so the summary page still works in the demo.
export const sampleSummary: VisitSummary = {
  overview:
    "Walter has mostly kept to his medication routine over the past week, with two missed metformin doses. The main change is fluid-related: ankle swelling on 2 of 7 days and a 2 kg weight gain in a week. He also had dizziness on standing, a near-fall, and one episode of confusion about his late wife.",
  medication_adherence: [
    { name: "Lisinopril", summary: "Taken every morning it was mentioned (4 of 4)." },
    { name: "Metformin", summary: "Taken 4 times; refused once (upset stomach) and missed once (ran out)." },
    { name: "Furosemide 20 mg", summary: "Taken each morning it was mentioned (3 of 3)." },
  ],
  symptom_trends: [
    { name: "Ankle swelling", trend: "worsening", detail: "Noted on 2 days, left worse than right, with 2 kg weight gain." },
    { name: "Dizziness / unsteadiness", trend: "new", detail: "Dizzy on standing (BP 118/70) and a near-fall two days later." },
    { name: "Confusion", trend: "new", detail: "One afternoon episode; alert and sharp the next day." },
    { name: "Appetite", trend: "stable", detail: "One skipped lunch, otherwise eating normally." },
  ],
  mood_and_behaviour:
    "Mood was mostly okay to good, with one low, confused afternoon. Sleep was generally fine, with an early night after an upset stomach.",
  concerns: [
    "Weight up 2 kg in a week with persistent ankle swelling.",
    "New confusion episode (asked when his late wife was coming home).",
    "Dizziness on standing and a near-fall in the same week.",
    "Fasting blood sugar 162 and two missed metformin doses.",
  ],
  questions_for_doctor: [
    "Does the weight gain and swelling mean his furosemide dose needs reviewing?",
    "Could the dizziness on standing be related to his blood pressure medication?",
    "Should the confusion episode be looked into, e.g. bloods or a urine test?",
    "What weight gain should make us call you between appointments?",
    "Is there an alternative if metformin keeps upsetting his stomach?",
  ],
};
