(function (root) {
  "use strict";

  const STEPS = 8;
  const NOTES = Object.freeze([
    Object.freeze({ label: "La5", frequency: 880 }),
    Object.freeze({ label: "Sol5", frequency: 783.99 }),
    Object.freeze({ label: "Mi5", frequency: 659.25 }),
    Object.freeze({ label: "Re5", frequency: 587.33 }),
    Object.freeze({ label: "Do5", frequency: 523.25 })
  ]);
  const NOTE_COUNT = NOTES.length;

  function createEmptyPattern() {
    return Array.from({ length: STEPS }, () => Array(NOTE_COUNT).fill(false));
  }

  function isValidPattern(pattern) {
    return Array.isArray(pattern)
      && pattern.length === STEPS
      && pattern.every((step) => Array.isArray(step)
        && step.length === NOTE_COUNT
        && step.every((active) => typeof active === "boolean"));
  }

  function assertCoordinates(step, note) {
    if (!Number.isInteger(step) || step < 0 || step >= STEPS) {
      throw new RangeError("Adım, 0 ile 7 arasında bir tam sayı olmalı.");
    }
    if (!Number.isInteger(note) || note < 0 || note >= NOTE_COUNT) {
      throw new RangeError("Nota, 0 ile 4 arasında bir tam sayı olmalı.");
    }
  }

  function toggleNote(pattern, step, note) {
    if (!isValidPattern(pattern)) {
      throw new TypeError("Nota dizisi 8 adım ve 5 notadan oluşmalı.");
    }
    assertCoordinates(step, note);
    const updated = pattern.map((notes) => notes.slice());
    updated[step][note] = !updated[step][note];
    return updated;
  }

  function getNotesForStep(pattern, step) {
    if (!isValidPattern(pattern)) {
      throw new TypeError("Nota dizisi 8 adım ve 5 notadan oluşmalı.");
    }
    if (!Number.isInteger(step) || step < 0 || step >= STEPS) {
      throw new RangeError("Adım, 0 ile 7 arasında bir tam sayı olmalı.");
    }
    return pattern[step].reduce((activeNotes, active, note) => {
      if (active) activeNotes.push(note);
      return activeNotes;
    }, []);
  }

  function randomizePattern(random) {
    const nextRandom = random === undefined ? Math.random : random;
    if (typeof nextRandom !== "function") {
      throw new TypeError("Rastgele değer üreten bir işlev gerekli.");
    }
    return Array.from({ length: STEPS }, () => (
      Array.from({ length: NOTE_COUNT }, () => nextRandom() < 0.34)
    ));
  }

  root.SesBahcesiSequencer = Object.freeze({
    STEPS,
    NOTES,
    createEmptyPattern,
    getNotesForStep,
    isValidPattern,
    randomizePattern,
    toggleNote
  });
})(globalThis);
