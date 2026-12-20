"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const source = fs.readFileSync(path.join(__dirname, "..", "sequencer.js"), "utf8");
const context = vm.createContext({});
vm.runInContext(source, context);
const sequencer = context.SesBahcesiSequencer;

test("empty patterns have eight steps with five inactive notes each", () => {
  const pattern = sequencer.createEmptyPattern();

  assert.equal(pattern.length, 8);
  assert.ok(pattern.every((step) => step.length === 5 && step.every((note) => note === false)));
  assert.equal(sequencer.isValidPattern(pattern), true);
});

test("toggling a note returns an independent pattern and toggles only one cell", () => {
  const original = sequencer.createEmptyPattern();
  const changed = sequencer.toggleNote(original, 2, 4);

  assert.equal(original[2][4], false);
  assert.equal(changed[2][4], true);
  assert.equal(changed[1][4], false);
  assert.notEqual(changed, original);
  assert.notEqual(changed[2], original[2]);
  assert.deepEqual(Array.from(sequencer.getNotesForStep(changed, 2)), [4]);
});

test("random patterns contain only valid cells and can be generated deterministically", () => {
  const pattern = sequencer.randomizePattern(() => 0.2);

  assert.equal(sequencer.isValidPattern(pattern), true);
  assert.ok(pattern.every((step) => step.every((note) => note === true)));
  assert.equal(sequencer.randomizePattern(() => 0.9).flat().some(Boolean), false);
});

test("invalid dimensions and coordinates are rejected", () => {
  assert.equal(sequencer.isValidPattern([[true]]), false);
  assert.throws(
    () => sequencer.toggleNote(sequencer.createEmptyPattern(), 8, 0),
    (error) => error.name === "RangeError"
  );
  assert.throws(
    () => sequencer.getNotesForStep(sequencer.createEmptyPattern(), 0.5),
    (error) => error.name === "RangeError"
  );
});
