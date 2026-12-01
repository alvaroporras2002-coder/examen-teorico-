const base = { duration: 360, easing: "cubic-bezier(.2,.75,.22,1)", fill: "none" };
const directions = [-1, 1];
const easings = ["cubic-bezier(.18,.74,.22,1)", "cubic-bezier(.21,.95,.34,1)", "cubic-bezier(.31,.16,.29,1)", "cubic-bezier(.2,.63,.3,1)", "cubic-bezier(.19,.9,.37,1)"];

const transitions = {
  tab: (a, d) => [{ opacity: .62, transform: `translateX(${a * d}px)` }, { opacity: 1, transform: "none" }],
  enter: (a) => [{ opacity: .5, transform: `translateY(${a}px) scale(.99)` }, { opacity: 1, transform: "none" }],
  tap: (a) => [{ transform: "scale(1)" }, { transform: `scale(${1 - a / 250})`, offset: .34 }, { transform: "scale(1)" }],
  question: (a, d) => [{ opacity: .58, transform: `translateX(${a * d}px) translateY(4px)` }, { opacity: 1, transform: "none" }],
  correct: (a) => [{ transform: "scale(.98)" }, { transform: `scale(${1 + a / 470})`, offset: .52 }, { transform: "scale(1)" }],
  wrong: (a, d) => [{ transform: "none" }, { transform: `translateX(${d * a / 3}px)` }, { transform: `translateX(${-d * a / 4}px)` }, { transform: "none" }],
  feedback: (a) => [{ opacity: 0, transform: `translateY(${a / 2}px)` }, { opacity: 1, transform: "none" }],
  complete: (a, d) => [{ opacity: .4, transform: `rotate(${d * a / 7}deg) scale(.9)` }, { opacity: 1, transform: "none" }],
  progress: (a) => [{ filter: `brightness(${1 + a / 45})` }, { filter: "brightness(1)" }],
  modal: (a) => [{ opacity: 0, transform: `translateY(${a}px) scale(.94)` }, { opacity: 1, transform: "none" }],
  card: (a, d) => [{ opacity: .66, transform: `skewX(${a * d / 6}deg) translateY(7px)` }, { opacity: 1, transform: "none" }],
  badge: (a, d) => [{ opacity: .2, transform: `scale(.6) rotate(${a * d}deg)` }, { opacity: 1, transform: `scale(${1 + a / 300}) rotate(0)`, offset: .62 }, { transform: "none" }],
  photo: (a) => [{ opacity: .4, transform: `scale(${1 - a / 300})` }, { opacity: 1, transform: "none" }],
  switch: (a, d) => [{ transform: `translateX(${a * d / 6}px)` }, { transform: "none" }],
  toast: (a) => [{ opacity: 0, transform: `translate(-50%, ${a}px)` }, { opacity: 1, transform: "translate(-50%, 0)" }],
  mark: (a) => [{ opacity: .55, filter: `saturate(${1 + a / 12})`, transform: "scale(.9)" }, { opacity: 1, filter: "saturate(1)", transform: "none" }],
};

export const MOTION_VARIANTS = Object.fromEntries(
  Object.entries(transitions).map(([event, keyframes]) => [
    event, Array.from({ length: 20 }, (_, i) => ({
      frames: keyframes(8 + i * 1.35, directions[i % directions.length]),
      timing: {
        ...base, duration: event === "tap" || event === "switch" ? 125 + i * 4 : 210 + i * 13,
        easing: easings[i % easings.length],
      },
    })),
  ]),
);
export const MOTION_COUNT = Object.values(MOTION_VARIANTS).reduce((count, variants) => count + variants.length, 0);
const playCounts = new Map();
const running = new WeakMap();

export function playMotion(element, event, setting) {
  if (!element?.animate || setting === "off" ||
      globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
  const variants = MOTION_VARIANTS[event];
  const count = playCounts.get(event) ?? 0;
  const choice = variants[count % (setting === "subtle" ? 5 : variants.length)];
  playCounts.set(event, count + 1);
  running.get(element)?.cancel();
  const animation = element.animate(choice.frames, choice.timing);
  running.set(element, animation);
  animation.addEventListener("finish", () => {
    if (running.get(element) === animation) running.delete(element);
  }, { once: true });
}

const TONES = {
  tap: [368],
  tabs: [330, 440],
  correct: [523.25, 659.25],
  wrong: [294, 220],
  complete: [392, 523.25, 659.25],
  badge: [523.25, 659.25, 783.99, 1046.5],
};
let audioContext;

export function playSound(kind, settings) {
  if (settings.vibration && (kind === "correct" || kind === "badge")) {
    globalThis.navigator?.vibrate?.(kind === "badge" ? [25, 35, 35] : 18);
  }
  if (!settings.sound || settings.volume <= 0) return;
  const Audio = globalThis.AudioContext ?? globalThis.webkitAudioContext;
  if (!Audio) return;
  try {
    audioContext ??= new Audio();
    const play = () => {
      const origin = audioContext.currentTime;
      TONES[kind].forEach((frequency, index) => {
        const start = origin + index * .07;
        const osc = audioContext.createOscillator();
        const gain = audioContext.createGain();
        osc.type = kind === "wrong" ? "triangle" : "sine";
        osc.frequency.value = frequency;
        gain.gain.setValueAtTime(.0001, start);
        gain.gain.exponentialRampToValueAtTime(.12 * settings.volume / 100, start + .014);
        gain.gain.exponentialRampToValueAtTime(.0001, start + .12);
        osc.connect(gain).connect(audioContext.destination);
        osc.start(start);
        osc.stop(start + .13);
      });
    };
    if (audioContext.state === "suspended") audioContext.resume().then(play).catch(() => {});
    else play();
  } catch {
    // Audio may be disabled by a browser or system setting.
  }
}
