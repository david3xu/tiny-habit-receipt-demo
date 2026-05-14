const test = require("node:test");
const assert = require("node:assert/strict");

const {
  STORAGE_KEY,
  nextStreakState,
  applyHabitUse,
  getHabitState
} = require("../streak.js");

function createMemoryStorage() {
  const store = new Map();

  return {
    getItem(key) {
      return store.has(key) ? store.get(key) : null;
    },
    setItem(key, value) {
      store.set(key, String(value));
    },
    removeItem(key) {
      store.delete(key);
    }
  };
}

test("first use starts a streak at one", function () {
  const next = nextStreakState(null, "2026-05-14");

  assert.deepEqual(next, {
    streak: 1,
    lastUseDate: "2026-05-14"
  });
});

test("same-day use keeps the streak", function () {
  const next = nextStreakState(
    {
      streak: 4,
      lastUseDate: "2026-05-14"
    },
    "2026-05-14"
  );

  assert.equal(next.streak, 4);
  assert.equal(next.lastUseDate, "2026-05-14");
});

test("next-day use increments the streak", function () {
  const next = nextStreakState(
    {
      streak: 2,
      lastUseDate: "2026-05-13"
    },
    "2026-05-14"
  );

  assert.equal(next.streak, 3);
  assert.equal(next.lastUseDate, "2026-05-14");
});

test("missing more than one day resets the streak", function () {
  const next = nextStreakState(
    {
      streak: 6,
      lastUseDate: "2026-05-11"
    },
    "2026-05-14"
  );

  assert.equal(next.streak, 1);
  assert.equal(next.lastUseDate, "2026-05-14");
});

test("browser-style storage keeps habits separate under one key", function () {
  const storage = createMemoryStorage();

  const firstCoffee = applyHabitUse(storage, "Morning Coffee", "2026-05-14");
  const secondCoffee = applyHabitUse(storage, "Morning Coffee", "2026-05-15");
  const walk = applyHabitUse(storage, "Evening Walk", "2026-05-15");

  assert.equal(firstCoffee.streak, 1);
  assert.equal(secondCoffee.streak, 2);
  assert.equal(walk.streak, 1);
  assert.equal(getHabitState(storage, "Morning Coffee").streak, 2);

  const stored = JSON.parse(storage.getItem(STORAGE_KEY));
  assert.deepEqual(Object.keys(stored.habits).sort(), [
    "evening walk",
    "morning coffee"
  ]);
});
