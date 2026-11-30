import type { CarePlan, Medicine, TranscriptSegment } from "./types";

function uid(prefix: string) {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}`;
}

export type DemoConsultation = {
  key: string;
  titleKey: "demoEnglish" | "demoTamil";
  languageHint: string;
  /** Optional clinic-visit audio played during the guided recording experience */
  audioSrc?: string;
  segments: Omit<TranscriptSegment, "id">[];
  carePlan: {
    doctorNotes: string;
    medicines: Omit<Medicine, "id">[];
    tests: string[];
    lifestyle: string[];
    followUp?: string;
  };
};

export const demoConsultations: DemoConsultation[] = [
  {
    key: "en-fever",
    titleKey: "demoEnglish",
    languageHint: "English",
    audioSrc: "/audio/en-fever-consult.mp3",
    segments: [
      {
        speaker: "doctor",
        text: "Good morning. I can see you have had fever and body pain for two days.",
        timestamp: 0,
      },
      {
        speaker: "patient",
        text: "Yes doctor, and I feel quite weak.",
        timestamp: 4420,
      },
      {
        speaker: "doctor",
        text: "This looks like a viral fever. Take Paracetamol 500 mg twice a day after food for five days.",
        timestamp: 7350,
      },
      {
        speaker: "doctor",
        text: "Also take ORS if you feel dehydrated. Drink warm fluids and rest well.",
        timestamp: 14200,
      },
      {
        speaker: "doctor",
        text: "If fever continues after three days, please do a CBC blood test. Come back for follow-up in five days.",
        timestamp: 19280,
        uncertain: true,
      },
      {
        speaker: "patient",
        text: "Thank you doctor. Can my daughter also get the reminders?",
        timestamp: 26410,
      },
      {
        speaker: "doctor",
        text: "Yes. Once I approve the care plan, you can share it with her safely.",
        timestamp: 30430,
      },
    ],
    carePlan: {
      doctorNotes:
        "Likely viral fever with body pain for two days. Supportive care advised.",
      medicines: [
        {
          name: "Paracetamol",
          strength: "500 mg",
          dosage: "twice a day",
          timing: "after food",
          duration: "5 days",
        },
        {
          name: "ORS",
          dosage: "as needed",
          timing: "if dehydrated",
          duration: "while symptoms persist",
        },
      ],
      tests: ["CBC blood test if fever continues after 3 days"],
      lifestyle: ["Drink warm fluids", "Rest well"],
      followUp: "Follow-up in 5 days",
    },
  },
  {
    key: "ta-en-diabetes",
    titleKey: "demoTamil",
    languageHint: "Tamil-English",
    segments: [
      {
        speaker: "doctor",
        text: "Sugar levels slightly high இருக்கும். Medicine regular-ஆ எடுங்க.",
        timestamp: 0,
      },
      {
        speaker: "patient",
        text: "Doctor, Metformin எப்படி எடுக்கணும்?",
        timestamp: 5000,
      },
      {
        speaker: "doctor",
        text: "Metformin 500 mg morning and night, after food. Continue for one month.",
        timestamp: 9000,
      },
      {
        speaker: "doctor",
        text: "Fasting sugar and HbA1c test பண்ணுங்க next week. Oil-யும் sweets-உம் reduce பண்ணுங்க.",
        timestamp: 18000,
      },
      {
        speaker: "doctor",
        text: "Walk 20 minutes daily. Follow-up appointment next month, 15th.",
        timestamp: 28000,
      },
      {
        speaker: "patient",
        text: "Okay doctor, thank you.",
        timestamp: 36000,
      },
    ],
    carePlan: {
      doctorNotes:
        "Blood sugar slightly elevated. Continue diabetes medicines and lifestyle changes.",
      medicines: [
        {
          name: "Metformin",
          strength: "500 mg",
          dosage: "morning and night",
          timing: "after food",
          duration: "1 month",
        },
      ],
      tests: ["Fasting sugar next week", "HbA1c next week"],
      lifestyle: ["Reduce oil and sweets", "Walk 20 minutes daily"],
      followUp: "Follow-up on the 15th next month",
    },
  },
];

export function materializeDemo(demoKey: string, consultationId: string) {
  const demo = demoConsultations.find((d) => d.key === demoKey);
  if (!demo) throw new Error("Unknown demo");

  const transcript: TranscriptSegment[] = demo.segments.map((s) => ({
    ...s,
    id: uid("seg"),
  }));

  const carePlan: CarePlan = {
    id: uid("plan"),
    consultationId,
    status: "awaiting_approval",
    doctorNotes: demo.carePlan.doctorNotes,
    medicines: demo.carePlan.medicines.map((m) => ({ ...m, id: uid("med") })),
    tests: [...demo.carePlan.tests],
    lifestyle: [...demo.carePlan.lifestyle],
    followUp: demo.carePlan.followUp,
    createdAt: new Date().toISOString(),
  };

  return { transcript, carePlan, demo };
}

export function extractCarePlanFromTranscript(
  text: string,
  consultationId: string,
): CarePlan {
  const lower = text.toLowerCase();
  const medicines: Medicine[] = [];

  const medPatterns: Array<{
    re: RegExp;
    name: string;
    strength?: string;
  }> = [
    { re: /paracetamol\s*(\d+\s*mg)?/i, name: "Paracetamol" },
    { re: /metformin\s*(\d+\s*mg)?/i, name: "Metformin" },
    { re: /\bors\b/i, name: "ORS" },
    { re: /amoxicillin\s*(\d+\s*mg)?/i, name: "Amoxicillin" },
  ];

  for (const p of medPatterns) {
    const match = text.match(p.re);
    if (match) {
      medicines.push({
        id: uid("med"),
        name: p.name,
        strength: match[1]?.trim(),
        dosage: /twice a day|morning and night|two times/i.test(text)
          ? /morning and night/i.test(text)
            ? "morning and night"
            : "twice a day"
          : undefined,
        timing: /after food/i.test(text) ? "after food" : undefined,
        duration: /(?:for|continue for)\s+([^.]+?)(?:\.|,|$)/i.exec(text)?.[1]?.trim(),
        uncertain: !match[1] && p.name !== "ORS",
      });
    }
  }

  if (medicines.length === 0 && /(tablet|medicine|capsule)/i.test(text)) {
    medicines.push({
      id: uid("med"),
      name: "Medicine mentioned",
      uncertain: true,
    });
  }

  const tests: string[] = [];
  if (/cbc/i.test(text)) tests.push("CBC blood test");
  if (/hba1c/i.test(text)) tests.push("HbA1c");
  if (/fasting sugar|fbs/i.test(text)) tests.push("Fasting sugar");
  if (/blood test/i.test(text) && tests.length === 0) {
    tests.push("Blood test (details unclear)");
  }

  const lifestyle: string[] = [];
  if (/warm fluid|fluids/i.test(text)) lifestyle.push("Drink warm fluids");
  if (/rest/i.test(text)) lifestyle.push("Rest well");
  if (/walk/i.test(text)) lifestyle.push("Daily walking as advised");
  if (/oil|sweet/i.test(text)) lifestyle.push("Reduce oil and sweets");

  let followUp: string | undefined;
  const fu = text.match(/follow[- ]?up[^.]*\.?/i);
  if (fu) followUp = fu[0].replace(/\.$/, "").trim();

  const notesMatch = text.match(/(viral fever|diabetes|sugar|infection|observation)[^.]*\.?/i);

  return {
    id: uid("plan"),
    consultationId,
    status: "awaiting_approval",
    doctorNotes: notesMatch?.[0]?.trim() || "Observations captured from consultation transcript.",
    medicines,
    tests,
    lifestyle,
    followUp,
    createdAt: new Date().toISOString(),
  };
}

export function answerFromCarePlan(question: string, plan: CarePlan | null, cantConfirm: string) {
  if (!plan || plan.status !== "approved") {
    return cantConfirm;
  }

  const q = question.toLowerCase();

  if (/medicine|tablet|dose|dosage|மருந்து|दवा|எப்போ|when.*take|take.*medicine/.test(q)) {
    if (plan.medicines.length === 0) return cantConfirm;
    return plan.medicines
      .map((m) => {
        const bits = [m.name, m.strength, m.dosage, m.timing, m.duration]
          .filter(Boolean)
          .join(", ");
        return bits;
      })
      .join(". ");
  }

  if (/test|lab|blood|பரிசோதனை|जाँच/.test(q)) {
    if (plan.tests.length === 0) return cantConfirm;
    return plan.tests.join(". ");
  }

  if (/appointment|follow|next|சந்திப்பு|मुलाक़ात/.test(q)) {
    return plan.followUp || cantConfirm;
  }

  if (/diet|food|lifestyle|rest|walk|lifestyle|உணவு|आहार/.test(q)) {
    if (plan.lifestyle.length === 0) return cantConfirm;
    return plan.lifestyle.join(". ");
  }

  if (/diagnos|note|what.*doctor|observation/.test(q)) {
    return plan.doctorNotes || cantConfirm;
  }

  return cantConfirm;
}

export { uid };
