import assert from "node:assert/strict";
import { access } from "node:fs/promises";
import test from "node:test";
import { EXAM, SOURCES, TOPICS } from "../content.mjs";
import { MOTION_COUNT, MOTION_VARIANTS } from "../motion.mjs";
import { PHOTOS } from "../photos.mjs";
import { QUESTIONS } from "../questions.mjs";
import { createSession, dayKey, freshState, loadState, metrics, poolFor, recordResult, scoreSession } from "../study.mjs";
import { DIAGRAM_NAMES } from "../visuals.mjs";

test("the bank has distinct, attributable questions and supported visuals", () => {
  assert(QUESTIONS.length >= 100);
  assert.equal(new Set(QUESTIONS.map((q) => q.id)).size, QUESTIONS.length);
  assert.equal(new Set(QUESTIONS.map((q) => q.text)).size, QUESTIONS.length);
  for (const q of QUESTIONS) {
    assert(SOURCES[q.source], q.id);
    assert.equal(new Set(q.options).size, 3, q.id);
    assert(q.options.every(Boolean) && q.text && q.explanation, q.id);
    if (q.visual) assert(DIAGRAM_NAMES.includes(q.visual), q.id);
  }
  for (const topic of TOPICS) assert(DIAGRAM_NAMES.includes(topic.image),topic.id);
});

test("each license has its own bank and a balanced, timed 40-question exam", () => {
  for (const track of ["auto", "moto"]) {
    const pool = poolFor(track);
    assert(pool.some((q) => q.track === track));
    assert(pool.every((q) => !q.track || q.track === track));
    const start = 1800000000000;
    const { entries, deadline } = createSession({ mode: "exam", track, now: start });
    assert.equal(deadline, start + EXAM.seconds * 1000);
    assert.equal(entries.length, EXAM.count);
    assert.equal(new Set(entries.map((entry) => entry.id)).size, EXAM.count);
    for (const entry of entries) assert.deepEqual([...entry.order].sort(), [0, 1, 2]);
    assert(pool.filter((q) => q.track === track).some((q) => entries.some((entry) => entry.id === q.id)));
  }
});

test("28 correct passes; blank exam answers join review without counting as answered", () => {
  const session = createSession({ mode: "exam", track: "auto" });
  session.entries.slice(0,27).forEach((entry) => { entry.answer = 0; });
  assert.equal(scoreSession(session).passed,false);
  session.entries[27].answer = 0;
  const result = scoreSession(session);
  assert.equal(result.passed,true);
  assert.equal(result.percent,70);
  let state = recordResult(freshState(),result);
  assert.equal(metrics(state).answered,28);
  const review = createSession({ mode: "review", track: "auto", count: 20, stats: state.stats });
  assert.equal(review.entries.length,12);
  review.entries[0].answer = 0;
  state = recordResult(state,scoreSession(review));
  assert.equal(state.stats[review.entries[0].id].needsReview,false);
  assert.equal(state.active,null);
  assert.equal(state.history.length,2);
});

test("settings and in-progress answers survive a reload and use Costa Rica dates", () => {
  const state = freshState();
  state.profile.track = "moto";
  state.profile.onboarded = true;
  state.profile.sound = false;
  state.active = createSession({ mode: "practice", track: "moto" });
  state.active.entries[0].answer = 1;
  assert.deepEqual(loadState({ getItem: () => JSON.stringify(state) }),state);
  assert.deepEqual(loadState({ getItem: () => { throw Error("blocked"); } }),freshState());
  assert.equal(dayKey(new Date("2026-12-02T03:00:00Z")),"2026-12-01");
});

test("each of the 320 animation variants has a unique set of keyframes and timing", () => {
  const variants = Object.values(MOTION_VARIANTS).flat();
  assert.equal(MOTION_COUNT,320);
  assert.equal(new Set(variants.map((variant) => JSON.stringify(variant))).size,variants.length);
});

test("every photo in the learning gallery is served by a local WebP", async () => {
  assert.equal(new Set(PHOTOS.map((photo) => photo.id)).size, PHOTOS.length);
  for (const photo of PHOTOS) await access(new URL(`../assets/photos/${photo.id}.webp`,import.meta.url));
});
