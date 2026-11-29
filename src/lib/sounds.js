/**
 * sounds.js
 * نظام الصوتيات المحسّن للعبة مافيا.
 * يدعم: أصوات الليلة، النهار، التصويت، انتهاء اللعبة، تأثيرات واجهة المستخدم.
 */

let unlocked = false;
let muted = false;
let volume = 0.7;

const SOUND_MAP = {
  // أصوات الليلة
  mafia_prompt: "mafia_prompt.mp3",
  doctor_prompt: "doctor_prompt.mp3",
  detective_prompt: "detective_prompt.mp3",
  sniper_prompt: "sniper_prompt.mp3",

  // أصوات النهار والنتائج
  day_start: "day_start.mp3",
  night_result: "night_result.mp3",
  vote_start: "vote_start.mp3",
  vote_result: "vote_result.mp3",

  // أصوات واجهة المستخدم
  click: "click.mp3",
  success: "success.mp3",
  error: "error.mp3",
  win: "win.mp3",
  lose: "lose.mp3",
  reveal: "reveal.mp3",
  tick: "tick.mp3",
  alert: "alert.mp3",
};

/**
 * فتح الصوتيات (يُستدعى عند أول تفاعل من المستخدم)
 */
export function unlockAudio() {
  unlocked = true;
}

/**
 * تفعيل/إيقاف كتم الصوت
 */
export function setMuted(value) {
  muted = value;
}

/**
 * تعيين مستوى الصوت (0 إلى 1)
 */
export function setVolume(value) {
  volume = Math.max(0, Math.min(1, value));
}

/**
 * التحقق من حالة الكتم
 */
export function isMuted() {
  return muted;
}

/**
 * تشغيل صوت باسم معين
 */
export function playSound(name) {
  if (!unlocked || muted || !name || typeof window === "undefined") return null;
  try {
    const file = SOUND_MAP[name] || `${name}.mp3`;
    const audio = new Audio(`/sounds/${file}`);
    audio.volume = volume;
    const promise = audio.play();
    if (promise && promise.catch) promise.catch(() => {});
    return audio;
  } catch {
    return null;
  }
}

/**
 * تشغيل صوتين متتاليين (مثلاً: إعلان النتيجة ثم صوت الفوز)
 */
export function playSequence(first, second, fallbackMs = 4500) {
  const audio = playSound(first);
  if (!audio || !second) return;
  let advanced = false;
  const next = () => {
    if (advanced) return;
    advanced = true;
    playSound(second);
  };
  audio.addEventListener("ended", next);
  window.setTimeout(next, fallbackMs);
}

/**
 * أصوات خاصة بأحداث اللعبة
 */
export const gameSounds = {
  nightStart: () => playSound("night_start"),
  dayStart: () => playSequence("day_start", "night_result"),
  mafiaTurn: () => playSound("mafia_prompt"),
  doctorTurn: () => playSound("doctor_prompt"),
  detectiveTurn: () => playSound("detective_prompt"),
  sniperTurn: () => playSound("sniper_prompt"),
  voteStart: () => playSound("vote_start"),
  voteResult: () => playSound("vote_result"),
  playerEliminated: () => playSound("eliminated"),
  gameWon: () => playSound("win"),
  gameLost: () => playSound("lose"),
  roleRevealed: () => playSound("reveal"),
  uiClick: () => playSound("click"),
  uiSuccess: () => playSound("success"),
  uiError: () => playSound("error"),
  countdownTick: () => playSound("tick"),
  roomAlert: () => playSound("alert"),
};
