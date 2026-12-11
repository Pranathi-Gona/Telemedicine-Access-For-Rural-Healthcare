const SPECIALTIES = [
  { value: "Cardiologist", re: /cardiolog|हृदय रोग|ਦਿਲ ਦੇ ਡਾਕਟਰ/i },
  { value: "Neurologist", re: /neurolog|न्यूरोलॉजिस्ट|ਨਿਊਰੋਲੋਜਿਸਟ/i },
  { value: "Dermatologist", re: /dermatolog|skin doctor|त्वचा रोग|ਚਮੜੀ/i },
  { value: "Pulmonologist", re: /pulmonolog|lung specialist|फेफड़े|ਫੇਫੜਿਆਂ/i },
  { value: "Gastroenterologist", re: /gastro|पेट रोग|ਪੇਟ ਦੇ ਰੋਗ/i },
  { value: "Endocrinologist", re: /endocrin|diabetes doctor/i },
  {
    value: "Pediatrician",
    re: /pediatric|paediatric|child specialist|बाल रोग|ਬੱਚਿਆਂ ਦੇ ਡਾਕਟਰ/i,
  },
  { value: "Orthopedic", re: /orthop|bone doctor|हड्डी|ਹੱਡੀਆਂ/i },
  { value: "ENT Specialist", re: /\bent\b|ear nose|कान नाक|ਕੰਨ ਨੱਕ/i },
  {
    value: "General Physician",
    re: /general physician|general doctor|सामान्य चिकित्सक|ਜਨਰਲ ਫਿਜ਼ੀਸ਼ੀਅਨ/i,
  },
];

// priority: when several commands match, the highest priority wins.
// If two share the top priority, the input is treated as ambiguous.
export const COMMANDS = [
  {
    id: "nearby",
    priority: 5,
    patterns: [/near me|nearby|nearest|आस-पास|नज़दीक|नजदीक|ਨੇੜੇ|ਨੇੜਲੇ/i],
  },
  {
    id: "changeLanguage",
    priority: 4,
    patterns: [/(change|switch|set).*(language)|भाषा|ਭਾਸ਼ਾ/i],
  },
  {
    id: "book",
    priority: 4,
    patterns: [
      /\bbook\b|appointment (book|lena)|अपॉइंटमेंट बुक|बुक करें|ਬੁੱਕ ਕਰੋ|ਅਪਾਇੰਟਮੈਂਟ ਬੁੱਕ/i,
    ],
  },
  {
    id: "searchSpecialty",
    priority: 3,
    patterns: SPECIALTIES.map((s) => s.re),
  },
  {
    id: "nearDoctors",
    priority: 6,
    patterns: [
      /(?=.*(near me|nearby|nearest|नज़दीक|नजदीक|ਨੇੜੇ|ਨੇੜਲੇ))(?=.*(doctor|डॉक्टर|ਡਾਕਟਰ))/i,
    ],
  },
  {
    id: "appointments",
    priority: 3,
    patterns: [/appointment|अपॉइंटमेंट|ਅਪਾਇੰਟਮੈਂਟ/i],
  },
  {
    id: "prescriptions",
    priority: 3,
    sensitive: true,
    patterns: [/prescription|नुस्खा|पर्चा|ਨੁਸਖ਼ਾ|ਨੁਸਖਾ/i],
  },
  {
    id: "records",
    priority: 3,
    sensitive: true,
    patterns: [
      /medical record|health record|\brecords?\b|मेडिकल रिकॉर्ड|रिकॉर्ड|ਮੈਡੀਕਲ ਰਿਕਾਰਡ|ਰਿਕਾਰਡ/i,
    ],
  },
  { id: "messages", priority: 3, patterns: [/message|\bchat\b|संदेश|ਸੁਨੇਹ/i] },
  {
    id: "ai",
    priority: 3,
    patterns: [/\bai\b|health assistant|symptom|एआई|ਏਆਈ/i],
  },
  {
    id: "dashboard",
    priority: 3,
    patterns: [/dashboard|home page|डैशबोर्ड|ਡੈਸ਼ਬੋਰਡ/i],
  },
  { id: "help", priority: 3, patterns: [/\bhelp\b|मदद|सहायता|ਮਦਦ/i] },
  { id: "findDoctor", priority: 2, patterns: [/doctor|डॉक्टर|ਡਾਕਟਰ/i] },
];

const LANGUAGE_WORDS = [
  { lang: "hi", re: /hindi|हिंदी|हिन्दी|ਹਿੰਦੀ/i },
  { lang: "pa", re: /punjabi|panjabi|पंजाबी|ਪੰਜਾਬੀ/i },
  { lang: "en", re: /english|अंग्रेज़ी|अंग्रेजी|ਅੰਗਰੇਜ਼ੀ/i },
];

// Phrases that always run through the English patterns above, used by the suggestion chips.
export const SUGGESTIONS = [
  { id: "findDoctor", run: "find a doctor" },
  { id: "searchSpecialty", run: "search for a cardiologist" },
  { id: "book", run: "book an appointment" },
  { id: "appointments", run: "show my appointments" },
  { id: "prescriptions", run: "show my prescriptions" },
  { id: "records", run: "open my medical records" },
  { id: "messages", run: "open my messages" },
  { id: "ai", run: "open the AI health assistant" },
  { id: "dashboard", run: "go to my dashboard" },
  { id: "hindi", run: "change language to Hindi" },
  { id: "punjabi", run: "change language to Punjabi" },
  { id: "help", run: "help me use this application" },
];

export function matchCommand(rawText) {
  const text = rawText.trim();
  const hits = COMMANDS.filter((c) => c.patterns.some((p) => p.test(text)));
  if (hits.length === 0) return { type: "unknown" };

  const top = Math.max(...hits.map((h) => h.priority));
  const best = hits.filter((h) => h.priority === top);
  if (best.length > 1)
    return { type: "ambiguous", options: best.map((b) => b.id) };

  const command = best[0];
  if (command.id === "searchSpecialty") {
    const match = SPECIALTIES.find((s) => s.re.test(text));
    return {
      type: "command",
      command,
      params: { specialization: match.value },
    };
  }
  if (command.id === "changeLanguage") {
    const found = LANGUAGE_WORDS.find((l) => l.re.test(text));
    if (!found) return { type: "clarify" };
    return { type: "command", command, params: { lang: found.lang } };
  }
  return { type: "command", command, params: {} };
}

// Maps a command to a real existing route for the logged-in role.
// Returns null when the command isn't valid for that role.
export function resolveTarget(commandId, role, params) {
  const patient = role === "patient";
  const doctor = role === "doctor";
  switch (commandId) {
    case "dashboard":
      return patient || doctor
        ? { path: `/${role}/dashboard`, key: "dashboard" }
        : null;
    case "findDoctor":
      return patient ? { path: "/patient/doctors", key: "doctors" } : null;
    case "nearDoctors":
      return patient
        ? { path: "/patient/doctors?near=1", key: "doctors" }
        : null;
    case "book":
      return patient ? { path: "/patient/doctors", key: "book" } : null;
    case "searchSpecialty":
      return patient
        ? {
            path: `/patient/doctors?specialization=${encodeURIComponent(params.specialization)}`,
            key: "specialty",
            specialization: params.specialization,
          }
        : null;
    case "appointments":
      return patient || doctor
        ? {
            path: patient ? "/patient/appointments" : "/doctor/appointments",
            key: "appointments",
          }
        : null;
    case "messages": // chat opens from each appointment
      return patient || doctor
        ? {
            path: patient ? "/patient/appointments" : "/doctor/appointments",
            key: "messages",
          }
        : null;
    case "prescriptions":
      return patient
        ? { path: "/patient/prescriptions", key: "prescriptions" }
        : null;
    case "records":
      return patient ? { path: "/patient/records", key: "records" } : null;
    case "ai":
      return patient
        ? { path: "/patient/ai-assistant", key: "aiAssistant" }
        : null;
    default:
      return null;
  }
}
