export const NIGHT_PHASES = ["mafia", "doctor", "detective", "sniper"];

export const PHASE_META = {
  lobby: { label: "غرفة الانتظار", role: null, sound: null, durationKey: null },
  mafia: {
    label: "الليل — المافيا",
    role: "mafia",
    sound: "mafia_prompt",
    durationKey: "duration_mafia",
    prompt: "أيها المافيا، اختاروا هدفكم",
    waiting: "المافيا تستيقظ وتختار هدفها…",
  },
  doctor: {
    label: "الليل — الطبيب",
    role: "doctor",
    sound: "doctor_prompt",
    durationKey: "duration_doctor",
    prompt: "أيها الطبيب، اختر من تنقذ",
    waiting: "الطبيب يختار من ينقذ…",
  },
  detective: {
    label: "الليل — المحقق",
    role: "detective",
    sound: "detective_prompt",
    durationKey: "duration_detective",
    prompt: "أيها المحقق، اختر من تحقق",
    waiting: "المحقق يتحقق من أحد اللاعبين…",
  },
  sniper: {
    label: "الليل — القناص",
    role: "sniper",
    sound: "sniper_prompt",
    durationKey: "duration_sniper",
    prompt: "أيها القناص، اختر هدفك",
    waiting: "القناص يحدد هدفه…",
  },
  resolve: { label: "حساب النتائج", role: null, sound: null, durationKey: null },
  day: {
    label: "النهار",
    role: null,
    sound: "day_start",
    extraSound: "night_result",
    durationKey: "duration_day",
    waiting: "أشرقت الشمس وكُشفت نتائج الليل",
  },
  voting: {
    label: "التصويت",
    role: null,
    sound: "vote_start",
    durationKey: "duration_voting",
    prompt: "صوّتوا لإقصاء أحد اللاعبين",
    waiting: "الجميع يصوّتون الآن…",
  },
  vote_result: {
    label: "نتيجة التصويت",
    role: null,
    sound: "vote_result",
    durationKey: "duration_vote_result",
    waiting: "نتيجة التصويت",
  },
  ended: { label: "انتهت اللعبة", role: null, sound: null, durationKey: null },
};

export const DEFAULT_DURATIONS = {
  duration_mafia: 30,
  duration_doctor: 20,
  duration_detective: 20,
  duration_sniper: 20,
  duration_day: 20,
  duration_voting: 60,
  duration_vote_result: 15,
};

export const ACTION_FOR_PHASE = {
  mafia: "mafia_kill",
  doctor: "doctor_save",
  detective: "detective_check",
  sniper: "sniper_shot",
};

export const DURATION_FIELDS = [
  { key: "duration_mafia", label: "المافيا" },
  { key: "duration_doctor", label: "الطبيب" },
  { key: "duration_detective", label: "المحقق" },
  { key: "duration_sniper", label: "القناص" },
  { key: "duration_day", label: "إعلان النتائج" },
  { key: "duration_voting", label: "التصويت" },
  { key: "duration_vote_result", label: "نتيجة التصويت" },
];

export const GAME_MODES = {
  classic: {
    key: "classic",
    label: "كلاسيكي",
    tagline: "التجربة الأصلية",
    hint: "٣٠ث مافيا · ٦٠ث تصويت",
    values: {
      duration_mafia: 30,
      duration_doctor: 20,
      duration_detective: 20,
      duration_sniper: 20,
      duration_day: 20,
      duration_voting: 60,
      duration_vote_result: 15,
      mafia_count: 0,
      sniper_enabled: true,
    },
  },
  fast: {
    key: "fast",
    label: "سريع",
    tagline: "جولات قصيرة",
    hint: "١٥ث مافيا · ٣٠ث تصويت",
    values: {
      duration_mafia: 15,
      duration_doctor: 10,
      duration_detective: 10,
      duration_sniper: 10,
      duration_day: 10,
      duration_voting: 30,
      duration_vote_result: 10,
      mafia_count: 0,
      sniper_enabled: true,
    },
  },
  expert: {
    key: "expert",
    label: "خبير",
    tagline: "نقاش أطول",
    hint: "٤٥ث مافيا · ٩٠ث تصويت",
    values: {
      duration_mafia: 45,
      duration_doctor: 30,
      duration_detective: 30,
      duration_sniper: 25,
      duration_day: 25,
      duration_voting: 90,
      duration_vote_result: 20,
      mafia_count: 0,
      sniper_enabled: true,
    },
  },
};

export const GAME_MODE_LIST = Object.values(GAME_MODES);

export const modeLabel = (mode) => GAME_MODES[mode]?.label || GAME_MODES.classic.label;