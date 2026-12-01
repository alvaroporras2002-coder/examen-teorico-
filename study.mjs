import { EXAM, TOPIC_MAP } from "./content.mjs";
import { QUESTIONS } from "./questions.mjs";

export const STORAGE_KEY = "ruta-tica:estudio:1";
export const BY_ID = Object.fromEntries(QUESTIONS.map((question) => [question.id, question]));
export const defaults = {
  track: null, examDate: "", goal: 10, sound: true, volume: 40, motion: "auto",
  vibration: false, photos: true, theme: "light", onboarded: false,
};
const dayFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Costa_Rica", year: "numeric", month: "2-digit", day: "2-digit",
});

export function dayKey(date = new Date()) {
  const parts = Object.fromEntries(dayFormatter.formatToParts(date).map(({ type, value }) => [type, value]));
  return [parts.year, parts.month, parts.day].join("-");
}

export function freshState() {
  return { profile: { ...defaults }, stats: {}, history: [], active: null, earned: [] };
}

export function loadState(storage) {
  try {
    const saved = JSON.parse(storage.getItem(STORAGE_KEY));
    if (saved && saved.profile && saved.stats && Array.isArray(saved.history)) {
      return { ...freshState(), ...saved, profile: { ...defaults, ...saved.profile } };
    }
  } catch {
    // Storage may be disabled or unavailable.
  }
  return freshState();
}

export function shuffle(values, random = Math.random) {
  const shuffled = Array.from(values);
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function poolFor(track, topic = "all") {
  return QUESTIONS.filter((q) =>
    (!q.track || q.track === track) &&
    (topic === "all" || q.topic === topic || (topic === "focus" && TOPIC_MAP[q.topic].focus)),
  );
}

function balancedPool(questions, count) {
  const groups = new Map();
  for (const question of shuffle(questions)) {
    if (!groups.has(question.topic)) groups.set(question.topic, []);
    groups.get(question.topic).push(question);
  }
  const selected = [];
  while (selected.length < count) {
    for (const group of groups.values()) {
      if (group.length && selected.length < count) selected.push(group.pop());
    }
  }
  return shuffle(selected);
}

export function createSession({ mode, track, topic = "all", count = 10, stats = {}, now = Date.now() }) {
  let candidates = poolFor(track, topic);
  if (mode === "review") {
    candidates = candidates.filter((q) => stats[q.id]?.needsReview);
  }
  const limit = Math.min(mode === "exam" ? EXAM.count : count, candidates.length);
  if (!limit || (mode === "exam" && limit < EXAM.count)) return null;
  const selected = mode === "exam" ? balancedPool(candidates, limit) : shuffle(candidates).slice(0, limit);
  return {
    mode, track, topic, index: 0, startedAt: now,
    deadline: mode === "exam" ? now + EXAM.seconds * 1000 : null,
    entries: selected.map(({ id }) => ({ id, order: shuffle([0, 1, 2]), answer: null })),
  };
}

export function scoreSession(session, now = Date.now()) {
  const correct = session.entries.filter((entry) => entry.answer === 0).length;
  const answered = session.entries.filter((entry) => entry.answer !== null).length;
  return {
    ...session, endedAt: now, day: dayKey(new Date(now)), correct, answered,
    total: session.entries.length, percent: Math.round(correct / session.entries.length * 100),
    passed: session.mode === "exam" && correct >= EXAM.correct,
  };
}

export function recordResult(state, result) {
  const stats = { ...state.stats };
  for (const entry of result.entries) {
    if (entry.answer === null && result.mode !== "exam") continue;
    const previous = stats[entry.id] ?? { attempts: 0, answered: 0, correct: 0, misses: 0 };
    const correct = entry.answer === 0;
    stats[entry.id] = {
      attempts: previous.attempts + 1,
      answered: (previous.answered ?? previous.attempts) + Number(entry.answer !== null),
      correct: previous.correct + Number(correct),
      misses: previous.misses + Number(!correct),
      needsReview: !correct,
    };
  }
  return { ...state, stats, history: [result, ...state.history].slice(0, 150), active: null };
}

export function activeStreak(history, date = new Date()) {
  const days = new Set(history.filter((result) => result.answered > 0).map((result) => result.day));
  const cursor = new Date(date);
  if (!days.has(dayKey(cursor))) cursor.setUTCDate(cursor.getUTCDate() - 1);
  let streak = 0;
  while (days.has(dayKey(cursor))) {
    streak++;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  return streak;
}

export function topicProgress(track, stats) {
  const topics = new Map();
  for (const q of poolFor(track)) {
    const topic = topics.get(q.topic) ?? { id: q.topic, count: 0, seen: 0, improved: 0, misses: 0 };
    const progress = stats[q.id];
    topic.count++;
    if (progress) {
      topic.seen++;
      topic.misses += Number(progress.needsReview);
      topic.improved += Number(!progress.needsReview);
    }
    topics.set(q.topic, topic);
  }
  return [...topics.values()];
}

export const ACHIEVEMENTS = [
  { id: "inicio", title: "Primera salida", description: "Completá tu primera práctica.", icon: "spark", goal: 1, metric: "sessions" },
  { id: "cinco", title: "Primera marcha", description: "Respondé cinco preguntas.", icon: "flag", goal: 5, metric: "answered" },
  { id: "veinte", title: "Kilómetro veinte", description: "Respondé veinte preguntas.", icon: "route", goal: 20, metric: "answered" },
  { id: "cincuenta", title: "Buen recorrido", description: "Respondé cincuenta preguntas.", icon: "gauge", goal: 50, metric: "answered" },
  { id: "cien", title: "Cien al volante", description: "Respondé cien preguntas.", icon: "trophy", goal: 100, metric: "answered" },
  { id: "aciertos", title: "Veinte aciertos", description: "Sumá veinte respuestas correctas.", icon: "check", goal: 20, metric: "correct" },
  { id: "repaso", title: "Segunda oportunidad", description: "Completá un repaso de errores.", icon: "redo", goal: 1, metric: "reviews" },
  { id: "ensayo", title: "Primer simulacro", description: "Terminá un simulacro de 40 preguntas.", icon: "clock", goal: 1, metric: "exams" },
  { id: "meta", title: "Meta alcanzada", description: "Llegá a 28 aciertos en un simulacro.", icon: "trophy", goal: 1, metric: "passes" },
  { id: "dominio", title: "A toda prueba", description: "Lográ 36 aciertos en un simulacro.", icon: "spark", goal: 1, metric: "strong" },
  { id: "perfecta", title: "Práctica perfecta", description: "Acertá toda una sesión de al menos cinco preguntas.", icon: "target", goal: 1, metric: "perfect" },
  { id: "constante", title: "Volante constante", description: "Estudiá tres días seguidos.", icon: "flame", goal: 3, metric: "streak" },
];

export function metrics(state) {
  const history = state.history.filter((r) => r.answered > 0);
  const exams = history.filter((r) => r.mode === "exam");
  const allStats = Object.values(state.stats);
  return {
    sessions: history.length,
    answered: allStats.reduce((sum, q) => sum + (q.answered ?? q.attempts), 0),
    correct: allStats.reduce((sum, q) => sum + q.correct, 0),
    reviews: history.filter((r) => r.mode === "review").length,
    exams: exams.length,
    passes: exams.filter((r) => r.passed).length,
    strong: exams.filter((r) => r.correct >= 36).length,
    perfect: history.filter((r) => r.total >= 5 && r.total === r.correct).length,
    streak: activeStreak(history),
  };
}
